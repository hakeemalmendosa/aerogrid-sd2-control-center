import { useMemo, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Download,
  Play,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  FileSpreadsheet,
  AlertTriangle,
  ChevronDown,
} from 'lucide-react';
import {
  BOM_ITEMS,
  BUDGET_CAP_SAR,
  COSO_DUAL_THRESHOLD_SAR,
  type Subsystem,
} from '../data/baselineData';
import {
  applyDualApprovalStep,
  auditTrailToCsv,
  bomToCsv,
  calculateBomSummary,
  evaluateNewPurchaseOrder,
  run50EntryVarianceSuite,
  type ApproverRole,
  type AuditLogEntry,
  type PurchaseOrder,
  type VarianceSuiteResult,
} from '../engine/acfnEngine';
import { AcronymTip } from './AcronymTip';

interface Tab1Props {
  demoMode: boolean;
  purchaseOrders: PurchaseOrder[];
  auditLogs: AuditLogEntry[];
  onAddPurchaseOrder: (po: PurchaseOrder, log: AuditLogEntry) => void;
  onUpdatePurchaseOrder: (po: PurchaseOrder, log: AuditLogEntry) => void;
  varianceSuite: VarianceSuiteResult | null;
  onRunVarianceSuite: (res: VarianceSuiteResult) => void;
}

function triggerCsvDownload(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function Tab1BudgetCoso({
  demoMode,
  purchaseOrders,
  auditLogs,
  onAddPurchaseOrder,
  onUpdatePurchaseOrder,
  varianceSuite,
  onRunVarianceSuite,
}: Tab1Props) {
  const bomSummary = useMemo(() => calculateBomSummary(BOM_ITEMS), []);
  const [subsystemFilter, setSubsystemFilter] = useState<'ALL' | Subsystem>('ALL');
  const [auditFilter, setAuditFilter] = useState<string>('ALL');
  const [varianceFilter, setVarianceFilter] = useState<'FLAGGED' | 'ALL'>('FLAGGED');

  const [vendor, setVendor] = useState('MakerLab Dammam (KSA)');
  const [description, setDescription] = useState('SLA/PETG NACA-Duct Camera Pod Fabrication');
  const [subsystem, setSubsystem] = useState<Subsystem>('AE');
  const [amountSar, setAmountSar] = useState<string>('1450');
  const [sodWarning, setSodWarning] = useState<string | null>(null);

  const approvedSpendSar = useMemo(
    () =>
      purchaseOrders
        .filter((p) => p.status === 'APPROVED_DUAL' || p.status === 'RELEASED_SINGLE')
        .reduce((s, p) => s + p.amountSar, 0),
    [purchaseOrders],
  );

  const filteredBom = useMemo(
    () => (subsystemFilter === 'ALL' ? BOM_ITEMS : BOM_ITEMS.filter((i) => i.subsystem === subsystemFilter)),
    [subsystemFilter],
  );

  const filteredAudit = useMemo(
    () => (auditFilter === 'ALL' ? auditLogs : auditLogs.filter((l) => l.action === auditFilter)),
    [auditLogs, auditFilter],
  );

  const submitPo = (payload: { vendor: string; description: string; subsystem: Subsystem; amountSar: number }) => {
    setSodWarning(null);
    const recentSameVendor = purchaseOrders
      .filter((p) => p.vendor.toLowerCase() === payload.vendor.toLowerCase())
      .reduce((s, p) => s + p.amountSar, 0);
    const nextNum = purchaseOrders.length + 1;
    const { po, auditEntry } = evaluateNewPurchaseOrder(
      {
        id: `PO-M120-${String(nextNum).padStart(3, '0')}`,
        ...payload,
      },
      approvedSpendSar,
      recentSameVendor,
    );
    onAddPurchaseOrder(po, auditEntry);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountSar);
    if (!vendor.trim() || !description.trim() || Number.isNaN(numeric) || numeric <= 0) return;
    submitPo({ vendor: vendor.trim(), description: description.trim(), subsystem, amountSar: numeric });
  };

  const handleApproveStep = (po: PurchaseOrder, role: ApproverRole, approverName: string) => {
    const res = applyDualApprovalStep(po, role, approverName);
    if (res.error) setSodWarning(res.error);
    else setSodWarning(null);
    onUpdatePurchaseOrder(res.po, res.auditEntry);
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ag-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Prototype Budget Cap (C1)
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
            SAR {bomSummary.budgetCapSar.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">Hard ceiling enforced in COSO gate</div>
        </div>

        <div className="ag-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Concept 2 Itemized <AcronymTip code="BOM" />
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            SAR {bomSummary.bomTotalSar.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {bomSummary.bomUtilizationPct}% of cap • 6 categories (16 items)
          </div>
        </div>

        <div className="ag-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Contingency Buffer
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
            SAR {bomSummary.contingencySar.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {bomSummary.contingencyPctOfCap}% of cap • reprints &amp; spares
          </div>
        </div>

        <div className="ag-card p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <AcronymTip code="COSO" /> Dual-Approval (S2)
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-emerald-700 dark:text-emerald-400">100%</div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            2-role sign-off on <AcronymTip code="PO" />s &gt; SAR {COSO_DUAL_THRESHOLD_SAR.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Primary Interactive Section: Live COSO Dual-Approval Gate */}
      <section className="ag-card p-6" aria-labelledby="coso-gate-heading">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="coso-gate-heading" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Interactive <AcronymTip code="COSO" showFullInline={!demoMode} /> Dual-Approval Gate (C1 &amp; S2)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Hard preventive control: blocks any <AcronymTip code="PO" /> &gt; SAR 1,000 or cumulative spend &gt; SAR 6,000 until 2 distinct roles sign off sequentially.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              id="btn-demo-blocked-pod"
              onClick={() =>
                submitPo({
                  vendor: 'MakerLab Dammam / KFUPM FabLab',
                  description: 'Concept 2 SLA/PETG NACA-Duct Camera Pod Shell & Wind-Tunnel Rig',
                  subsystem: 'AE',
                  amountSar: 1450,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-500"
            >
              <Lock className="h-3.5 w-3.5" />
              Test Blocked PO (SAR 1,450 SLA Pod)
            </button>
            <button
              type="button"
              id="btn-demo-blocked-battery"
              onClick={() =>
                submitPo({
                  vendor: 'Tattu MENA / RS Components KSA',
                  description: 'High-C 6S LiPo Benchmark Batteries + Safe Charging Pack',
                  subsystem: 'AE',
                  amountSar: 1100,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-500/20 dark:text-amber-300"
            >
              <Lock className="h-3.5 w-3.5" />
              Test SAR 1,100 LiPo Pack
            </button>
          </div>
        </div>

        {/* Budget Utilization Progress */}
        <div className="mb-5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-400">
              Released Cumulative Spend vs. Prototype Cap (C1)
            </span>
            <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">
              SAR {approvedSpendSar.toLocaleString()} / SAR {BUDGET_CAP_SAR.toLocaleString()} ({((approvedSpendSar / BUDGET_CAP_SAR) * 100).toFixed(1)}%)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                approvedSpendSar > BUDGET_CAP_SAR ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, (approvedSpendSar / BUDGET_CAP_SAR) * 100)}%` }}
            />
          </div>
        </div>

        {sodWarning && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-medium text-rose-800 dark:text-rose-200"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>{sodWarning}</span>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Submit PO Form */}
          <form
            onSubmit={handleFormSubmit}
            className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50 lg:col-span-4"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Submit Purchase Order
            </h3>
            <div>
              <label htmlFor="po-vendor" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Supplier / Vendor
              </label>
              <input
                id="po-vendor"
                type="text"
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                required
              />
            </div>
            <div>
              <label htmlFor="po-desc" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Line Item Description
              </label>
              <input
                id="po-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="po-subsystem" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Subsystem
                </label>
                <select
                  id="po-subsystem"
                  value={subsystem}
                  onChange={(e) => setSubsystem(e.target.value as Subsystem)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="AE">AE (Pod)</option>
                  <option value="ISE">ISE (5S Swap)</option>
                  <option value="ISOM">ISOM (3NF)</option>
                  <option value="ACFN">ACFN (Gov)</option>
                </select>
              </div>
              <div>
                <label htmlFor="po-amount" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Amount (SAR)
                </label>
                <input
                  id="po-amount"
                  type="number"
                  min={1}
                  step="1"
                  value={amountSar}
                  onChange={(e) => setAmountSar(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono-num text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              id="btn-submit-po"
              className="w-full rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-600"
            >
              Evaluate &amp; Submit PO
            </button>
          </form>

          {/* PO Queue */}
          <div className="space-y-3 lg:col-span-8">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Purchase Order Authorization Queue ({purchaseOrders.length})
              </h3>
            </div>
            <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
              {purchaseOrders.map((po) => {
                const isBlocked = po.status.startsWith('BLOCKED');
                const hasController = po.approvals.some((a) => a.role === 'ACFN Controller');
                const hasLead = po.approvals.some((a) => a.role === 'Project Lead / Faculty Advisor');
                return (
                  <div
                    key={po.id}
                    className={`rounded-xl border p-3.5 transition ${
                      isBlocked
                        ? 'border-amber-500/30 bg-amber-500/5 dark:border-amber-500/25 dark:bg-amber-950/20'
                        : 'border-emerald-500/25 bg-emerald-500/5 dark:border-emerald-500/20 dark:bg-emerald-950/15'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-num text-xs font-bold text-slate-900 dark:text-slate-100">
                            {po.id}
                          </span>
                          <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {po.subsystem}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isBlocked
                                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            {isBlocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                            {po.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {po.description}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{po.vendor}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono-num text-base font-bold text-slate-900 dark:text-slate-50">
                          SAR {po.amountSar.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {po.approvals.length}/{po.requiresDualApproval ? 2 : 1} sign-offs
                        </div>
                      </div>
                    </div>

                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{po.reason}</p>

                    {isBlocked && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => handleApproveStep(po, 'ACFN Controller', 'Hakeem (ACFN)')}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                            hasController
                              ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                              : 'bg-slate-800 text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {hasController ? '1. ACFN Controller Signed' : '1. Sign as ACFN Controller'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleApproveStep(po, 'Project Lead / Faculty Advisor', 'Dr. Taha / Team Lead')
                          }
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                            hasLead
                              ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                              : 'bg-emerald-700 text-white hover:bg-emerald-600'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {hasLead ? '2. Project Lead Signed' : '2. Sign as Project Lead / Advisor'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Collapsible Secondary Table: Immutable Audit Trail */}
        <details className="ag-disclosure mt-5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
          <summary className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span className="inline-flex items-center gap-2">
              <ChevronDown className="ag-chevron h-4 w-4 text-slate-400 transition-transform duration-200" />
              Immutable Timestamped Audit Trail ({filteredAudit.length} entries)
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                triggerCsvDownload('AeroGrid_COSO_Audit_Trail.csv', auditTrailToCsv(auditLogs));
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export Audit CSV
            </button>
          </summary>

          <div className="mt-3 space-y-2.5">
            <div className="flex justify-end">
              <select
                aria-label="Filter audit trail by action"
                value={auditFilter}
                onChange={(e) => setAuditFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="ALL">All Actions</option>
                <option value="BLOCKED">Blocked</option>
                <option value="STAGE_1_APPROVAL">Stage 1 Approval</option>
                <option value="STAGE_2_RELEASE">Stage 2 Release</option>
                <option value="CAP_OVERRIDE_BLOCKED">Cap Breach Blocked</option>
                <option value="SUBMITTED">Submitted (Single)</option>
              </select>
            </div>

            <div tabIndex={0} role="region" aria-label="Immutable COSO audit trail log" className="ag-table-wrapper max-h-56">
              <table className="ag-table">
                <thead>
                  <tr>
                    <th>Log ID</th>
                    <th>Timestamp (UTC)</th>
                    <th>PO ID</th>
                    <th>Action</th>
                    <th>Actor / Role</th>
                    <th className="text-right">Amount (SAR)</th>
                    <th>Audit Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAudit.map((log) => (
                    <tr key={log.logId + log.timestampIso}>
                      <td className="font-mono-num text-xs font-semibold">{log.logId}</td>
                      <td className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                        {log.timestampIso.replace('T', ' ').slice(0, 19)}
                      </td>
                      <td className="font-mono-num text-xs font-semibold">{log.poId}</td>
                      <td>
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            log.action.includes('BLOCKED')
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : log.action === 'STAGE_2_RELEASE'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="text-xs">{log.actorRole}</td>
                      <td className="text-right font-mono-num text-xs font-semibold">
                        {log.amountSar.toLocaleString()}
                      </td>
                      <td className="text-xs text-slate-600 dark:text-slate-400">{log.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </details>
      </section>

      {/* Automated ±5% Variance Detection Suite (S1) */}
      <section className="ag-card p-6" aria-labelledby="variance-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="variance-heading" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
              <AlertTriangle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Automated ±5% Variance Detection Engine (S1 — Target ≥ 95% Accuracy)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              50 deterministic test entries (20 normal, 6 boundary ±4.9%, 20 breaches ±5.1%–+25%, 4 split-PO probes near SAR 1,000).
            </p>
          </div>
          <button
            type="button"
            id="btn-run-50-variance"
            onClick={() => onRunVarianceSuite(run50EntryVarianceSuite())}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-600"
          >
            <Play className="h-3.5 w-3.5" />
            Run 50-Entry Verification Suite
          </button>
        </div>

        {varianceSuite ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                <div className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">
                  Detection Accuracy
                </div>
                <div className="mt-1 font-mono-num text-2xl font-bold text-emerald-900 dark:text-emerald-200">
                  {varianceSuite.accuracyPct.toFixed(1)}%
                </div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  {varianceSuite.passedTarget95 ? 'PASS (≥ 95% target)' : 'FAIL'}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
                <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">True Positives</div>
                <div className="mt-1 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {varianceSuite.confusionMatrix.tp}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Breaches &amp; Split-POs</div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
                <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">True Negatives</div>
                <div className="mt-1 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {varianceSuite.confusionMatrix.tn}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Normal &amp; ±4.9% pass</div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
                <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">FP / FN Errors</div>
                <div className="mt-1 font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {varianceSuite.confusionMatrix.fp} / {varianceSuite.confusionMatrix.fn}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Zero misclassifications</div>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">Split-PO Caught</div>
                <div className="mt-1 font-mono-num text-2xl font-bold text-amber-900 dark:text-amber-200">
                  {varianceSuite.splitPoFlagCount} / 4
                </div>
                <div className="text-[11px] text-amber-700 dark:text-amber-400">Near SAR 1,000 gate</div>
              </div>
            </div>

            <details className="ag-disclosure border-t border-slate-200/80 pt-3 dark:border-slate-800" open={demoMode}>
              <summary className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span className="inline-flex items-center gap-2">
                  <ChevronDown className="ag-chevron h-4 w-4 text-slate-400 transition-transform duration-200" />
                  Inspect Ledger Entries ({varianceFilter === 'FLAGGED' ? `${varianceSuite.flaggedCount} flagged` : 'All 50 entries'})
                </span>
                <div className="flex gap-1.5" onClick={(e) => e.preventDefault()}>
                  <button
                    type="button"
                    onClick={() => setVarianceFilter('FLAGGED')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      varianceFilter === 'FLAGGED'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    Flagged ({varianceSuite.flaggedCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setVarianceFilter('ALL')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      varianceFilter === 'ALL'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    All 50
                  </button>
                </div>
              </summary>

              <div tabIndex={0} role="region" aria-label="50-entry variance detection table" className="ag-table-wrapper mt-3 max-h-72">
                <table className="ag-table">
                  <thead>
                    <tr>
                      <th>Entry</th>
                      <th>Description</th>
                      <th>Case Type</th>
                      <th className="text-right">Budget</th>
                      <th className="text-right">Actual</th>
                      <th className="text-right">Var %</th>
                      <th>Status</th>
                      <th>Audit Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {varianceSuite.entries
                      .filter((e) => (varianceFilter === 'FLAGGED' ? e.detectedFlag : true))
                      .map((entry) => (
                        <tr key={entry.entryId}>
                          <td className="font-mono-num text-xs font-semibold">{entry.entryId}</td>
                          <td className="text-xs font-medium">{entry.category}</td>
                          <td className="text-xs text-slate-500 dark:text-slate-400">{entry.caseType}</td>
                          <td className="text-right font-mono-num text-xs">{entry.budgetedSar.toFixed(2)}</td>
                          <td className="text-right font-mono-num text-xs">{entry.actualSar.toFixed(2)}</td>
                          <td
                            className={`text-right font-mono-num text-xs font-bold ${
                              Math.abs(entry.variancePct) > 5
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {entry.variancePct > 0 ? '+' : ''}
                            {entry.variancePct.toFixed(2)}%
                          </td>
                          <td>
                            {entry.detectedFlag ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
                                <XCircle className="h-3 w-3" /> FLAGGED
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" /> PASS
                              </span>
                            )}
                          </td>
                          <td className="text-xs text-slate-500 dark:text-slate-400">{entry.flagReason}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Click <strong>Run 50-Entry Verification Suite</strong> to execute all 50 test cases and view the Confusion Matrix.
          </div>
        )}
      </section>

      {/* Itemized Concept 2 BOM Table */}
      <section className="ag-card p-6" aria-labelledby="bom-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="bom-heading" className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-50">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Itemized Concept 2 <AcronymTip code="BOM" showFullInline={!demoMode} /> (SAR 4,650 + SAR 1,350 Buffer = SAR 6,000)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Concrete quantities, unit prices, supplier quotes, and COSO approval tiers across all 6 subsystem categories.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter BOM by subsystem"
              value={subsystemFilter}
              onChange={(e) => setSubsystemFilter(e.target.value as 'ALL' | Subsystem)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">All Subsystems (16)</option>
              <option value="AE">AE — Aerospace</option>
              <option value="ISE">ISE — Industrial</option>
              <option value="ISOM">ISOM — Info Systems</option>
              <option value="ACFN">ACFN — Finance</option>
            </select>
            <button
              type="button"
              id="btn-export-bom-csv"
              onClick={() => triggerCsvDownload('BOM_Itemized_With_Sources.csv', bomToCsv(BOM_ITEMS))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export BOM CSV
            </button>
          </div>
        </div>

        <div tabIndex={0} role="region" aria-label="Itemized Concept 2 Bill of Materials" className="ag-table-wrapper">
          <table className="ag-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Category &amp; Line Item</th>
                <th>Dept</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Unit (SAR)</th>
                <th className="text-right">Extended (SAR)</th>
                <th>Supplier Reference</th>
                <th>COSO Tier</th>
              </tr>
            </thead>
            <tbody>
              {filteredBom.map((item) => {
                const ext = item.qty * item.unitPriceSar;
                const isDual = item.cosoTier.startsWith('Dual');
                return (
                  <tr key={item.id}>
                    <td className="font-mono-num text-xs font-semibold text-slate-500 dark:text-slate-400">{item.id}</td>
                    <td>
                      <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">{item.category}</div>
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100">{item.itemName}</div>
                    </td>
                    <td>
                      <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {item.subsystem}
                      </span>
                    </td>
                    <td className="text-right font-mono-num text-xs">
                      {item.qty} {item.unit}
                    </td>
                    <td className="text-right font-mono-num text-xs">{item.unitPriceSar.toLocaleString()}</td>
                    <td className="text-right font-mono-num text-xs font-bold">{ext.toLocaleString()}</td>
                    <td className="text-xs text-slate-500 dark:text-slate-400">{item.supplierRef}</td>
                    <td>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isDual
                            ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                            : 'bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {isDual ? 'Dual (> 1,000)' : 'Standard'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5}>Concept 2 Itemized BOM Subtotal (6 Categories)</td>
                <td className="text-right font-mono-num text-emerald-700 dark:text-emerald-400">
                  SAR {bomSummary.bomTotalSar.toLocaleString()}
                </td>
                <td colSpan={2} className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  77.5% of SAR 6,000 Cap
                </td>
              </tr>
              <tr>
                <td colSpan={5}>Justified Contingency Buffer (22.5% of Cap)</td>
                <td className="text-right font-mono-num">SAR {bomSummary.contingencySar.toLocaleString()}</td>
                <td colSpan={2} className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  Post-wind-tunnel SLA reprints, LiPo freight &amp; 5S spares
                </td>
              </tr>
              <tr>
                <td colSpan={5} className="text-emerald-800 dark:text-emerald-300">
                  TOTAL AUTHORIZED PROTOTYPE CAP (C1)
                </td>
                <td className="text-right font-mono-num text-sm text-emerald-800 dark:text-emerald-300">
                  SAR {bomSummary.budgetCapSar.toLocaleString()}
                </td>
                <td colSpan={2} className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  100% COSO Dual Gate Active
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
