import { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Calculator,
  Sliders,
  Box,
  ClipboardCheck,
  Presentation,
  Download,
  Upload,
  RotateCcw,
  FlaskConical,
  Zap,
  Sun,
  Moon,
  ChevronDown,
} from 'lucide-react';
import {
  SAMPLE_ISOM_PAYLOAD_JSON,
  evaluateNewPurchaseOrder,
  ingestTelemetryContract,
  run50EntryVarianceSuite,
  runMonteCarloPerturbation,
  type AuditLogEntry,
  type ContractIngestionResult,
  type MonteCarloResult,
  type PurchaseOrder,
  type VarianceSuiteResult,
} from './engine/acfnEngine';
import { Tab1BudgetCoso } from './components/Tab1BudgetCoso';
import { Tab2CpfhDcfContract } from './components/Tab2CpfhDcfContract';
import { Tab3ConceptQfd } from './components/Tab3ConceptQfd';
import { Tab4Architecture3D } from './components/Tab4Architecture3D';
import { Tab5CommentTracker } from './components/Tab5CommentTracker';
import { AcronymTip } from './components/AcronymTip';

export type ThemeMode = 'dark' | 'light';
type TabId = 'tab1' | 'tab2' | 'tab3' | 'tab4' | 'tab5';

const STORAGE_KEY = 'aerogrid_sd2_acfn_state_v1';
const THEME_STORAGE_KEY = 'aerogrid_theme';

interface PersistedState {
  purchaseOrders: PurchaseOrder[];
  auditLogs: AuditLogEntry[];
  varianceSuite: VarianceSuiteResult | null;
  lastContractResult: ContractIngestionResult | null;
  monteCarlo: MonteCarloResult | null;
}

function loadInitialTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Fallback to default dark mode
  }
  return 'dark';
}

function applyThemeToDocument(theme: ThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark');
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute('content', theme);
}

function buildInitialState(): PersistedState {
  const po1 = evaluateNewPurchaseOrder(
    {
      id: 'PO-M120-001',
      vendor: 'SACO Hardware Khobar (KSA)',
      description: '5S Swap Station Workbench, Shadow-Board Foam & Quick-Release Jig',
      subsystem: 'ISE',
      amountSar: 750,
      createdAtIso: '2026-12-28T09:15:00.000Z',
    },
    0,
  );
  const po2 = evaluateNewPurchaseOrder(
    {
      id: 'PO-M120-002',
      vendor: 'MakerLab Dammam / KFUPM FabLab',
      description: 'Concept 2 SLA/PETG NACA-Duct Camera Pod Shell & Wind-Tunnel Rig',
      subsystem: 'AE',
      amountSar: 1450,
      createdAtIso: '2026-12-28T10:30:00.000Z',
    },
    750,
  );
  const po3 = evaluateNewPurchaseOrder(
    {
      id: 'PO-M120-003',
      vendor: 'Tattu MENA / RS Components KSA',
      description: 'High-C 6S LiPo Benchmark Batteries + Dual Smart Balance Charger',
      subsystem: 'AE',
      amountSar: 1100,
      createdAtIso: '2026-12-28T11:05:00.000Z',
    },
    750,
  );

  return {
    purchaseOrders: [po2.po, po3.po, po1.po],
    auditLogs: [po3.auditEntry, po2.auditEntry, po1.auditEntry],
    varianceSuite: run50EntryVarianceSuite(),
    lastContractResult: ingestTelemetryContract(SAMPLE_ISOM_PAYLOAD_JSON, 'JSON', 43),
    monteCarlo: runMonteCarloPerturbation(1000, 20),
  };
}

function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.purchaseOrders) || !Array.isArray(parsed.auditLogs)) {
      return buildInitialState();
    }
    return {
      purchaseOrders: parsed.purchaseOrders,
      auditLogs: parsed.auditLogs,
      varianceSuite: parsed.varianceSuite ?? null,
      lastContractResult: parsed.lastContractResult ?? null,
      monteCarlo: parsed.monteCarlo ?? null,
    };
  } catch {
    return buildInitialState();
  }
}

const TABS: Array<{ id: TabId; label: string; shortLabel: string; icon: typeof ShieldCheck }> = [
  { id: 'tab1', label: '1. BOM & COSO Gate', shortLabel: '1. BOM & COSO', icon: ShieldCheck },
  { id: 'tab2', label: '2. CPFH, DCF & Sync', shortLabel: '2. CPFH & DCF', icon: Calculator },
  { id: 'tab3', label: '3. Concept Q3 & QFD', shortLabel: '3. Q3 & QFD', icon: Sliders },
  { id: 'tab4', label: '4. Architecture & 3D', shortLabel: '4. SVG & 3D', icon: Box },
  { id: 'tab5', label: '5. CDR Closure Tracker', shortLabel: '5. CDR Closure', icon: ClipboardCheck },
];

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadInitialTheme());
  const [activeTab, setActiveTab] = useState<TabId>('tab1');
  const [demoMode, setDemoMode] = useState<boolean>(false);
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Sync theme to document root, color-scheme meta, and localStorage
  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  // Keep multiple open tabs synced on storage changes (Modern Web Guidance)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }, [state]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = TABS.length - 1;
    else return;

    e.preventDefault();
    setActiveTab(TABS[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  const handleAddPo = (po: PurchaseOrder, log: AuditLogEntry) => {
    setState((prev) => ({
      ...prev,
      purchaseOrders: [po, ...prev.purchaseOrders],
      auditLogs: [log, ...prev.auditLogs],
    }));
  };

  const handleUpdatePo = (po: PurchaseOrder, log: AuditLogEntry) => {
    setState((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.map((item) => (item.id === po.id ? po : item)),
      auditLogs: [log, ...prev.auditLogs],
    }));
  };

  const handleExportStateJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aerogrid-sd2-control-state.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportStateJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? '')) as Partial<PersistedState>;
        if (Array.isArray(parsed.purchaseOrders) && Array.isArray(parsed.auditLogs)) {
          setState({
            purchaseOrders: parsed.purchaseOrders,
            auditLogs: parsed.auditLogs,
            varianceSuite: parsed.varianceSuite ?? null,
            lastContractResult: parsed.lastContractResult ?? null,
            monteCarlo: parsed.monteCarlo ?? null,
          });
        }
      } catch {
        // Ignore invalid JSON file
      }
    };
    reader.readAsText(file);
  };

  const handleResetDemo = () => {
    setState(buildInitialState());
  };

  const triggerLiveDemoAction = (action: 'po' | 'variance' | 'isom' | 'mc' | '3d') => {
    if (action === 'po') {
      const approvedSpend = state.purchaseOrders
        .filter((p) => p.status === 'APPROVED_DUAL' || p.status === 'RELEASED_SINGLE')
        .reduce((s, p) => s + p.amountSar, 0);
      const { po, auditEntry } = evaluateNewPurchaseOrder(
        {
          id: `PO-DEMO-${String(state.purchaseOrders.length + 1).padStart(3, '0')}`,
          vendor: 'MakerLab Dammam / KFUPM FabLab',
          description: 'DEMO: Concept 2 SLA/PETG NACA-Duct Camera Pod (Dual-Approval Trigger)',
          subsystem: 'AE',
          amountSar: 1450,
        },
        approvedSpend,
      );
      handleAddPo(po, auditEntry);
      setActiveTab('tab1');
    } else if (action === 'variance') {
      setState((prev) => ({ ...prev, varianceSuite: run50EntryVarianceSuite() }));
      setActiveTab('tab1');
    } else if (action === 'isom') {
      const res = ingestTelemetryContract(SAMPLE_ISOM_PAYLOAD_JSON, 'JSON', 43);
      setState((prev) => ({ ...prev, lastContractResult: res }));
      setActiveTab('tab2');
    } else if (action === 'mc') {
      setState((prev) => ({ ...prev, monteCarlo: runMonteCarloPerturbation(1000, 20) }));
      setActiveTab('tab3');
    } else {
      setActiveTab('tab4');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      {/* Sleek Executive Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-950/90">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 font-mono-num text-xs font-bold tracking-tight text-white">
                M120
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-slate-50">
                  AeroGrid Senior Design II — ACFN Control Center
                </h1>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  KFUPM Team M120 • Lab-Validated Hybrid Prototype (AE • ISE • ISOM • ACFN)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                id="btn-toggle-theme"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-slate-600" />
                    <span>Dark</span>
                  </>
                )}
              </button>

              <button
                type="button"
                id="btn-toggle-demo-mode"
                aria-pressed={demoMode}
                onClick={() => setDemoMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  demoMode
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'border border-emerald-700/40 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
                }`}
              >
                <Presentation className="h-3.5 w-3.5" />
                Live Panel Demo Mode: {demoMode ? 'ON' : 'OFF'}
              </button>

              {!demoMode && (
                <div className="hidden items-center gap-1 sm:flex">
                  <button
                    type="button"
                    onClick={handleExportStateJson}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
                    title="Export local workspace state to JSON"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Save
                  </button>
                  <label
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
                    title="Load saved state JSON"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Load
                    <input type="file" accept=".json" onChange={handleImportStateJson} className="sr-only" />
                  </label>
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
                    title="Reset demo state to verified baseline"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Calm, restrained 1-line academic scope bar */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-100/80 px-3 py-1.5 text-[11px] text-slate-600 dark:border-slate-800/80 dark:bg-slate-900/70 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <FlaskConical className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <strong className="font-semibold text-slate-800 dark:text-slate-200">Strict Academic Scope:</strong> Lab-Validated Prototype Only — No Outdoor Public Flights, No Municipal Deployment/Policy Claims, No Computer Vision (CV).
            </span>
            <span className="font-mono-num text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
              Simulated / Lab Benchmark Data
            </span>
          </div>

          {/* Live Panel Demo Quick-Trigger Bar */}
          {demoMode && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-50 px-3 py-2 dark:bg-emerald-950/40">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                <Zap className="h-3.5 w-3.5" /> 1-Click Panel Triggers:
              </span>
              <button
                type="button"
                onClick={() => triggerLiveDemoAction('po')}
                className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400"
              >
                Trigger Blocked SAR 1,450 PO
              </button>
              <button
                type="button"
                onClick={() => triggerLiveDemoAction('variance')}
                className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
              >
                Run 50-Entry ±5% Suite
              </button>
              <button
                type="button"
                onClick={() => triggerLiveDemoAction('isom')}
                className="rounded-md bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-500"
              >
                Simulate ISOM Sync (&lt;5s)
              </button>
              <button
                type="button"
                onClick={() => triggerLiveDemoAction('mc')}
                className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-100 hover:bg-slate-700"
              >
                1,000-Trial Monte Carlo
              </button>
              <button
                type="button"
                onClick={() => triggerLiveDemoAction('3d')}
                className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-100 hover:bg-slate-700"
              >
                Open Labeled SVG &amp; 3D Lab
              </button>
            </div>
          )}
        </div>

        {/* Single-row accessible tablist (Modern Web Guidance) */}
        <nav aria-label="AeroGrid control center sections" className="border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div role="tablist" aria-label="Control Center Tabs" className="ag-tablist">
              {TABS.map((tab, idx) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-btn-${tab.id}`}
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`ag-tab inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium transition sm:text-[13px] ${
                      selected
                        ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden md:inline">{tab.label}</span>
                    <span className="md:hidden">{tab.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Collapsible Acronym Glossary (decluttered by default; inline tips remain active everywhere) */}
        {!demoMode && (
          <details className="ag-disclosure mb-5 rounded-xl border border-slate-200/80 bg-white/80 px-4 py-2.5 text-xs dark:border-slate-800/80 dark:bg-slate-900/60">
            <summary className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span>
                <strong className="font-semibold text-slate-800 dark:text-slate-200">Acronym Glossary</strong> — click to expand all 12 definitions (or hover any dotted term inline)
              </span>
              <ChevronDown className="ag-chevron h-4 w-4 transition-transform duration-200" />
            </summary>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200/70 pt-3 text-slate-700 dark:border-slate-800 dark:text-slate-300">
              <AcronymTip code="CPFH" />
              <AcronymTip code="COSO" />
              <AcronymTip code="BOM" />
              <AcronymTip code="3NF" />
              <AcronymTip code="RBAC" />
              <AcronymTip code="5S" />
              <AcronymTip code="QFD" />
              <AcronymTip code="DCF" />
              <AcronymTip code="NPV" />
              <AcronymTip code="IRR" />
              <AcronymTip code="WACC" />
              <AcronymTip code="NACA" />
            </div>
          </details>
        )}

        <div role="tabpanel" aria-labelledby={`tab-btn-${activeTab}`}>
          {activeTab === 'tab1' && (
            <Tab1BudgetCoso
              demoMode={demoMode}
              purchaseOrders={state.purchaseOrders}
              auditLogs={state.auditLogs}
              onAddPurchaseOrder={handleAddPo}
              onUpdatePurchaseOrder={handleUpdatePo}
              varianceSuite={state.varianceSuite}
              onRunVarianceSuite={(res) => setState((prev) => ({ ...prev, varianceSuite: res }))}
            />
          )}
          {activeTab === 'tab2' && (
            <Tab2CpfhDcfContract
              demoMode={demoMode}
              theme={theme}
              lastContractResult={state.lastContractResult}
              onContractIngested={(res) => setState((prev) => ({ ...prev, lastContractResult: res }))}
            />
          )}
          {activeTab === 'tab3' && (
            <Tab3ConceptQfd
              demoMode={demoMode}
              theme={theme}
              monteCarlo={state.monteCarlo}
              onRunMonteCarlo={(res) => setState((prev) => ({ ...prev, monteCarlo: res }))}
            />
          )}
          {activeTab === 'tab4' && <Tab4Architecture3D theme={theme} />}
          {activeTab === 'tab5' && <Tab5CommentTracker onJumpToTab={(t) => setActiveTab(t)} />}
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="mt-10 border-t border-slate-200/80 py-5 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-500">
        <div className="mx-auto max-w-7xl px-4">
          KFUPM Senior Design II — Team M120 (AeroGrid) • Accounting &amp; Finance Governance Engine • Zero Paid APIs • Simulated / Lab Benchmark Data Only.
        </div>
      </footer>
    </div>
  );
}
