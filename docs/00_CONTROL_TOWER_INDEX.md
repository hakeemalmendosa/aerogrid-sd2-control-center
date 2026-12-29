# AeroGrid Senior Design II — Control Tower Index (`Team M120`)

**Single Source of Truth Hub:** `AeroGrid_SD2_Control_Hub/` (under Google Drive folder `1nU3-Tq8YJFs4sp__nXebEHEmVrsBBJbd`)
**Scope Classification:** Lab-Validated Hybrid Prototype (`Wind-Tunnel Camera Pod [AE]` + `5S Swap Station [ISE]` + `3NF Cloud Dashboard [ISOM]` + `COSO/CPFH Financial Engine [ACFN]`) — Strictly excludes outdoor public flights, municipal claims, and Computer Vision (CV).

---

## Chronological Session Ledger

| Timestamp (UTC) | Phase / Task | Status | Founding Decisions / Changes | Runtime / Perf | Commit / Link |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-12-29 13:28 | Phase 1–4 Initial Foundation, Web App Build, QA, Deploy & Drive Hub Consolidation | **COMPLETE** | Audited Drive (0 legacy files found; flagged legacy folder tag); locked verified baselines (BOM 4,650 + Buffer 1,350 = 6,000; COSO >1,000; CPFH 43/hr; NPV +32,432; IRR 61.9%; Q3 4.52; QFD 15/21=95.4%); built 5-tab React/TS/Tailwind/Recharts/Three.js app + Live Panel Demo Mode; passed 11/11 Vitest + browser QA + 100% 50-entry variance + 100% 1,000-trial Monte Carlo; deployed Cloudflare Pages & synced secret-redacted Drive Hub. | Build `10.01s`, Gzip `356 kB`, Vitest `1.77s` (11/11), IS3 `0.4ms` | `5943863` / [Live App](https://aerogrid-sd2.pages.dev) / [GitHub](https://github.com/hakeemalmendosa/aerogrid-sd2-control-center) |
| 2026-12-29 16:20 | UI Dark Theme & UX Polish | **COMPLETE** | Set obsidian Dark Mode (`bg-slate-950` / `slate-900` cards, restrained KFUPM emerald accents) as initial default with FOUC-free `localStorage` Light/Dark toggle; decluttered header & tabs with collapsible glossary/audit/variance/contract disclosures; adapted Recharts, responsive Labeled Summary Figure SVG, and Three.js 3D viewer seamlessly to Dark & Light modes; zero financial/COSO/scope regressions. | Build `10.26s`, Gzip `359 kB`, Vitest `1.89s` (11/11), QA `0` errors | `20436c9` / [Live App](https://aerogrid-sd2.pages.dev) |
