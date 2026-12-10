# Bundle analysis

**Branch:** `feature/design-polish` · **Next.js:** 16.5.1 (Turbopack) · **Captured:** 2026-12-10

## Commands

| Script | Purpose |
| --- | --- |
| `bun run analyze` | Interactive Turbopack analyzer UI (`next analyze`) |
| `bun run analyze:output` | Write graphs to `.next/diagnostics/analyze` (`next analyze -o`) |
| `bun run analyze:webpack` | Webpack build + `@next/bundle-analyzer` when `ANALYZE=true` |

Raw route totals come from `.next/diagnostics/analyze/data/route-summaries.json` after `analyze:output`.

## Guest route client JS (gzip-ish `compressed_size`)

| Route | Client transferred (approx.) | Notes |
| --- | ---: | --- |
| `/` | ~984 KB | Shared shell + home islands |
| `/videos`, `/pictures`, `/quotes` | ~991–994 KB | List hybrids |
| `/videos/[id]` | ~1.13 MB | Largest detail (player stack) |
| `/pictures/[id]`, `/quotes/[id]` | ~998 KB | Detail without editor |
| `/login` | ~971 KB | No AppShell chrome |
| `/analytics` | ~1.04 MB | Chart chunks load lazily via `charts-lazy.tsx` |
| `/videos/upload` | ~1.07 MB | `VideoEditor` + `mp4box` via `next/dynamic` |
| `/pictures/upload` | ~1.04 MB | `react-advanced-cropper` via `next/dynamic` |

## Dependency targets (plan)

| Chunk / package | Expected isolation | Status |
| --- | --- | --- |
| **three.js / R3F** | Home hero only (Phase 6) | Not in bundle yet |
| **chart.js** | `/analytics` only | `dynamic()` in `charts-lazy.tsx` |
| **react-advanced-cropper** | picture upload / edit crop step | `dynamic()` in `picture-upload.tsx` |
| **video editor + mp4box** | video upload edit modal | `dynamic()` in `video-upload.tsx` |

## Follow-ups

- Open `bun run analyze` and drill into `/videos/[id]` vs `/login` for shared vs route-specific modules.
- Re-snapshot after Phase 6 home hero (three.js) lands — confirm it does not leak into list routes.
- Server routes `/api/compress` and `/api/upload-picture` dominate **server** bundle size; keep them API-only (not imported from client).