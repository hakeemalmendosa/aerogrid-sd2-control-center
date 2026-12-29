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
      {/* Evaluator Coverage Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="ag-card p-4">
          <div className="text-xs font-semibold uppercase text-slate-500">Tracked CDR Critiques</div>
          <div className="mt-1 font-mono-num text-2xl font-bold text-slate-900">{FACULTY_COMMENTS.length}</div>
          <div className="mt-1 text-xs text-slate-600">Across all 4 KFUPM evaluators (ACFN, AE, ISE, ISOM)</div>
        </div>
        <div className="ag-card border-emerald-200 bg-emerald-50/50 p-4">
          <div className="text-xs font-semibold uppercase text-emerald-800">Closed Live in App</div>
          <div className="mt-1 font-mono-num text-2xl font-bold text-emerald-950">
            {closedCount} <span className="text-sm font-medium text-emerald-700">({Math.round((closedCount / FACULTY_COMMENTS.length) * 100)}%)</span>
          </div>
          <div className="mt-1 text-xs text-emerald-800">Verifiable right now during panel defense</div>
        </div>
        <div className="ag-card p-4">
          <div className="text-xs font-semibold uppercase text-slate-500">Scheduled SD II Lab Sprints</div>
          <div className="mt-1 font-mono-num text-2xl font-bold text-slate-900">{sd2Count}</div>
          <div className="mt-1 text-xs text-slate-600">Physical wind-tunnel, 5S bench, and live 3NF DB hookup</div>
        </div>
      </div>

      {/* Filterable Comment Closure Table */}
      <section className="ag-card p-5" aria-labelledby="tracker-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="tracker-heading" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <ClipboardCheck className="h-5 w-5 text-emerald-700" />
              Faculty CDR Comment Closure Tracker
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Filter by evaluator or closure status and click any proof link to jump straight to the live evidence tab.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1">
              {EVALUATORS.map((ev) => (
                <button
                  key={ev}
                  type="button"
                  onClick={() => setEvaluatorFilter(ev)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    evaluatorFilter === ev
                      ? 'bg-emerald-700 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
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
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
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
                <th>Evaluator (Dept)</th>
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
                    <td className="font-mono-num text-xs font-bold text-slate-700">{item.id}</td>
                    <td>
                      <div className="text-xs font-bold text-slate-900">{item.evaluator}</div>
                      <span className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {item.department}
                      </span>
                    </td>
                    <td className="max-w-xs text-xs text-slate-700">{item.critique}</td>
                    <td className="max-w-sm text-xs text-slate-800">{item.closureAction}</td>
                    <td>
                      <span
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isClosed ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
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
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-emerald-700/40 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-700 hover:text-white"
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
