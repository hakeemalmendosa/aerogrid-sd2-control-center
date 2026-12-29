# AeroGrid SD2 — Build, Bundle & Live Deployment Monitoring Metrics

**Captured At (UTC):** 2026-12-29 13:28
**Hosting Tier:** Cloudflare Pages (Zero-Cost Static Edge Hosting)
**Live Production URL:** https://aerogrid-sd2.pages.dev
**Canonical Deployment ID:** `ee9b011f-a167-41e6-ac3d-204a6c91e483`

---

## 1. Production Build & Bundle Breakdown (`tsc -b && vite build`)

- **Total Modules Transformed:** `2,057`
- **Production Build Duration:** `10.01 s`
- **TypeScript Strict Check Errors:** `0`

| Asset Chunk | Raw Size | Gzipped Size | Purpose |
| :--- | ---: | ---: | :--- |
| `dist/index.html` | `1.36 kB` | `0.78 kB` | Entry HTML with inline M120 SVG favicon (0 external CDN calls) |
| `dist/assets/index-*.css` | `34.29 kB` | `7.04 kB` | Tailwind CSS v4 + KFUPM green/slate accessible tokens |
| `dist/assets/index-*.js` | `383.04 kB` | `110.45 kB` | React 19 UI, ACFN engine, COSO gate, DCF, Monte Carlo, SVG |
| `dist/assets/recharts-*.js` | `442.81 kB` | `119.30 kB` | Lazy/chunked Recharts charts (CPFH, Tornado, Monte Carlo, Pareto) |
| `dist/assets/three-*.js` | `474.16 kB` | `118.49 kB` | Procedural Three.js WebGL 3D lab prototype viewer |
| **Total Transfer (Gzipped)** | **`1,335.66 kB`** | **`356.06 kB`** | All individual chunks strictly `< 500 kB` |

---

## 2. Automated Verification Performance

| Suite / Benchmark | Runtime | Result |
| :--- | ---: | :--- |
| **Vitest Full Suite (11 tests across 2 files)** | `1.77 s` (`83 ms` tests) | **11/11 PASS (100%)** |
| **50-Entry `±5%` Variance Detection (`S1`)** | `< 2 ms` | **100.0% accuracy** (`TP 24 / TN 26 / FP 0 / FN 0`) |
| **ISOM JSON Contract Sync (`IS3 < 5,000 ms`)** | `0.40 ms` (in-browser) | **PASS** (well under `5.0 s` target) |
| **1,000-Trial Monte Carlo Perturbation (`±20%`)** | `< 5 ms` | **100.0% Concept 2 Win Rate** (`1,000 / 1,000`) |

---

## 3. Live Deployment Health Check

- **Cloudflare Pages Pipeline:** `queued → initialize → clone_repo → build → deploy` (**ALL SUCCESS**)
- **Canonical Production Subdomain:** `aerogrid-sd2.pages.dev`
- **Live Edge Health Check (`curl`):** `HTTP 200 OK` | `134 ms` total response time | `1,364 B` HTML shell verified (`<title>AeroGrid SD2 Command & ACFN Control Center | KFUPM Team M120</title>`)
- **External Paid APIs / Databases Used:** `0` (`localStorage` + JSON/CSV import/export)
