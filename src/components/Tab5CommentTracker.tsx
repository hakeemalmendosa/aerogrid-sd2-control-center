import { useMemo, useState } from 'react';
import { ClipboardCheck, ExternalLink, CheckCircle2, Clock } from 'lucide-react';
import { FACULTY_COMMENTS, type FacultyComment } from '../data/baselineData';

interface Tab5Props {
  onJumpToTab: (tab: FacultyComment['proofTab']) => void;
}

const EVALUATORS: Array<'ALL' | FacultyComment['evaluator']> = [
  'ALL',
  'Taha Nasir',
  'Dr. Suhail Hyder',
  'Dr. Omran Alomran',
  'Dr. Saleh Alwahaishi',
];

export function Tab5CommentTracker({ onJumpToTab }: Tab5Props) {
  const [evaluatorFilter, setEvaluatorFilter] = useState<'ALL' | FacultyComment['evaluator']>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | FacultyComment['status']>('ALL');

  const filtered = useMemo(
    () =>
      FACULTY_COMMENTS.filter((c) => {
        if (evaluatorFilter !== 'ALL' && c.evaluator !== evaluatorFilter) return false;
        if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
        return true;
      }),
    [evaluatorFilter, statusFilter],
  );

  const closedCount = FACULTY_COMMENTS.filter((c) => c.status === 'Closed in App').length;
  const sd2Count = FACULTY_COMMENTS.filter((c) => c.status === 'Action in SD II').length;

  return (
    <div className="space-y-6">
      {/* Evaluator Coverage KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="ag-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tracked CDR Critiques
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
            {FACULTY_COMMENTS.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">All 4 KFUPM evaluators (ACFN, AE, ISE, ISOM)</div>
        </div>

        <div className="ag-card p-5 ring-1 ring-emerald-500/30 dark:bg-emerald-950/20">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Closed Live in App
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-emerald-800 dark:text-emerald-300">
            {closedCount}{' '}
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              ({Math.round((closedCount / FACULTY_COMMENTS.length) * 100)}%)
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Verifiable live during panel defense</div>
        </div>

        <div className="ag-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Scheduled SD II Lab Sprints
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
            {sd2Count}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Wind-tunnel, 5S bench &amp; live 3NF DB hookup</div>
        </div>
      </div>

      {/* Filterable Comment Closure Table */}
      <section className="ag-card p-6" aria-labelledby="tracker-heading">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="tracker-heading" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
              <ClipboardCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Faculty CDR Comment Closure Tracker
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Filter by evaluator or status and jump directly to the live verification tab.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1">
              {EVALUATORS.map((ev) => (
                <button
                  key={ev}
                  type="button"
                  onClick={() => setEvaluatorFilter(ev)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    evaluatorFilter === ev
                      ? 'bg-emerald-700 font-semibold text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {ev === 'ALL' ? 'All Evaluators' : ev}
                </button>
              ))}
            </div>
            <select
              aria-label="Filter comments by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | FacultyComment['status'])}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">All Statuses</option>
              <option value="Closed in App">Closed in App</option>
              <option value="Action in SD II">Action in SD II</option>
            </select>
          </div>
        </div>

        <div tabIndex={0} role="region" aria-label="Faculty CDR comment closure matrix" className="ag-table-wrapper">
          <table className="ag-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Evaluator</th>
                <th>CDR Critique</th>
                <th>SD II Closure Action</th>
                <th>Status</th>
                <th>Direct Proof</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const isClosed = item.status === 'Closed in App';
                return (
                  <tr key={item.id}>
                    <td className="font-mono-num text-xs font-bold text-slate-500 dark:text-slate-400">{item.id}</td>
                    <td>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{item.evaluator}</div>
                      <span className="mt-0.5 inline-block rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                        {item.department}
                      </span>
                    </td>
                    <td className="max-w-xs text-xs text-slate-600 dark:text-slate-400">{item.critique}</td>
                    <td className="max-w-sm text-xs text-slate-800 dark:text-slate-200">{item.closureAction}</td>
                    <td>
                      <span
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          isClosed
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {isClosed ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => onJumpToTab(item.proofTab)}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-700 hover:text-white dark:text-emerald-300 dark:hover:bg-emerald-600 dark:hover:text-white"
                      >
                        {item.proofLabel}
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
