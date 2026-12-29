# AeroGrid Senior Design II — Architecture Decision Record (ADR-001)

**Status:** Accepted
**Date:** 2026-12-29
**System:** AeroGrid Senior Design II Command & ACFN Control Center (Team M120, KFUPM)

---

## 1. Context & Architectural Principles

Team M120 requires a zero-cost, live, interactive Senior Design II showcase and Accounting & Finance (ACFN) governance engine capable of demonstrating real-time Committee of Sponsoring Organizations (COSO) internal controls, ±5% variance auditing, Cost Per Flight Hour (CPFH) modeling, 3-Year Discounted Cash Flow (DCF) sensitivity, Quality Function Deployment (QFD) Pareto filtering, Monte Carlo concept stability, labeled system architecture, and a lightweight 3D lab prototype viewer during live KFUPM panel defenses.

### Core Constraints
1. **Zero Paid Infrastructure:** Static single-page application deployed on Cloudflare Pages from a GitHub repository. All state persists client-side via `localStorage` with deterministic JSON/CSV import and export.
2. **Departmental Interface Discipline:** ACFN does not duplicate Aerospace Engineering (AE) Computational Fluid Dynamics (CFD) solvers or Industrial & Systems Engineering (ISE) Arena/Mixed-Integer Linear Programming (MILP) optimizers. Instead, ACFN exposes a strict **JSON/CSV Integration Contract** for ingesting simulated/lab telemetry records (`IS3 < 5.0 s`).
3. **Strict Scope Boundaries:** Lab-Validated Hybrid Prototype only (Wind-Tunnel Camera Pod + 5S Battery Swap Station + 3NF Cloud Dashboard + COSO/CPFH Financial Engine). Zero outdoor flights, zero municipal claims, zero Computer Vision (CV) vehicle detection.
4. **No Acronym Soup:** Every domain acronym (`ACFN`, `AE`, `ISE`, `ISOM`, `COSO`, `CPFH`, `BOM`, `3NF`, `RBAC`, `5S`, `QFD`, `DCF`, `NPV`, `IRR`, `WACC`, `PO`, `NACA`, `SLA`, `PETG`, `LiPo`) is spelled out on first mention and paired with accessible UI tooltips.

---

## 2. Technology Stack Decisions

| Layer | Selection | Rationale |
| :--- | :--- | :--- |
| **Build & Bundler** | Vite 6 + TypeScript 5 | Fast local builds, strict compile-time typing for financial and governance invariants, zero server runtime cost. |
| **UI Framework** | React 19 + Tailwind CSS v4 | High-contrast KFUPM green/slate executive aesthetic, container-responsive tables, zero-clutter Live Panel Demo Mode. |
| **Data Visualization** | Recharts | Declarative responsive bar, Pareto composed, and tornado sensitivity charts with clean hover tooltips. |
| **3D Lab Showcase** | Three.js (procedural WebGL) | Lightweight zero-asset procedural geometry for the Concept 2 NACA-Duct Camera Pod (`≤ 1.80 kg`) and 5S Battery Swap Station (`1.8 m² ≤ 2.0 m²`) with orbit/reset camera controls and interactive component pins. |
| **Diagram Export** | Inline SVG + Canvas 2× Rasterizer | Publication-grade labeled `Summary Figure` with direct 1-click `.svg` and high-resolution 2× `.png` download. |
| **Testing & QA** | Vitest + Chrome DevTools verification | Deterministic unit & integration testing of all financial formulas, COSO gates, 50-entry variance suite, Monte Carlo perturbation, and JSON/CSV contract latency. |
| **Hosting & Archiving** | GitHub + Cloudflare Pages + Google Drive Control Hub | Zero-cost global edge hosting paired with scripted, secret-redacted Drive archiving (`scripts/archive-to-drive.mjs`). |

---

## 3. Integration Contract Schema (`IS3 < 5.0 s`)

ISOM, AE, and ISE push or export telemetry batches matching the following contract:

```json
{
  "schemaVersion": "1.0.0",
  "dataClassification": "Simulated / Lab Benchmark Data",
  "sourceSubsystem": "ISOM-3NF-Cloud",
  "sentAtIso": "2026-12-29T13:00:00.000Z",
  "records": [
    {
      "recordId": "TEL-2026-001",
      "flightHours": 1.25,
      "swapDurationSec": 42,
      "batteryEnergyWh": 94.5,
      "podMassKg": 1.74,
      "enduranceGainPct": 22.0,
      "actualCostSar": 53.75
    }
  ]
}
```

Upon ingestion, the ACFN engine:
1. Validates schema integrity and `Simulated / Lab Benchmark Data` classification.
2. Computes expected variable cost (`flightHours × CPFH`), posts ledger entries, and runs the `±5%` variance check (`S1`).
3. Measures exact end-to-end processing latency in milliseconds and checks compliance against `IS3 < 5,000 ms`.
