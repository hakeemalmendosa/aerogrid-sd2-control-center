# AeroGrid Senior Design II — ACFN Control Center & Visual Showcase

**KFUPM Senior Design II — Team M120 (AeroGrid)**
**Scope:** Lab-Validated Hybrid Prototype (`Wind-Tunnel Camera Pod [AE]` + `5S Battery Swap Station [ISE]` + `3NF Cloud Dashboard [ISOM]` + `COSO/CPFH Financial Engine [ACFN]`).

> **Strict Academic Scope Guardrail:** Explicitly excludes outdoor public street flights, live municipal deployment, municipal policy claims, and Computer Vision (CV) vehicle detection. All telemetry and operational benchmark datasets are tagged `Simulated / Lab Benchmark Data`.

---

## Live Links
- **Live Web App (Cloudflare Pages):** `https://aerogrid-sd2.pages.dev`
- **GitHub Repository:** `https://github.com/hakeemalmendosa/aerogrid-sd2-control-center`

## Key Capabilities (5 Executive Tabs)
1. **Tab 1 — Budget, Itemized BOM & Live COSO Gate (`C1`, `S1`, `S2`):**
   - Itemized Concept 2 Bill of Materials (`SAR 4,650`) + explicitly justified `SAR 1,350 (22.5%)` Contingency Buffer = `SAR 6,000` Cap with 1-click CSV export.
   - Interactive COSO Dual-Approval Gate enforcing 100% hard block on Purchase Orders `> SAR 1,000` (and cumulative spend `> SAR 6,000`) until 2 distinct roles approve sequentially, backed by an immutable CSV-exportable Audit Trail.
   - 1-click **50-Entry `±5%` Variance Verification Suite** with live Detection Accuracy (`100.0%`), Confusion Matrix, and Split-PO detection.
2. **Tab 2 — Operating CPFH, 3-Year DCF Sensitivity & ISOM Contract (`IS1`, `IS3`, `S4`, `S5`):**
   - Live sliders for `ISE Labor (18) + AE Battery Wear (12) + Maint. Reserve (8) + ISOM Cloud (5) = SAR 43/hr ≤ 45/hr`.
   - 3-Year Pro-Forma DCF (`CapEx SAR 32,000`, `Tariff SAR 125/hr`, `WACC 10%`) reconciling **Base NPV `+SAR 32,432`**, **Base IRR `61.9%`**, **Contribution Margin `65.6%`**, and `±20%` Tornado Sensitivity.
   - **JSON/CSV Integration Contract** (`IS3 < 5.0 s`) ingesting simulated ISOM/AE/ISE telemetry directly into the Cost Ledger with live latency (`ms`) measurement.
3. **Tab 3 — Concept Selection Sensitivity & Readable QFD (`Q3` & Slide 6 Fix):**
   - All 8 criteria (`IS = 45%`), explicit justification tooltips on every 1–5 rating, interactive weight sliders, and **1,000-Trial Monte Carlo Weight Perturbation** proving Concept 2 (`4.52 / 5.00`) wins `100.0%` of trials vs Concept 3 (`3.68`) and Concept 1 (`2.64`).
   - Sortable **Readable QFD Pareto Explorer** (`21 → 15 specs = 95.4%` importance).
4. **Tab 4 — Publication-Grade Labeled SVG & Interactive 3D Lab Showcase:**
   - Labeled `Summary Figure` SVG with 1-click **Download SVG** and **Download High-Res PNG (2×)**.
   - Procedural Three.js 3D viewer toggling between the **Concept 2 NACA-Duct Camera Pod (`≤ 1.80 kg`)** and **5S Battery Swap Station (`1.8 m² ≤ 2.0 m²`)** with clickable component pins.
5. **Tab 5 — Faculty CDR Comment Closure Tracker:**
   - Maps all 15 critiques across Taha Nasir (ACFN), Dr. Suhail Hyder (AE), Dr. Omran Alomran (ISE), and Dr. Saleh Alwahaishi (ISOM) with direct proof jumps.

## Local Development & Verification

```bash
npm install
npm test              # Runs Vitest unit, financial, COSO, Monte Carlo & redaction suite
npm run build         # Strict TypeScript check + production Vite bundle
npm run export:artifacts  # Exports SVG, BOM CSV, 50-entry variance CSV & Monte Carlo JSON
npm run archive:drive     # Secret-redacted single-pass sync to AeroGrid_SD2_Control_Hub
```
