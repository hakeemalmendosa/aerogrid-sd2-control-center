# AeroGrid SD2 — Automated Vitest & Browser QA Verification Log

**Verification Date:** 2026-12-29 (UTC)
**Scope Classification:** Lab-Validated Hybrid Prototype (`Simulated / Lab Benchmark Data`)

---

## 1. Vitest Unit & Integration Test Suite (`npm test`)

- **Test Files:** `2 passed (2)`
- **Total Tests:** **`11 passed (11)`** (`100%` pass rate)
- **Total Duration:** `1.77 s` (test execution `83 ms`)

| Test File | Test Case | Result | Verified Assertion |
| :--- | :--- | :--- | :--- |
| `src/engine/acfnEngine.test.ts` | Concept 2 Itemized BOM & Cap (`C1`) | PASS | BOM = `SAR 4,650`, Contingency = `SAR 1,350` (`22.5%`), Cap = `SAR 6,000`, Dual POs = `1,450` & `1,100` |
| `src/engine/acfnEngine.test.ts` | COSO Dual-Approval Gate (`S2`) | PASS | Hard blocks `> SAR 1,000`, rejects duplicate same-role sign-off (Segregation of Duties), releases on 2 distinct roles |
| `src/engine/acfnEngine.test.ts` | Cap Breach & Split-PO Escalation | PASS | Blocks cumulative `> SAR 6,000` (`BLOCKED_CAP_BREACH`) and escalates `SAR 980` split-PO probe |
| `src/engine/acfnEngine.test.ts` | 50-Entry `±5%` Variance Suite (`S1`) | PASS | **`100.0%` accuracy** (`≥ 95%`), TP `24`, TN `26`, FP `0`, FN `0`, Split-PO probes caught `4/4` |
| `src/engine/acfnEngine.test.ts` | Operating CPFH (`IS1`) | PASS | `18 + 12 + 8 + 5 = SAR 43/hr` (`≤ SAR 45/hr`, `SAR 2/hr` margin); flags breach at `47/hr` |
| `src/engine/acfnEngine.test.ts` | 3-Year Pro-Forma DCF (`S4/S5`) | PASS | Base NPV **`+SAR 32,432`**, Base IRR **`61.9%`**, CM **`65.6%`**, Payback **`1.24 yrs`**, Pessimistic `-20%` NPV `> 0` |
| `src/engine/acfnEngine.test.ts` | Q3 Concept Scoring & Monte Carlo | PASS | `IS = 45%`, Concept 2 **`4.52`** vs C3 `3.68` vs C1 `2.64`; **1,000-trial win rate = `100.0%`** at `±10%` & `±20%` |
| `src/engine/acfnEngine.test.ts` | Readable QFD Pareto (`21 → 15`) | PASS | `15 KEEP = 95.4%`, `6 DROP = 4.6%`, total `100.0%` |
| `src/engine/acfnEngine.test.ts` | JSON/CSV Telemetry Contract (`IS3`) | PASS | Ingests JSON & CSV in `< 5,000 ms`, enforces `Simulated / Lab Benchmark Data`, auto-flags `> ±5%` |
| `src/engine/acfnEngine.test.ts` | Clean Identifiers & Lab Scope | PASS | Zero `Project #123` occurrences across SVG, BOM, QFD, and closure matrix |
| `src/engine/secretRedaction.test.ts` | Secret Redaction Guard | PASS | Masks GitHub tokens, Google API keys, OAuth Bearer tokens, AWS keys, private keys, and `.env` secrets |

---

## 2. Headless Browser QA Smoke Verification (`http://127.0.0.1:4173`)

| Check Area | Status | Observed Evidence |
| :--- | :--- | :--- |
| **JS Runtime Exceptions** | **PASS (0)** | `0` uncaught JS exceptions across all 5 tabs and interactive triggers. |
| **Post-QA Resource Polish** | **PASS (0)** | Resolved initial `/favicon.ico` 404 via inline M120 SVG data URI and removed external Google Fonts network call so offline/restricted demos produce `0` resource errors. |
| **Header & Scope Guardrails** | **PASS** | `AeroGrid Senior Design II — ACFN Control Center`, lab-only scope notice, `0` occurrences of `Project #123`. |
| **Live Panel Demo Mode** | **PASS** | Toggled ON/OFF cleanly; surfaced 5 one-click panel triggers (`Blocked SAR 1,450 PO`, `50-Entry ±5% Suite`, `ISOM Sync`, `1,000-Trial Monte Carlo`, `SVG & 3D`). |
| **Tab 1 — BOM, COSO & Variance** | **PASS** | Verified `SAR 6,000 / 4,650 / 1,350`; `#btn-demo-blocked-pod` appended `PO-M120-004` (`BLOCKED PENDING DUAL`); `#btn-run-50-variance` confirmed `100.0%` accuracy (`TP 24 / TN 26 / FP 0 / FN 0`). |
| **Tab 2 — CPFH, DCF & Contract** | **PASS** | Verified `SAR 43/hr PASS`, `+SAR 32,432` NPV, `61.9%` IRR, `65.6%` CM; `#btn-simulate-isom` measured **`0.4 ms`** sync latency (`< 5,000 ms`). |
| **Tab 3 — Concept Q3 & QFD** | **PASS** | Verified `4.52 / 5.00`; `#btn-run-monte-carlo` confirmed **`100.0% (1000/1000)`** Concept 2 win rate (`4.46 – 4.58`); QFD Pareto rendered `15 KEEP (95.4%)` vs `6 DROP (4.6%)`. |
| **Tab 4 — SVG & 3D Lab** | **PASS** | Labeled `Summary Figure` SVG rendered (`1175 × 753` px) and triggered `Summary_Figure_Labeled.svg` download; Three.js WebGL `<canvas>` rendered (`776 × 400` px) for both NACA Pod and 5S Swap Station with 5 clickable pins. |
| **Tab 5 — CDR Closure Tracker** | **PASS** | Rendered all 15 critiques (`12 Closed in App`, `3 Action in SD II`) across all 4 evaluators; polished tab labels for crisp single-row layout at 1024px+. |
