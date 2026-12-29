import { describe, expect, it } from 'vitest';
import {
  BOM_ITEMS,
  BUDGET_CAP_SAR,
  CONCEPT_CRITERIA,
  CONTINGENCY_BUFFER_SAR,
  FACULTY_COMMENTS,
  QFD_SPECS,
} from '../data/baselineData';
import {
  BASELINE_CPFH,
  BASELINE_DCF,
  SAMPLE_ISOM_PAYLOAD_JSON,
  applyDualApprovalStep,
  auditTrailToCsv,
  bomToCsv,
  buildDcfSensitivityScenarios,
  calculateBomSummary,
  calculateConceptScores,
  calculateCpfh,
  calculateDcfProForma,
  evaluateNewPurchaseOrder,
  ingestTelemetryContract,
  run50EntryVarianceSuite,
  runMonteCarloPerturbation,
} from './acfnEngine';
import { SUMMARY_FIGURE_SVG_MARKUP } from '../components/SummaryFigureSvg';

describe('AeroGrid SD2 ACFN Financial & Governance Engine', () => {
  it('reconciles Concept 2 itemized BOM to exact SAR 4,650 + SAR 1,350 (22.5%) buffer = SAR 6,000 cap', () => {
    const summary = calculateBomSummary(BOM_ITEMS);
    expect(summary.bomTotalSar).toBe(4650);
    expect(summary.contingencySar).toBe(CONTINGENCY_BUFFER_SAR);
    expect(summary.contingencySar).toBe(1350);
    expect(summary.contingencyPctOfCap).toBe(22.5);
    expect(summary.budgetCapSar).toBe(BUDGET_CAP_SAR);
    expect(summary.bomTotalSar + summary.contingencySar).toBe(6000);
    expect(summary.categoryTotals).toHaveLength(6);

    const dualCats = summary.categoryTotals.filter((c) => c.requiresDualApproval);
    expect(dualCats.map((c) => c.totalSar).sort((a, b) => b - a)).toEqual([1450, 1100]);

    const csv = bomToCsv(BOM_ITEMS);
    expect(csv).toContain('4650.00');
    expect(csv).toContain('1350.00');
    expect(csv).toContain('6000.00');
    expect(csv).not.toContain('Project #123');
  });

  it('enforces COSO hard block on PO > SAR 1,000 and requires 2 distinct approver roles', () => {
    const { po, auditEntry } = evaluateNewPurchaseOrder(
      {
        id: 'PO-TEST-1450',
        vendor: 'MakerLab Dammam',
        description: 'SLA/PETG NACA-Duct Camera Pod',
        subsystem: 'AE',
        amountSar: 1450,
      },
      750,
    );

    expect(po.status).toBe('BLOCKED_PENDING_DUAL');
    expect(po.requiresDualApproval).toBe(true);
    expect(auditEntry.action).toBe('BLOCKED');

    // Stage 1 approval by ACFN Controller
    const step1 = applyDualApprovalStep(po, 'ACFN Controller', 'Hakeem');
    expect(step1.error).toBeUndefined();
    expect(step1.po.status).toBe('BLOCKED_STAGE_1_APPROVED');

    // Same role attempting second sign-off MUST be rejected (Segregation of Duties)
    const duplicate = applyDualApprovalStep(step1.po, 'ACFN Controller', 'Hakeem');
    expect(duplicate.error).toContain('Segregation of Duties');
    expect(duplicate.po.status).toBe('BLOCKED_STAGE_1_APPROVED');

    // Stage 2 approval by distinct role releases the PO
    const step2 = applyDualApprovalStep(step1.po, 'Project Lead / Faculty Advisor', 'Dr. Taha');
    expect(step2.error).toBeUndefined();
    expect(step2.po.status).toBe('APPROVED_DUAL');
    expect(step2.auditEntry.action).toBe('STAGE_2_RELEASE');

    const auditCsv = auditTrailToCsv([auditEntry, step1.auditEntry, step2.auditEntry]);
    expect(auditCsv).toContain('PO-TEST-1450');
    expect(auditCsv).toContain('STAGE_2_RELEASE');
  });

  it('hard blocks cumulative spend exceeding SAR 6,000 Prototype Cap (C1) and flags split-PO attempts', () => {
    const capBreach = evaluateNewPurchaseOrder(
      {
        id: 'PO-CAP-BREACH',
        vendor: 'Vendor X',
        description: 'Over-budget extra rig',
        subsystem: 'AE',
        amountSar: 800,
      },
      5500,
    );
    expect(capBreach.po.exceedsCap).toBe(true);
    expect(capBreach.po.status).toBe('BLOCKED_CAP_BREACH');

    const splitPo = evaluateNewPurchaseOrder(
      {
        id: 'PO-SPLIT-980',
        vendor: 'MakerLab',
        description: 'Split part A',
        subsystem: 'AE',
        amountSar: 980,
      },
      750,
    );
    expect(splitPo.po.splitPoWarning).toBe(true);
    expect(splitPo.po.status).toBe('BLOCKED_PENDING_DUAL');
  });

  it('executes 50-entry ±5% variance detection suite (S1) with ≥ 95% accuracy and zero false classifications', () => {
    const res = run50EntryVarianceSuite();
    expect(res.totalEntries).toBe(50);
    expect(res.accuracyPct).toBeGreaterThanOrEqual(95.0);
    expect(res.accuracyPct).toBe(100.0);
    expect(res.passedTarget95).toBe(true);
    expect(res.confusionMatrix.fp).toBe(0);
    expect(res.confusionMatrix.fn).toBe(0);
    expect(res.confusionMatrix.tp).toBe(24); // 20 breaches + 4 split-PO probes
    expect(res.confusionMatrix.tn).toBe(26); // 20 normal + 6 boundary ±4.9%
    expect(res.splitPoFlagCount).toBe(4);
  });

  it('computes exact Operating CPFH (IS1 = SAR 43/hr ≤ SAR 45/hr)', () => {
    const base = calculateCpfh(BASELINE_CPFH);
    expect(base.totalSar).toBe(43);
    expect(base.headroomSar).toBe(2);
    expect(base.passesIs1).toBe(true);

    const breach = calculateCpfh({ ...BASELINE_CPFH, iseLaborSar: 22 });
    expect(breach.totalSar).toBe(47);
    expect(breach.passesIs1).toBe(false);
  });

  it('reconciles 3-Year Pro-Forma DCF (S4/S5) to exact Base NPV +SAR 32,432, Base IRR 61.9%, and Contribution Margin 65.6%', () => {
    const dcf = calculateDcfProForma(BASELINE_DCF);
    expect(dcf.contributionPerHrSar).toBe(82);
    expect(dcf.contributionMarginPct).toBe(65.6);
    expect(dcf.npvSar).toBe(32432);
    expect(dcf.irrPct).toBe(61.9);
    expect(dcf.paybackYears).toBeCloseTo(1.24, 2);

    const { scenarios, tornado } = buildDcfSensitivityScenarios(BASELINE_DCF);
    expect(scenarios).toHaveLength(3);
    expect(scenarios[0].npvSar).toBeGreaterThan(0); // Pessimistic -20% remains NPV positive
    expect(scenarios[1].npvSar).toBe(32432);
    expect(scenarios[2].npvSar).toBeGreaterThan(scenarios[1].npvSar);
    expect(tornado).toHaveLength(5);
    expect(tornado[0].spreadSar).toBeGreaterThanOrEqual(tornado[1].spreadSar);
  });

  it('verifies Q3 Concept Scoring (4.52 vs 3.68 vs 2.64), IS = 45% weight, and 1,000-trial Monte Carlo rank stability', () => {
    const base = calculateConceptScores();
    expect(base.totalWeightPct).toBe(100);
    expect(base.isGroupWeightPct).toBe(45);
    expect(base.concept2).toBe(4.52);
    expect(base.concept3).toBe(3.68);
    expect(base.concept1).toBe(2.64);
    expect(base.winner).toBe('Concept 2');
    expect(CONCEPT_CRITERIA).toHaveLength(8);

    const mc10 = runMonteCarloPerturbation(1000, 10);
    expect(mc10.trials).toBe(1000);
    expect(mc10.winRatesPct.concept2).toBe(100);

    const mc20 = runMonteCarloPerturbation(1000, 20);
    expect(mc20.trials).toBe(1000);
    expect(mc20.winRatesPct.concept2).toBe(100);
    expect(mc20.concept2MinScore).toBeGreaterThan(mc20.concept3MaxScore);
  });

  it('verifies Readable QFD Pareto filter (21 → 15 specs = 95.4% importance)', () => {
    expect(QFD_SPECS).toHaveLength(21);
    const kept = QFD_SPECS.filter((s) => s.status === 'KEEP');
    const dropped = QFD_SPECS.filter((s) => s.status === 'DROP');
    expect(kept).toHaveLength(15);
    expect(dropped).toHaveLength(6);

    const keptSum = Number(kept.reduce((s, x) => s + x.importancePct, 0).toFixed(1));
    const droppedSum = Number(dropped.reduce((s, x) => s + x.importancePct, 0).toFixed(1));
    expect(keptSum).toBe(95.4);
    expect(droppedSum).toBe(4.6);
    expect(Number((keptSum + droppedSum).toFixed(1))).toBe(100.0);
  });

  it('ingests ISOM/AE/ISE JSON and CSV telemetry contracts under IS3 (< 5,000 ms) with variance checks', () => {
    const jsonRes = ingestTelemetryContract(SAMPLE_ISOM_PAYLOAD_JSON, 'JSON', 43);
    expect(jsonRes.recordCount).toBe(4);
    expect(jsonRes.latencyMs).toBeLessThan(5000);
    expect(jsonRes.passesIs3).toBe(true);
    expect(jsonRes.dataClassification).toBe('Simulated / Lab Benchmark Data');
    expect(jsonRes.flaggedCount).toBe(1); // SIM-WT-003 at 48.2 vs 43 (+12.09%)

    const csvSample = [
      'recordId,flightHours,swapDurationSec,batteryEnergyWh,podMassKg,enduranceGainPct,actualCostSar',
      'CSV-01,1.0,42,92.5,1.74,22.0,43.0',
      'CSV-02,2.0,45,98.0,1.75,21.5,95.0',
    ].join('\n');
    const csvRes = ingestTelemetryContract(csvSample, 'CSV', 43);
    expect(csvRes.recordCount).toBe(2);
    expect(csvRes.passesIs3).toBe(true);
    expect(csvRes.flaggedCount).toBe(1); // CSV-02: 95 vs 86 (+10.47%)
  });

  it('enforces clean identifier and lab-scope guardrails across SVG and faculty closure matrix', () => {
    expect(SUMMARY_FIGURE_SVG_MARKUP).not.toContain('Project #123');
    expect(SUMMARY_FIGURE_SVG_MARKUP).toContain('Simulated / Lab Benchmark Data Only');
    expect(SUMMARY_FIGURE_SVG_MARKUP).toContain('SAR 43 / hr');
    expect(SUMMARY_FIGURE_SVG_MARKUP).toContain('+22% / 1k SAR');
    expect(SUMMARY_FIGURE_SVG_MARKUP).toContain('3.2 s');

    const evaluators = new Set(FACULTY_COMMENTS.map((c) => c.evaluator));
    expect(evaluators.size).toBe(4);
    expect(JSON.stringify(FACULTY_COMMENTS)).not.toContain('Project #123');
  });
});
