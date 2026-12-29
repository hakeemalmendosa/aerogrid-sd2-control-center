import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import {
  Calculator,
  TrendingUp,
  Upload,
  Zap,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Database,
  ChevronDown,
} from 'lucide-react';
import {
  BASELINE_CPFH,
  BASELINE_DCF,
  SAMPLE_ISOM_PAYLOAD_JSON,
  buildDcfSensitivityScenarios,
  calculateCpfh,
  calculateDcfProForma,
  ingestTelemetryContract,
  type ContractIngestionResult,
  type CpfhInputs,
  type DcfInputs,
} from '../engine/acfnEngine';
import type { ThemeMode } from '../App';
import { AcronymTip } from './AcronymTip';

interface Tab2Props {
  demoMode: boolean;
  theme: ThemeMode;
  lastContractResult: ContractIngestionResult | null;
  onContractIngested: (res: ContractIngestionResult) => void;
}

export function Tab2CpfhDcfContract({ demoMode, theme, lastContractResult, onContractIngested }: Tab2Props) {
  const [cpfhInputs, setCpfhInputs] = useState<CpfhInputs>(BASELINE_CPFH);
  const [dcfInputs, setDcfInputs] = useState<DcfInputs>(BASELINE_DCF);
  const [payloadText, setPayloadText] = useState<string>(SAMPLE_ISOM_PAYLOAD_JSON);
  const [payloadFormat, setPayloadFormat] = useState<'JSON' | 'CSV'>('JSON');
  const [ingestError, setIngestError] = useState<string | null>(null);

  const isDark = theme === 'dark';
  const chartAxisColor = isDark ? '#94a3b8' : '#475569';
  const chartGridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#cbd5e1',
    color: isDark ? '#f1f5f9' : '#0f172a',
    borderRadius: '0.5rem',
    fontSize: '12px',
  };

  const cpfhResult = useMemo(() => calculateCpfh(cpfhInputs), [cpfhInputs]);
  const effectiveDcfInputs = useMemo(
    () => ({ ...dcfInputs, cpfhSarPerHr: cpfhResult.totalSar }),
    [dcfInputs, cpfhResult.totalSar],
  );
  const dcfResult = useMemo(() => calculateDcfProForma(effectiveDcfInputs), [effectiveDcfInputs]);
  const sensitivity = useMemo(() => buildDcfSensitivityScenarios(effectiveDcfInputs), [effectiveDcfInputs]);

  const cpfhChartData = [
    { name: 'ISE Labor', cost: cpfhInputs.iseLaborSar, fill: '#f59e0b' },
    { name: 'AE Battery', cost: cpfhInputs.aeBatteryDepSar, fill: '#38bdf8' },
    { name: 'Maint. Reserve', cost: cpfhInputs.maintReserveSar, fill: '#64748b' },
    { name: 'ISOM Cloud', cost: cpfhInputs.isomCloudSar, fill: '#10b981' },
  ];

  const handleSimulateIsom = () => {
    setIngestError(null);
    setPayloadFormat('JSON');
    setPayloadText(SAMPLE_ISOM_PAYLOAD_JSON);
    try {
      const res = ingestTelemetryContract(SAMPLE_ISOM_PAYLOAD_JSON, 'JSON', cpfhResult.totalSar);
      onContractIngested(res);
    } catch (err) {
      setIngestError(err instanceof Error ? err.message : 'Failed to parse JSON contract.');
    }
  };

  const handleIngestManual = () => {
    setIngestError(null);
    try {
      const res = ingestTelemetryContract(payloadText, payloadFormat, cpfhResult.totalSar);
      onContractIngested(res);
    } catch (err) {
      setIngestError(err instanceof Error ? err.message : 'Contract ingestion failed.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isCsv = file.name.toLowerCase().endsWith('.csv');
    const fmt: 'JSON' | 'CSV' = isCsv ? 'CSV' : 'JSON';
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      setPayloadFormat(fmt);
      setPayloadText(text);
      try {
        setIngestError(null);
        const res = ingestTelemetryContract(text, fmt, cpfhResult.totalSar);
        onContractIngested(res);
      } catch (err) {
        setIngestError(err instanceof Error ? err.message : 'Uploaded contract failed validation.');
      }
    };
    reader.readAsText(file);
  };

  const resetAllFinancials = () => {
    setCpfhInputs(BASELINE_CPFH);
    setDcfInputs(BASELINE_DCF);
  };

  return (
    <div className="space-y-6">
      {/* Top Executive KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ag-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Operating <AcronymTip code="CPFH" /> (IS1)
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            SAR {cpfhResult.totalSar.toFixed(0)}/hr
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {cpfhResult.passesIs1 ? `PASS — SAR ${cpfhResult.headroomSar} margin ≤ 45` : 'BREACH (> SAR 45/hr)'}
          </div>
        </div>

        <div className="ag-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            3-Year <AcronymTip code="NPV" /> (@ {effectiveDcfInputs.discountRatePct}%)
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {dcfResult.npvSar >= 0 ? '+' : ''}SAR {dcfResult.npvSar.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Verified baseline: +SAR 32,432</div>
        </div>

        <div className="ag-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <AcronymTip code="IRR" /> &amp; Payback
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
            {dcfResult.irrPct.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Payback: {Number.isFinite(dcfResult.paybackYears) ? `${dcfResult.paybackYears.toFixed(2)} yrs` : 'N/A'} (base 61.9%)
          </div>
        </div>

        <div className="ag-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Contribution Margin
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
            {dcfResult.contributionMarginPct.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            SAR {dcfResult.contributionPerHrSar}/hr (base 65.6%)
          </div>
        </div>
      </div>

      {/* Section 1: Operating CPFH Breakdown */}
      <section className="ag-card p-6" aria-labelledby="cpfh-heading">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="cpfh-heading" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
              <Calculator className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Operating <AcronymTip code="CPFH" showFullInline={!demoMode} /> Breakdown (IS1 ≤ SAR 45/hr)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tune departmental cost drivers and observe real-time impact on <AcronymTip code="IS1" /> and 3-Year <AcronymTip code="DCF" /> valuation.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                cpfhResult.passesIs1
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
              }`}
            >
              {cpfhResult.passesIs1 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
              SAR {cpfhResult.totalSar.toFixed(0)}/hr — {cpfhResult.passesIs1 ? `PASS (SAR ${cpfhResult.headroomSar} margin)` : 'BREACH'}
            </span>
            <button
              type="button"
              onClick={resetAllFinancials}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {[
              { key: 'iseLaborSar' as const, label: 'ISE Operator Labor (5S Swap)', min: 8, max: 30, base: 18 },
              { key: 'aeBatteryDepSar' as const, label: 'AE Battery Wear (6S LiPo)', min: 4, max: 24, base: 12 },
              { key: 'maintReserveSar' as const, label: 'ACFN Maintenance Reserve', min: 2, max: 18, base: 8 },
              { key: 'isomCloudSar' as const, label: 'ISOM Cloud Hosting (3NF)', min: 0, max: 15, base: 5 },
            ].map((item) => (
              <div
                key={item.key}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`slider-${item.key}`} className="font-medium text-slate-700 dark:text-slate-300">
                    {item.label}
                  </label>
                  <span className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
                    SAR {cpfhInputs[item.key]}/hr{' '}
                    <span className="font-normal text-slate-400">(base {item.base})</span>
                  </span>
                </div>
                <input
                  id={`slider-${item.key}`}
                  type="range"
                  min={item.min}
                  max={item.max}
                  step={1}
                  value={cpfhInputs[item.key]}
                  onChange={(e) => setCpfhInputs((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))}
                  className="mt-2 w-full accent-emerald-500"
                />
              </div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <div className="h-72 w-full rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-950/40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cpfhChartData} margin={{ top: 16, right: 20, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: chartAxisColor }} axisLine={{ stroke: chartGridColor }} />
                  <YAxis tick={{ fontSize: 12, fill: chartAxisColor }} axisLine={{ stroke: chartGridColor }} unit=" SAR" />
                  <RechartsTooltip
                    formatter={(val: number) => [`SAR ${val}/hr`, 'Unit Cost']}
                    contentStyle={tooltipStyle}
                    cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                  />
                  <Bar dataKey="cost" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {cpfhChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                Baseline Formula: <strong className="font-mono-num text-slate-800 dark:text-slate-200">18 + 12 + 8 + 5 = SAR 43/hr</strong>
              </span>
              <span>
                Net Annual Cash Flow: <strong className="font-mono-num text-emerald-700 dark:text-emerald-400">SAR {Math.round(dcfResult.annualNetCashFlowSar).toLocaleString()}/yr</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: 3-Year Pro-Forma DCF & ±20% Sensitivity */}
      <section className="ag-card p-6" aria-labelledby="dcf-heading">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="dcf-heading" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
              <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              3-Year Pro-Forma <AcronymTip code="DCF" showFullInline={!demoMode} /> &amp; ±20% Sensitivity Lab (S4 &amp; S5)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              CapEx SAR 32,000 • Benchmark Tariff SAR 125/hr • <AcronymTip code="WACC" /> 10% • Simulated / Lab Benchmark Pro-Forma.
            </p>
          </div>
        </div>

        {/* Sliders */}
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { id: 'dcf-tariff', label: 'Benchmark Tariff', val: `SAR ${dcfInputs.tariffSarPerHr}/hr`, min: 80, max: 180, step: 5, value: dcfInputs.tariffSarPerHr, key: 'tariffSarPerHr' as const },
            { id: 'dcf-hours', label: 'Annual Utilization', val: `${dcfInputs.annualHours} hrs/yr`, min: 200, max: 600, step: 20, value: dcfInputs.annualHours, key: 'annualHours' as const },
            { id: 'dcf-capex', label: 'Scale-Up CapEx', val: `SAR ${dcfInputs.capexSar.toLocaleString()}`, min: 20000, max: 50000, step: 1000, value: dcfInputs.capexSar, key: 'capexSar' as const },
            { id: 'dcf-wacc', label: 'Discount Rate (WACC)', val: `${dcfInputs.discountRatePct}%`, min: 6, max: 18, step: 1, value: dcfInputs.discountRatePct, key: 'discountRatePct' as const },
          ].map((s) => (
            <div key={s.id} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex justify-between text-xs">
                <label htmlFor={s.id} className="font-medium text-slate-600 dark:text-slate-400">{s.label}</label>
                <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">{s.val}</span>
              </div>
              <input
                id={s.id}
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                onChange={(e) => setDcfInputs((p) => ({ ...p, [s.key]: Number(e.target.value) }))}
                className="mt-2 w-full accent-emerald-500"
              />
            </div>
          ))}
        </div>

        {/* Scenarios + Tornado */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Pessimistic (-20%) / Base / Optimistic (+20%)
            </h3>
            <div tabIndex={0} role="region" aria-label="DCF sensitivity scenario table" className="ag-table-wrapper">
              <table className="ag-table">
                <thead>
                  <tr>
                    <th>Scenario</th>
                    <th className="text-right">Hrs/Yr</th>
                    <th className="text-right">NPV (SAR)</th>
                    <th className="text-right">IRR %</th>
                    <th className="text-right">Payback</th>
                  </tr>
                </thead>
                <tbody>
                  {sensitivity.scenarios.map((sc) => (
                    <tr key={sc.label} className={sc.label.includes('Base') ? 'bg-emerald-500/10 font-semibold' : ''}>
                      <td className="text-xs font-semibold">{sc.label}</td>
                      <td className="text-right font-mono-num text-xs">{sc.annualHours}</td>
                      <td
                        className={`text-right font-mono-num text-xs font-bold ${
                          sc.npvSar >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {sc.npvSar >= 0 ? '+' : ''}
                        {sc.npvSar.toLocaleString()}
                      </td>
                      <td className="text-right font-mono-num text-xs">{sc.irrPct.toFixed(1)}%</td>
                      <td className="text-right font-mono-num text-xs">{sc.paybackYears.toFixed(2)} yr</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-6">
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              ±20% Tornado Sensitivity (Impact on 3-Year NPV)
            </h3>
            <div className="h-56 w-full rounded-xl border border-slate-200/80 bg-slate-50/50 p-2 dark:border-slate-800 dark:bg-slate-950/40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sensitivity.tornado} layout="vertical" margin={{ top: 8, right: 24, left: 10, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: chartAxisColor }} axisLine={{ stroke: chartGridColor }} />
                  <YAxis type="category" dataKey="driver" width={145} tick={{ fontSize: 11, fill: chartAxisColor }} axisLine={{ stroke: chartGridColor }} />
                  <RechartsTooltip
                    formatter={(val: number, name: string) => [
                      `SAR ${Number(val).toLocaleString()}`,
                      name === 'lowNpvSar' ? 'Downside (-20%)' : 'Upside (+20%)',
                    ]}
                    contentStyle={tooltipStyle}
                    cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                  />
                  <ReferenceLine x={dcfResult.npvSar} stroke={isDark ? '#e2e8f0' : '#0f172a'} strokeDasharray="4 4" />
                  <Bar dataKey="lowNpvSar" name="Downside (-20%)" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={11} />
                  <Bar dataKey="highNpvSar" name="Upside (+20%)" fill="#10b981" radius={[0, 4, 4, 0]} barSize={11} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: ISOM/AE/ISE Telemetry Integration Contract (IS3 < 5.0 s) */}
      <section className="ag-card p-6" aria-labelledby="contract-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="contract-heading" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
              <Database className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              ISOM / AE / ISE Telemetry Integration Contract (<AcronymTip code="IS3" /> &lt; 5.0 s)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Ingest simulated/lab JSON or CSV telemetry records into the ACFN Cost Ledger with automated ±5% variance checks and live latency tracking.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              id="btn-simulate-isom"
              onClick={handleSimulateIsom}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-600"
            >
              <Zap className="h-3.5 w-3.5" />
              Simulate ISOM Telemetry Payload (JSON)
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
              <Upload className="h-3.5 w-3.5" />
              Upload JSON / CSV
              <input type="file" accept=".json,.csv" onChange={handleFileUpload} className="sr-only" />
            </label>
          </div>
        </div>

        {lastContractResult ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                <div className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">
                  Measured Sync Latency
                </div>
                <div className="mt-1 font-mono-num text-xl font-bold text-emerald-900 dark:text-emerald-200">
                  {lastContractResult.latencyMs} ms
                </div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  {lastContractResult.passesIs3 ? 'PASS (IS3 < 5,000 ms)' : 'FAIL'}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
                <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">Records Posted</div>
                <div className="mt-1 font-mono-num text-xl font-bold text-slate-900 dark:text-slate-100">
                  {lastContractResult.recordCount}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Total: SAR {lastContractResult.totalPostedSar.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">±5% Variance Flags</div>
                <div className="mt-1 font-mono-num text-xl font-bold text-amber-900 dark:text-amber-200">
                  {lastContractResult.flaggedCount}
                </div>
                <div className="text-[11px] text-amber-700 dark:text-amber-400">{lastContractResult.dataClassification}</div>
              </div>
            </div>

            <div tabIndex={0} role="region" aria-label="Ingested telemetry ledger postings" className="ag-table-wrapper">
              <table className="ag-table">
                <thead>
                  <tr>
                    <th>Record</th>
                    <th className="text-right">Hrs</th>
                    <th className="text-right">Swap (s)</th>
                    <th className="text-right">Expected (SAR)</th>
                    <th className="text-right">Actual (SAR)</th>
                    <th className="text-right">Var %</th>
                    <th>Audit</th>
                  </tr>
                </thead>
                <tbody>
                  {lastContractResult.postings.map((p) => (
                    <tr key={p.recordId}>
                      <td className="font-mono-num text-xs font-semibold">{p.recordId}</td>
                      <td className="text-right font-mono-num text-xs">{p.flightHours.toFixed(2)}</td>
                      <td className="text-right font-mono-num text-xs">{p.swapDurationSec}</td>
                      <td className="text-right font-mono-num text-xs">{p.expectedCostSar.toFixed(2)}</td>
                      <td className="text-right font-mono-num text-xs font-semibold">{p.actualCostSar.toFixed(2)}</td>
                      <td
                        className={`text-right font-mono-num text-xs font-bold ${
                          p.varianceFlagged ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {p.variancePct > 0 ? '+' : ''}
                        {p.variancePct.toFixed(2)}%
                      </td>
                      <td>
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            p.varianceFlagged
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {p.varianceFlagged ? 'FLAG' : 'OK'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Click <strong>Simulate ISOM Telemetry Payload (JSON)</strong> to verify end-to-end ingestion under 5,000 ms.
          </div>
        )}

        {/* Collapsible Raw JSON/CSV Payload Editor */}
        <details className="ag-disclosure mt-4 border-t border-slate-200/80 pt-3 dark:border-slate-800">
          <summary className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-2">
              <ChevronDown className="ag-chevron h-4 w-4 text-slate-400 transition-transform duration-200" />
              Edit Custom JSON / CSV Contract Payload
            </span>
          </summary>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">Schema v1.0.0 Input</span>
              <div className="flex gap-1">
                {(['JSON', 'CSV'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setPayloadFormat(fmt)}
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                      payloadFormat === fmt
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              aria-label="ISOM telemetry JSON or CSV contract payload"
              rows={8}
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-950 p-3 font-mono-num text-xs text-emerald-300 focus:border-emerald-500 focus:outline-none dark:border-slate-800"
            />
            {ingestError && (
              <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2 text-xs text-rose-700 dark:text-rose-300">
                {ingestError}
              </div>
            )}
            <button
              type="button"
              onClick={handleIngestManual}
              className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Ingest Custom Payload to Cost Ledger
            </button>
          </div>
        </details>
      </section>
    </div>
  );
}
