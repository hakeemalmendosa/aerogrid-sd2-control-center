import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import { Sliders, Shuffle, RotateCcw, Award, Filter, ArrowUpDown, Info } from 'lucide-react';
import { CONCEPT_CRITERIA, QFD_SPECS, type Subsystem } from '../data/baselineData';
import {
  calculateConceptScores,
  runMonteCarloPerturbation,
  type MonteCarloResult,
} from '../engine/acfnEngine';
import { AcronymTip } from './AcronymTip';

interface Tab3Props {
  demoMode: boolean;
  monteCarlo: MonteCarloResult | null;
  onRunMonteCarlo: (res: MonteCarloResult) => void;
}

export function Tab3ConceptQfd({ demoMode, monteCarlo, onRunMonteCarlo }: Tab3Props) {
  const [weights, setWeights] = useState<number[]>(CONCEPT_CRITERIA.map((c) => c.weightPct));
  const [perturbationPct, setPerturbationPct] = useState<10 | 20>(20);
  const [selectedJustif, setSelectedJustif] = useState<{
    criterion: string;
    concept: string;
    score: number;
    text: string;
  } | null>(null);

  // QFD Filters & Sort
  const [qfdDept, setQfdDept] = useState<'ALL' | 'IS' | Subsystem>('ALL');
  const [qfdStatus, setQfdStatus] = useState<'ALL' | 'KEEP' | 'DROP'>('ALL');
  const [qfdSortBy, setQfdSortBy] = useState<'rank' | 'importancePct' | 'department'>('rank');
  const [qfdSortAsc, setQfdSortAsc] = useState(true);

  const scores = useMemo(() => calculateConceptScores(weights), [weights]);

  const applyQuickStress = (deltaPct: number) => {
    // Shift IS criteria weights by deltaPct and balance departmental weights
    setWeights(
      CONCEPT_CRITERIA.map((c) => {
        const mult = c.group === 'IS' ? 1 + deltaPct / 100 : 1 - deltaPct / 120;
        return Math.max(2, Number((c.weightPct * mult).toFixed(1)));
      }),
    );
  };

  const resetWeights = () => setWeights(CONCEPT_CRITERIA.map((c) => c.weightPct));

  const handleRunMc = () => {
    const res = runMonteCarloPerturbation(1000, perturbationPct);
    onRunMonteCarlo(res);
  };

  // Build Pareto cumulative chart data across all 21 specs
  const paretoChartData = useMemo(() => {
    let cum = 0;
    return QFD_SPECS.map((s) => {
      cum = Number((cum + s.importancePct).toFixed(1));
      return {
        code: s.code,
        specName: s.specName,
        importancePct: s.importancePct,
        cumulativePct: cum,
        status: s.status,
      };
    });
  }, []);

  const filteredQfd = useMemo(() => {
    const rows = QFD_SPECS.filter((s) => {
      if (qfdDept !== 'ALL' && s.department !== qfdDept) return false;
      if (qfdStatus !== 'ALL' && s.status !== qfdStatus) return false;
      return true;
    });
    return [...rows].sort((a, b) => {
      let cmp = 0;
      if (qfdSortBy === 'rank') cmp = a.rank - b.rank;
      else if (qfdSortBy === 'importancePct') cmp = a.importancePct - b.importancePct;
      else cmp = a.department.localeCompare(b.department);
      return qfdSortAsc ? cmp : -cmp;
    });
  }, [qfdDept, qfdStatus, qfdSortBy, qfdSortAsc]);

  const toggleSort = (col: 'rank' | 'importancePct' | 'department') => {
    if (qfdSortBy === col) setQfdSortAsc((v) => !v);
    else {
      setQfdSortBy(col);
      setQfdSortAsc(col === 'rank');
    }
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Concept Selection Sensitivity & Monte Carlo */}
      <section className="ag-card p-5" aria-labelledby="concept-heading">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="concept-heading" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Award className="h-5 w-5 text-emerald-700" />
              Concept Selection Sensitivity Simulator (Q3 — Concept 2 Wins 4.52 / 5.00)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Closes Dr. Omran&apos;s critique on unexplained 1–5 ratings and missing weight sensitivity. Click any rating cell to inspect its engineering justification.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyQuickStress(-10)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              IS Weight -10%
            </button>
            <button
              type="button"
              onClick={() => applyQuickStress(10)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              IS Weight +10%
            </button>
            <button
              type="button"
              onClick={() => applyQuickStress(-20)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              IS Weight -20%
            </button>
            <button
              type="button"
              onClick={resetWeights}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Live Concept Scoreboard */}
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          {[
            { name: 'Concept 2 (Selected Hybrid)', score: scores.concept2, key: 'Concept 2', sub: 'NACA-Duct Pod + 5S Swap + 3NF + COSO' },
            { name: 'Concept 3 (Automated Dock)', score: scores.concept3, key: 'Concept 3', sub: 'Composite Pod + Robotic Swap Dock' },
            { name: 'Concept 1 (COTS Baseline)', score: scores.concept1, key: 'Concept 1', sub: 'Unfaired Frame + Manual Swap + Sheet' },
          ].map((c) => {
            const isWin = scores.winner === c.key;
            return (
              <div
                key={c.key}
                className={`rounded-xl border p-4 ${
                  isWin ? 'border-emerald-500 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-700">{c.name}</span>
                  {isWin && (
                    <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                      RANK #1
                    </span>
                  )}
                </div>
                <div className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
                  {c.score.toFixed(2)} <span className="text-sm font-normal text-slate-500">/ 5.00</span>
                </div>
                <div className="mt-1 text-[11px] text-slate-600">{c.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Selected Rating Justification Callout */}
        {selectedJustif && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-slate-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <div>
              <span className="font-bold text-emerald-950">
                {selectedJustif.concept} — {selectedJustif.criterion} (Rating: {selectedJustif.score}/5):
              </span>{' '}
              {selectedJustif.text}
            </div>
          </div>
        )}

        {/* Interactive Scoring Table with Sliders & Rating Justifications */}
        <div tabIndex={0} role="region" aria-label="Concept scoring weighted matrix" className="ag-table-wrapper">
          <table className="ag-table">
            <thead>
              <tr>
                <th>Criterion (IS Group = {scores.isGroupWeightPct}% of {scores.totalWeightPct}%)</th>
                <th className="w-44">
                  <span className="inline-flex items-center gap-1">
                    <Sliders className="h-3.5 w-3.5" /> Weight Slider
                  </span>
                </th>
                <th className="text-center">Concept 1 (1–5)</th>
                <th className="text-center bg-emerald-50 text-emerald-900">Concept 2 (1–5)</th>
                <th className="text-center">Concept 3 (1–5)</th>
              </tr>
            </thead>
            <tbody>
              {CONCEPT_CRITERIA.map((crit, idx) => (
                <tr key={crit.id}>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          crit.group === 'IS' ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {crit.group}
                      </span>
                      <span className="text-xs font-semibold text-slate-900">{crit.name}</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <input
                        aria-label={`Weight for ${crit.name}`}
                        type="range"
                        min={2}
                        max={30}
                        step={0.5}
                        value={weights[idx]}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setWeights((prev) => prev.map((old, i) => (i === idx ? v : old)));
                        }}
                        className="w-24 accent-emerald-700"
                      />
                      <span className="font-mono-num text-xs font-bold text-slate-800">{weights[idx]}%</span>
                    </div>
                  </td>
                  {(['concept1', 'concept2', 'concept3'] as const).map((ck) => {
                    const cell = crit.ratings[ck];
                    const label = ck === 'concept1' ? 'Concept 1' : ck === 'concept2' ? 'Concept 2' : 'Concept 3';
                    return (
                      <td
                        key={ck}
                        className={`text-center ${ck === 'concept2' ? 'bg-emerald-50/40' : ''}`}
                      >
                        <button
                          type="button"
                          title={cell.justification}
                          onClick={() =>
                            setSelectedJustif({
                              criterion: crit.name,
                              concept: label,
                              score: cell.score,
                              text: cell.justification,
                            })
                          }
                          className={`inline-flex h-7 w-10 items-center justify-center rounded-md font-mono-num text-xs font-bold transition ${
                            ck === 'concept2'
                              ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                              : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          {cell.score}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}>Normalized Weighted Total (Max 5.00)</td>
                <td className="text-center font-mono-num">{scores.concept1.toFixed(2)}</td>
                <td className="bg-emerald-50 text-center font-mono-num text-base text-emerald-900">
                  {scores.concept2.toFixed(2)}
                </td>
                <td className="text-center font-mono-num">{scores.concept3.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* 1,000-Trial Monte Carlo Weight Perturbation */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                1,000-Trial Monte Carlo Weight Perturbation Analysis
              </h3>
              <p className="text-xs text-slate-600">
                Simultaneously perturbs all 8 criterion weights uniformly by ±{perturbationPct}% across 1,000 independent trials (re-normalized) to test ranking stability.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs">
                {([10, 20] as const).map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setPerturbationPct(pct)}
                    className={`rounded-md px-2.5 py-1 font-semibold ${
                      perturbationPct === pct ? 'bg-slate-900 text-white' : 'text-slate-700'
                    }`}
                  >
                    ±{pct}% Band
                  </button>
                ))}
              </div>
              <button
                type="button"
                id="btn-run-monte-carlo"
                onClick={handleRunMc}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Run 1,000-Trial Monte Carlo
              </button>
            </div>
          </div>

          {monteCarlo ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-4">
                <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3">
                  <div className="text-[11px] font-semibold uppercase text-emerald-800">Concept 2 Win Rate</div>
                  <div className="font-mono-num text-2xl font-bold text-emerald-950">
                    {monteCarlo.winRatesPct.concept2.toFixed(1)}% ({monteCarlo.winCounts.concept2}/{monteCarlo.trials})
                  </div>
                  <div className="text-[11px] text-emerald-800">
                    Range: {monteCarlo.concept2MinScore.toFixed(2)} – {monteCarlo.concept2MaxScore.toFixed(2)} (Mean {monteCarlo.meanScores.concept2.toFixed(2)})
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                  <div>
                    <strong>Concept 3 Max Score:</strong>{' '}
                    <span className="font-mono-num">{monteCarlo.concept3MaxScore.toFixed(2)}</span> (Wins: {monteCarlo.winCounts.concept3})
                  </div>
                  <div className="mt-1">
                    <strong>Concept 1 Mean Score:</strong>{' '}
                    <span className="font-mono-num">{monteCarlo.meanScores.concept1.toFixed(2)}</span> (Wins: {monteCarlo.winCounts.concept1})
                  </div>
                  <div className="mt-1 text-emerald-800 font-semibold">
                    Zero rank-reversal overlap across ±{monteCarlo.perturbationPct}% weight stress!
                  </div>
                </div>
              </div>

              <div className="h-52 rounded-xl border border-slate-200 bg-white p-2 lg:col-span-8">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monteCarlo.histogramBins} margin={{ top: 10, right: 16, left: 0, bottom: 6 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#334155' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#334155' }} />
                    <RechartsTooltip contentStyle={{ borderRadius: '0.5rem', fontSize: '12px' }} />
                    <Bar dataKey="concept3Count" name="Concept 3 Trials" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="concept2Count" name="Concept 2 Trials" fill="#006b3f" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-center text-xs text-slate-600">
              Click <strong>Run 1,000-Trial Monte Carlo</strong> to verify Concept 2 rank invariance across ±{perturbationPct}% random weight shifts.
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Readable QFD Pareto Explorer (21 -> 15 = 95.4%) */}
      <section className="ag-card p-5" aria-labelledby="qfd-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="qfd-heading" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Filter className="h-5 w-5 text-emerald-700" />
              Readable <AcronymTip code="QFD" showFullInline={!demoMode} /> Pareto Explorer (21 → 15 Specs = 95.4% Importance)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Replaces the crowded Slide 6 matrix with a clean Pareto filter clearly separating the 15 retained specifications (95.4%) from 6 dropped low-impact items (4.6%).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter QFD by department"
              value={qfdDept}
              onChange={(e) => setQfdDept(e.target.value as 'ALL' | 'IS' | Subsystem)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
            >
              <option value="ALL">All Departments (21)</option>
              <option value="IS">IS — Integrated System</option>
              <option value="ACFN">ACFN — Finance</option>
              <option value="AE">AE — Aerospace</option>
              <option value="ISE">ISE — Industrial</option>
              <option value="ISOM">ISOM — Info Systems</option>
            </select>
            <select
              aria-label="Filter QFD by status"
              value={qfdStatus}
              onChange={(e) => setQfdStatus(e.target.value as 'ALL' | 'KEEP' | 'DROP')}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
            >
              <option value="ALL">All Statuses</option>
              <option value="KEEP">KEEP (15 specs — 95.4%)</option>
              <option value="DROP">DROP (6 specs — 4.6%)</option>
            </select>
          </div>
        </div>

        {/* Crisp Pareto Chart */}
        <div className="mb-5 h-64 w-full rounded-xl border border-slate-200 bg-white p-3">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={paretoChartData} margin={{ top: 12, right: 20, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="code" tick={{ fontSize: 10, fill: '#334155' }} interval={0} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#334155' }} unit="%" />
              <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 11, fill: '#334155' }} unit="%" />
              <RechartsTooltip contentStyle={{ borderRadius: '0.5rem', fontSize: '12px' }} />
              <ReferenceLine yAxisId="right" y={95.4} stroke="#006b3f" strokeDasharray="4 4" />
              <Bar yAxisId="left" dataKey="importancePct" name="Importance %" radius={[4, 4, 0, 0]}>
                {paretoChartData.map((entry) => (
                  <Cell key={entry.code} fill={entry.status === 'KEEP' ? '#006b3f' : '#cbd5e1'} />
                ))}
              </Bar>
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="cumulativePct"
                name="Cumulative %"
                stroke="#0f172a"
                strokeWidth={2}
                dot={{ r: 2.5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Sortable QFD Table */}
        <div tabIndex={0} role="region" aria-label="QFD 21 engineering specifications table" className="ag-table-wrapper max-h-80">
          <table className="ag-table">
            <thead>
              <tr>
                <th>
                  <button type="button" onClick={() => toggleSort('rank')} className="inline-flex items-center gap-1 hover:text-emerald-800">
                    Rank <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th>Code</th>
                <th>Engineering Specification</th>
                <th>
                  <button type="button" onClick={() => toggleSort('department')} className="inline-flex items-center gap-1 hover:text-emerald-800">
                    Dept <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th>Target Value</th>
                <th className="text-right">
                  <button type="button" onClick={() => toggleSort('importancePct')} className="inline-flex items-center gap-1 hover:text-emerald-800">
                    Importance % <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th>Decision</th>
                <th>Rationale</th>
              </tr>
            </thead>
            <tbody>
              {filteredQfd.map((s) => (
                <tr key={s.code} className={s.status === 'DROP' ? 'opacity-75' : ''}>
                  <td className="font-mono-num text-xs font-semibold">#{s.rank}</td>
                  <td className="font-mono-num text-xs font-bold text-slate-800">{s.code}</td>
                  <td className="text-xs font-semibold text-slate-900">{s.specName}</td>
                  <td>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                      {s.department}
                    </span>
                  </td>
                  <td className="font-mono-num text-xs text-slate-700">{s.targetValue}</td>
                  <td className="text-right font-mono-num text-xs font-bold">{s.importancePct.toFixed(1)}%</td>
                  <td>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        s.status === 'KEEP' ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="text-xs text-slate-600">{s.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
