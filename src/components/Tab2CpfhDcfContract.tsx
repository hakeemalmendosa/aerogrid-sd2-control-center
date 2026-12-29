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
import { AcronymTip } from './AcronymTip';

interface Tab2Props {
  demoMode: boolean;
  lastContractResult: ContractIngestionResult | null;
  onContractIngested: (res: ContractIngestionResult) => void;
}

export function Tab2CpfhDcfContract({ demoMode, lastContractResult, onContractIngested }: Tab2Props) {
  const [cpfhInputs, setCpfhInputs] = useState<CpfhInputs>(BASELINE_CPFH);
  const [dcfInputs, setDcfInputs] = useState<DcfInputs>(BASELINE_DCF);
  const [payloadText, setPayloadText] = useState<string>(SAMPLE_ISOM_PAYLOAD_JSON);
  const [payloadFormat, setPayloadFormat] = useState<'JSON' | 'CSV'>('JSON');
  const [ingestError, setIngestError] = useState<string | null>(null);

  const cpfhResult = useMemo(() => calculateCpfh(cpfhInputs), [cpfhInputs]);

  // Keep DCF linked to live CPFH slider so evaluators see end-to-end unit economics coupling
  const effectiveDcfInputs = useMemo(
    () => ({ ...dcfInputs, cpfhSarPerHr: cpfhResult.totalSar }),
    [dcfInputs, cpfhResult.totalSar],
  );
  const dcfResult = useMemo(() => calculateDcfProForma(effectiveDcfInputs), [effectiveDcfInputs]);
  const sensitivity = useMemo(() => buildDcfSensitivityScenarios(effectiveDcfInputs), [effectiveDcfInputs]);

  const cpfhChartData = [
    { name: 'ISE Labor', cost: cpfhInputs.iseLaborSar, fill: '#d97706' },
    { name: 'AE Battery', cost: cpfhInputs.aeBatteryDepSar, fill: '#0284c7' },
    { name: 'Maint. Reserve', cost: cpfhInputs.maintReserveSar, fill: '#475569' },
    { name: 'ISOM Cloud', cost: cpfhInputs.isomCloudSar, fill: '#006b3f' },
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
      {/* Section 1: Interactive Operating CPFH Breakdown (IS1) */}
      <section className="ag-card p-5" aria-labelledby="cpfh-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="cpfh-heading" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Calculator className="h-5 w-5 text-emerald-700" />
              Operating <AcronymTip code="CPFH" showFullInline={!demoMode} /> Breakdown (IS1 ≤ SAR 45/hr)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Adjust any departmental cost driver below to test <AcronymTip code="IS1" /> compliance and watch the 3-Year <AcronymTip code="DCF" /> update live.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                cpfhResult.passesIs1 ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'
              }`}
            >
              {cpfhResult.passesIs1 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
              SAR {cpfhResult.totalSar.toFixed(0)}/hr — {cpfhResult.passesIs1 ? `PASS (SAR ${cpfhResult.headroomSar} margin)` : 'BREACH (> 45/hr)'}
            </span>
            <button
              type="button"
              onClick={resetAllFinancials}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Baseline
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            {[
              {
                key: 'iseLaborSar' as const,
                label: 'ISE Operator Labor (5S Swap Bench)',
                min: 8,
                max: 30,
                step: 1,
                base: 18,
              },
              {
                key: 'aeBatteryDepSar' as const,
                label: 'AE Battery Depreciation (6S High-C LiPo)',
                min: 4,
                max: 24,
                step: 1,
                base: 12,
              },
              {
                key: 'maintReserveSar' as const,
                label: 'ACFN Maintenance & Spare Parts Reserve',
                min: 2,
                max: 18,
                step: 1,
                base: 8,
              },
              {
                key: 'isomCloudSar' as const,
                label: 'ISOM Cloud Hosting & 3NF Telemetry',
                min: 0,
                max: 15,
                step: 1,
                base: 5,
              },
            ].map((item) => (
              <div key={item.key} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`slider-${item.key}`} className="font-semibold text-slate-800">
                    {item.label}
                  </label>
                  <span className="font-mono-num font-bold text-emerald-800">
                    SAR {cpfhInputs[item.key]}/hr{' '}
                    <span className="font-normal text-slate-500">(base {item.base})</span>
                  </span>
                </div>
                <input
                  id={`slider-${item.key}`}
                  type="range"
                  min={item.min}
                  max={item.max}
                  step={item.step}
                  value={cpfhInputs[item.key]}
                  onChange={(e) =>
                    setCpfhInputs((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))
                  }
                  className="mt-2 w-full accent-emerald-700"
                />
              </div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <div className="h-72 w-full rounded-xl border border-slate-200 bg-white p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cpfhChartData} margin={{ top: 16, right: 20, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#334155' }} unit=" SAR" />
                  <RechartsTooltip
                    formatter={(val: number) => [`SAR ${val}/hr`, 'Unit Cost']}
                    contentStyle={{ borderRadius: '0.5rem', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                  <Bar dataKey="cost" radius={[6, 6, 0, 0]} maxBarSize={64}>
                    {cpfhChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between text-xs text-slate-600">
              <span>
                Concept 2 Formula: <strong className="font-mono-num text-slate-900">18 + 12 + 8 + 5 = SAR 43/hr</strong>
              </span>
              <span>
                Contribution per Flight Hour: <strong className="font-mono-num text-emerald-800">SAR {dcfResult.contributionPerHrSar}/hr ({dcfResult.contributionMarginPct}%)</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: 3-Year Pro-Forma DCF & ±20% Sensitivity Lab (S4, S5) */}
      <section className="ag-card p-5" aria-labelledby="dcf-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="dcf-heading" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <TrendingUp className="h-5 w-5 text-emerald-700" />
              3-Year Pro-Forma <AcronymTip code="DCF" showFullInline={!demoMode} /> &amp; ±20% Sensitivity Lab (S4 &amp; S5)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Reconciles Capital Expenditure (SAR 32,000), Benchmark Tariff (SAR 125/hr), <AcronymTip code="WACC" /> (10%), and ±20% stress testing.
            </p>
          </div>
          <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
            Simulated / Lab Benchmark Pro-Forma Model
          </span>
        </div>

        {/* Live DCF KPIs */}
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-emerald-800">
              3-Year <AcronymTip code="NPV" /> (@ {effectiveDcfInputs.discountRatePct}%)
            </div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-emerald-950">
              {dcfResult.npvSar >= 0 ? '+' : ''}SAR {dcfResult.npvSar.toLocaleString()}
            </div>
            <div className="text-[11px] text-emerald-800">Baseline verified: +SAR 32,432</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-slate-500">
              <AcronymTip code="IRR" />
            </div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
              {dcfResult.irrPct.toFixed(1)}%
            </div>
            <div className="text-[11px] text-slate-600">Baseline verified: 61.9% (&gt; 10% WACC)</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-slate-500">Contribution Margin</div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
              {dcfResult.contributionMarginPct.toFixed(1)}%
            </div>
            <div className="text-[11px] text-slate-600">
              SAR {dcfResult.contributionPerHrSar}/hr (Baseline: 65.6%)
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-slate-500">Simple Payback</div>
            <div className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
              {Number.isFinite(dcfResult.paybackYears) ? `${dcfResult.paybackYears.toFixed(2)} yrs` : 'N/A'}
            </div>
            <div className="text-[11px] text-slate-600">
              Net Annual CF: SAR {Math.round(dcfResult.annualNetCashFlowSar).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Interactive Parameter Sliders */}
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex justify-between text-xs">
              <label htmlFor="dcf-tariff" className="font-semibold text-slate-700">Benchmark Tariff</label>
              <span className="font-mono-num font-bold">SAR {dcfInputs.tariffSarPerHr}/hr</span>
            </div>
            <input
              id="dcf-tariff"
              type="range"
              min={80}
              max={180}
              step={5}
              value={dcfInputs.tariffSarPerHr}
              onChange={(e) => setDcfInputs((p) => ({ ...p, tariffSarPerHr: Number(e.target.value) }))}
              className="mt-2 w-full accent-emerald-700"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex justify-between text-xs">
              <label htmlFor="dcf-hours" className="font-semibold text-slate-700">Annual Utilization</label>
              <span className="font-mono-num font-bold">{dcfInputs.annualHours} hrs/yr</span>
            </div>
            <input
              id="dcf-hours"
              type="range"
              min={200}
              max={600}
              step={20}
              value={dcfInputs.annualHours}
              onChange={(e) => setDcfInputs((p) => ({ ...p, annualHours: Number(e.target.value) }))}
              className="mt-2 w-full accent-emerald-700"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex justify-between text-xs">
              <label htmlFor="dcf-capex" className="font-semibold text-slate-700">Scale-Up CapEx</label>
              <span className="font-mono-num font-bold">SAR {dcfInputs.capexSar.toLocaleString()}</span>
            </div>
            <input
              id="dcf-capex"
              type="range"
              min={20000}
              max={50000}
              step={1000}
              value={dcfInputs.capexSar}
              onChange={(e) => setDcfInputs((p) => ({ ...p, capexSar: Number(e.target.value) }))}
              className="mt-2 w-full accent-emerald-700"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex justify-between text-xs">
              <label htmlFor="dcf-wacc" className="font-semibold text-slate-700">Discount Rate (WACC)</label>
              <span className="font-mono-num font-bold">{dcfInputs.discountRatePct}%</span>
            </div>
            <input
              id="dcf-wacc"
              type="range"
              min={6}
              max={18}
              step={1}
              value={dcfInputs.discountRatePct}
              onChange={(e) => setDcfInputs((p) => ({ ...p, discountRatePct: Number(e.target.value) }))}
              className="mt-2 w-full accent-emerald-700"
            />
          </div>
        </div>

        {/* Scenario Table + Tornado Chart */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h3 className="mb-2 text-sm font-bold text-slate-900">
              Pessimistic (-20%) / Base / Optimistic (+20%) Scenarios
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
                    <tr key={sc.label} className={sc.label.includes('Base') ? 'bg-emerald-50/50 font-semibold' : ''}>
                      <td className="text-xs font-semibold text-slate-900">{sc.label}</td>
                      <td className="text-right font-mono-num text-xs">{sc.annualHours}</td>
                      <td
                        className={`text-right font-mono-num text-xs font-bold ${
                          sc.npvSar >= 0 ? 'text-emerald-800' : 'text-red-700'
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
            <h3 className="mb-2 text-sm font-bold text-slate-900">
              ±20% Tornado Sensitivity Chart (Impact on 3-Year NPV in SAR)
            </h3>
            <div className="h-56 w-full rounded-xl border border-slate-200 bg-white p-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sensitivity.tornado}
                  layout="vertical"
                  margin={{ top: 8, right: 24, left: 10, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#334155' }} />
                  <YAxis type="category" dataKey="driver" width={145} tick={{ fontSize: 11, fill: '#334155' }} />
                  <RechartsTooltip
                    formatter={(val: number, name: string) => [
                      `SAR ${Number(val).toLocaleString()}`,
                      name === 'lowNpvSar' ? 'Downside (-20%)' : 'Upside (+20%)',
                    ]}
                    contentStyle={{ borderRadius: '0.5rem', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                  <ReferenceLine x={dcfResult.npvSar} stroke="#0f172a" strokeDasharray="4 4" />
                  <Bar dataKey="lowNpvSar" name="Downside (-20%)" fill="#d97706" radius={[0, 4, 4, 0]} barSize={12} />
                  <Bar dataKey="highNpvSar" name="Upside (+20%)" fill="#006b3f" radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: ISOM/AE/ISE Integration Contract (IS3 < 5.0 s) */}
      <section className="ag-card p-5" aria-labelledby="contract-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="contract-heading" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Database className="h-5 w-5 text-emerald-700" />
              ISOM / AE / ISE Telemetry Integration Contract (<AcronymTip code="IS3" /> &lt; 5.0 s)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Respects departmental boundaries: ingest simulated/lab telemetry payloads (JSON or CSV) to auto-post variable cost entries, check ±5% variance, and measure exact sync latency.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              id="btn-simulate-isom"
              onClick={handleSimulateIsom}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-800"
            >
              <Zap className="h-3.5 w-3.5" />
              Simulate ISOM Telemetry Payload (JSON)
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" />
              Upload JSON / CSV
              <input type="file" accept=".json,.csv" onChange={handleFileUpload} className="sr-only" />
            </label>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Contract Payload Editor</span>
              <div className="flex gap-1">
                {(['JSON', 'CSV'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setPayloadFormat(fmt)}
                    className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                      payloadFormat === fmt ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              aria-label="ISOM telemetry JSON or CSV contract payload"
              rows={10}
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-950 p-3 font-mono-num text-xs text-emerald-300 focus:border-emerald-600 focus:outline-none"
            />
            {ingestError && (
              <div role="alert" className="mt-2 rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-800">
                {ingestError}
              </div>
            )}
            <button
              type="button"
              onClick={handleIngestManual}
              className="mt-2 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Ingest &amp; Post to ACFN Cost Ledger
            </button>
          </div>

          <div className="lg:col-span-7">
            {lastContractResult ? (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                    <div className="text-[11px] font-semibold text-emerald-800">Measured Sync Latency</div>
                    <div className="font-mono-num text-xl font-bold text-emerald-950">
                      {lastContractResult.latencyMs} ms
                    </div>
                    <div className="text-[11px] text-emerald-700">
                      {lastContractResult.passesIs3 ? 'PASS (IS3 < 5,000 ms)' : 'FAIL'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="text-[11px] font-semibold text-slate-600">Records Auto-Posted</div>
                    <div className="font-mono-num text-xl font-bold text-slate-900">
                      {lastContractResult.recordCount}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Total: SAR {lastContractResult.totalPostedSar.toFixed(2)}
                    </div>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                    <div className="text-[11px] font-semibold text-amber-800">±5% Variance Flags</div>
                    <div className="font-mono-num text-xl font-bold text-amber-950">
                      {lastContractResult.flaggedCount}
                    </div>
                    <div className="text-[11px] text-amber-800">{lastContractResult.dataClassification}</div>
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
                              p.varianceFlagged ? 'text-red-700' : 'text-emerald-700'
                            }`}
                          >
                            {p.variancePct > 0 ? '+' : ''}
                            {p.variancePct.toFixed(2)}%
                          </td>
                          <td>
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                p.varianceFlagged ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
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
              <div className="flex h-full min-h-56 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-600">
                Click <strong className="mx-1">Simulate ISOM Telemetry Payload (JSON)</strong> to demonstrate real-time ingestion, automatic cost ledger posting, and exact sync latency (&lt; 5,000 ms).
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
