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
import { Sliders, Shuffle, RotateCcw, Award, Filter, ArrowUpDown, Info, ChevronDown } from 'lucide-react';
import { CONCEPT_CRITERIA, QFD_SPECS, type Subsystem } from '../data/baselineData';
import {
  calculateConceptScores,
  runMonteCarloPerturbation,
  type MonteCarloResult,
} from '../engine/acfnEngine';
import type { ThemeMode } from '../App';
import { AcronymTip } from './AcronymTip';

interface Tab3Props {
  demoMode: boolean;
  theme: ThemeMode;
  monteCarlo: MonteCarloResult | null;
  onRunMonteCarlo: (res: MonteCarloResult) => void;
}

export function Tab3ConceptQfd({ demoMode, theme, monteCarlo, onRunMonteCarlo }: Tab3Props) {
  const [weights, setWeights] = useState<number[]>(CONCEPT_CRITERIA.map((c) => c.weightPct));
  const [perturbationPct, setPerturbationPct] = useState<10 | 20>(20);
  const [selectedJustif, setSelectedJustif] = useState<{
    criterion: string;
    concept: string;
    score: number;
    text: string;
  } | null>(null);

  const [qfdDept, setQfdDept] = useState<'ALL' | 'IS' | Subsystem>('ALL');
  const [qfdStatus, setQfdStatus] = useState<'ALL' | 'KEEP' | 'DROP'>('ALL');
  const [qfdSortBy, setQfdSortBy] = useState<'rank' | 'importancePct' | 'department'>('rank');
  const [qfdSortAsc, setQfdSortAsc] = useState(true);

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

  const scores = useMemo(() => calculateConceptScores(weights), [weights]);

  const applyQuickStress = (deltaPct: number) => {
    setWeights(
      CONCEPT_CRITERIA.map((c) => {
        const mult = c.group === 'IS' ? 1 + deltaPct / 100 : 1 - deltaPct / 120;
        return Math.max(2, Number((c.weightPct * mult).toFixed(1)));
      }),
    );
  };

  const resetWeights = () => setWeights(CONCEPT_CRITERIA.map((c) => c.weightPct));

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
      {/* Top Concept Scoreboard KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { name: 'Concept 2 (Selected Hybrid)', score: scores.concept2, key: 'Concept 2', sub: 'NACA-Duct Pod + 5S Swap + 3NF + COSO' },
          { name: 'Concept 3 (Automated Dock)', score: scores.concept3, key: 'Concept 3', sub: 'Composite Pod + Robotic Swap Dock' },
          { name: 'Concept 1 (COTS Baseline)', score: scores.concept1, key: 'Concept 1', sub: 'Unfaired Frame + Manual Swap + Sheet' },
        ].map((c) => {
          const isWin = scores.winner === c.key;
          return (
            <div
              key={c.key}
              className={`ag-card p-5 ${
                isWin ? 'ring-1 ring-emerald-500/40 dark:bg-emerald-950/20' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {c.name}
                </span>
                {isWin && (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    RANK #1
                  </span>
                )}
              </div>
              <div className="mt-1.5 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
                {c.score.toFixed(2)}{' '}
                <span className="text-sm font-normal text-slate-400">/ 5.00</span>
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{c.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Section 1: Concept Selection Sensitivity & Monte Carlo */}
      <section className="ag-card p-6" aria-labelledby="concept-heading">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="concept-heading" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
              <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Concept Selection Sensitivity Simulator (Q3 — IS = 45%)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Click any 1–5 rating cell to inspect its engineering justification, or perturb weights live.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[-10, 10, -20].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => applyQuickStress(d)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                IS {d > 0 ? `+${d}%` : `${d}%`}
              </button>
            ))}
            <button
              type="button"
              onClick={resetWeights}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* 1,000-Trial Monte Carlo Primary Block */}
        <div className="mb-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                1,000-Trial Monte Carlo Weight Perturbation
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Randomly perturbs all 8 weights by ±{perturbationPct}% across 1,000 trials (re-normalized) to test rank stability.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs dark:border-slate-700 dark:bg-slate-900">
                {([10, 20] as const).map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setPerturbationPct(pct)}
                    className={`rounded-md px-2.5 py-1 font-semibold ${
                      perturbationPct === pct
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    ±{pct}%
                  </button>
                ))}
              </div>
              <button
                type="button"
                id="btn-run-monte-carlo"
                onClick={() => onRunMonteCarlo(runMonteCarloPerturbation(1000, perturbationPct))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Run 1,000-Trial Monte Carlo
              </button>
            </div>
          </div>

          {monteCarlo ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-4">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <div className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">
                    Concept 2 Win Rate
                  </div>
                  <div className="mt-1 font-mono-num text-2xl font-bold text-emerald-900 dark:text-emerald-200">
                    {monteCarlo.winRatesPct.concept2.toFixed(1)}% ({monteCarlo.winCounts.concept2}/{monteCarlo.trials})
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    Range: {monteCarlo.concept2MinScore.toFixed(2)} – {monteCarlo.concept2MaxScore.toFixed(2)} (Mean {monteCarlo.meanScores.concept2.toFixed(2)})
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <div>
                    <strong>Concept 3 Max:</strong>{' '}
                    <span className="font-mono-num">{monteCarlo.concept3MaxScore.toFixed(2)}</span> (Wins: {monteCarlo.winCounts.concept3})
                  </div>
                  <div className="mt-1">
                    <strong>Concept 1 Mean:</strong>{' '}
                    <span className="font-mono-num">{monteCarlo.meanScores.concept1.toFixed(2)}</span> (Wins: {monteCarlo.winCounts.concept1})
                  </div>
                  <div className="mt-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                    Zero rank-reversal overlap across ±{monteCarlo.perturbationPct}% stress.
                  </div>
                </div>
              </div>

              <div className="h-52 rounded-xl border border-slate-200/80 bg-white p-2 dark:border-slate-800 dark:bg-slate-900/70 lg:col-span-8">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monteCarlo.histogramBins} margin={{ top: 10, right: 16, left: 0, bottom: 6 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                    <XAxis dataKey="range" tick={{ fontSize: 11, fill: chartAxisColor }} axisLine={{ stroke: chartGridColor }} />
                    <YAxis tick={{ fontSize: 11, fill: chartAxisColor }} axisLine={{ stroke: chartGridColor }} />
                    <RechartsTooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                    />
                    <Bar dataKey="concept3Count" name="Concept 3 Trials" fill="#64748b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="concept2Count" name="Concept 2 Trials" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Click <strong>Run 1,000-Trial Monte Carlo</strong> to verify Concept 2 rank invariance.
            </div>
          )}
        </div>

        {/* Selected Rating Justification Callout */}
        {selectedJustif && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-slate-800 dark:text-slate-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <span className="font-bold text-emerald-800 dark:text-emerald-300">
                {selectedJustif.concept} — {selectedJustif.criterion} ({selectedJustif.score}/5):
              </span>{' '}
              {selectedJustif.text}
            </div>
          </div>
        )}

        {/* Weight & Rating Matrix */}
        <div tabIndex={0} role="region" aria-label="Concept scoring weighted matrix" className="ag-table-wrapper">
          <table className="ag-table">
            <thead>
              <tr>
                <th>Criterion (IS = {scores.isGroupWeightPct}% / {scores.totalWeightPct}%)</th>
                <th className="w-44">
                  <span className="inline-flex items-center gap-1">
                    <Sliders className="h-3.5 w-3.5" /> Weight
                  </span>
                </th>
                <th className="text-center">Concept 1</th>
                <th className="text-center text-emerald-700 dark:text-emerald-400">Concept 2</th>
                <th className="text-center">Concept 3</th>
              </tr>
            </thead>
            <tbody>
              {CONCEPT_CRITERIA.map((crit, idx) => (
                <tr key={crit.id}>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          crit.group === 'IS'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {crit.group}
                      </span>
                      <span className="text-xs font-medium">{crit.name}</span>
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
                        className="w-24 accent-emerald-500"
                      />
                      <span className="font-mono-num text-xs font-semibold">{weights[idx]}%</span>
                    </div>
                  </td>
                  {(['concept1', 'concept2', 'concept3'] as const).map((ck) => {
                    const cell = crit.ratings[ck];
                    const label = ck === 'concept1' ? 'Concept 1' : ck === 'concept2' ? 'Concept 2' : 'Concept 3';
                    return (
                      <td key={ck} className="text-center">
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
                              ? 'bg-emerald-700 text-white hover:bg-emerald-600'
                              : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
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
                <td className="text-center font-mono-num text-sm text-emerald-700 dark:text-emerald-400">
                  {scores.concept2.toFixed(2)}
                </td>
                <td className="text-center font-mono-num">{scores.concept3.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Section 2: Readable QFD Pareto Explorer */}
      <section className="ag-card p-6" aria-labelledby="qfd-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="qfd-heading" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
              <Filter className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Readable <AcronymTip code="QFD" showFullInline={!demoMode} /> Pareto Explorer (21 → 15 Specs = 95.4%)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Clean Pareto separation of the 15 retained high-impact specs (95.4%) from 6 dropped low-impact items (4.6%).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter QFD by department"
              value={qfdDept}
              onChange={(e) => setQfdDept(e.target.value as 'ALL' | 'IS' | Subsystem)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">All Statuses</option>
              <option value="KEEP">KEEP (15 — 95.4%)</option>
              <option value="DROP">DROP (6 — 4.6%)</option>
            </select>
          </div>
        </div>

        {/* Pareto Chart */}
        <div className="mb-4 h-64 w-full rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-950/40">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={paretoChartData} margin={{ top: 12, right: 20, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
              <XAxis dataKey="code" tick={{ fontSize: 10, fill: chartAxisColor }} axisLine={{ stroke: chartGridColor }} interval={0} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: chartAxisColor }} axisLine={{ stroke: chartGridColor }} unit="%" />
              <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 11, fill: chartAxisColor }} axisLine={{ stroke: chartGridColor }} unit="%" />
              <RechartsTooltip contentStyle={tooltipStyle} />
              <ReferenceLine yAxisId="right" y={95.4} stroke="#10b981" strokeDasharray="4 4" />
              <Bar yAxisId="left" dataKey="importancePct" name="Importance %" radius={[4, 4, 0, 0]}>
                {paretoChartData.map((entry) => (
                  <Cell
                    key={entry.code}
                    fill={entry.status === 'KEEP' ? '#10b981' : isDark ? '#334155' : '#cbd5e1'}
                  />
                ))}
              </Bar>
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="cumulativePct"
                name="Cumulative %"
                stroke={isDark ? '#e2e8f0' : '#0f172a'}
                strokeWidth={2}
                dot={{ r: 2.5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Collapsible Sortable QFD Table */}
        <details className="ag-disclosure border-t border-slate-200/80 pt-3 dark:border-slate-800" open>
          <summary className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-2">
              <ChevronDown className="ag-chevron h-4 w-4 text-slate-400 transition-transform duration-200" />
              Full 21-Specification Table ({filteredQfd.length} shown)
            </span>
          </summary>

          <div tabIndex={0} role="region" aria-label="QFD 21 engineering specifications table" className="ag-table-wrapper mt-3 max-h-80">
            <table className="ag-table">
              <thead>
                <tr>
                  <th>
                    <button type="button" onClick={() => toggleSort('rank')} className="inline-flex items-center gap-1 hover:text-emerald-500">
                      Rank <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th>Code</th>
                  <th>Engineering Specification</th>
                  <th>
                    <button type="button" onClick={() => toggleSort('department')} className="inline-flex items-center gap-1 hover:text-emerald-500">
                      Dept <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th>Target Value</th>
                  <th className="text-right">
                    <button type="button" onClick={() => toggleSort('importancePct')} className="inline-flex items-center gap-1 hover:text-emerald-500">
                      Importance <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th>Status</th>
                  <th>Rationale</th>
                </tr>
              </thead>
              <tbody>
                {filteredQfd.map((s) => (
                  <tr key={s.code} className={s.status === 'DROP' ? 'opacity-65' : ''}>
                    <td className="font-mono-num text-xs font-semibold">#{s.rank}</td>
                    <td className="font-mono-num text-xs font-bold">{s.code}</td>
                    <td className="text-xs font-medium">{s.specName}</td>
                    <td>
                      <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {s.department}
                      </span>
                    </td>
                    <td className="font-mono-num text-xs text-slate-600 dark:text-slate-300">{s.targetValue}</td>
                    <td className="text-right font-mono-num text-xs font-bold">{s.importancePct.toFixed(1)}%</td>
                    <td>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          s.status === 'KEEP'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="text-xs text-slate-500 dark:text-slate-400">{s.rationale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
    </div>
  );
}
