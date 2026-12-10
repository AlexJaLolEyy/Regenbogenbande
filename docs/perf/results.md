# Performance results (design-polish vs baseline)

**Branch:** `feature/design-polish` · **Compared to:** `docs/perf/baseline.md` + initial `bundle.md` snapshot (pre–Phase 6 hero) · **Captured:** 2026-12-11

## Build

| Metric | Baseline (elevation) | After polish |
| --- | --- | --- |
| Next.js | 16.3.1 | 16.5.1 |
| React | 19.2.7 | 19.3.1 |
| `bun run build` compile | ~7.7s | ~2.9s (Turbopack) |
| App routes | 26 | 33 (SEO files, loading/error shells; impressum removed) |
| Cache Components | off | on |

## Client JS per route (`next analyze -o`, `client.compressed_size`)

| Route | Baseline (KB) | After (KB) | Δ | Notes |
| --- | ---: | ---: | ---: | --- |
| `/` | ~984 | **1,191** | +207 | Memory-field hero (three/R3F) via `next/dynamic` |
| `/videos` | ~991 | **967** | −24 | List CSS hover / refetch dim |
| `/pictures` | ~994 | **971** | −23 | Justified grid client island |
| `/quotes` | ~994 | **968** | −26 | Card layout trim |
| `/videos/[id]` | ~1,130 | **1,103** | −27 | Recommendations on server + Suspense |
| `/pictures/[id]` | ~998 | **973** | −25 | |
| `/quotes/[id]` | ~998 | **970** | −28 | |
| `/login` | ~971 | **943** | −28 | |
| `/analytics` | ~1,040 | **1,015** | −25 | Lazy charts; single-tab server fetch (Phase 12) |
| `/videos/upload` | ~1,070 | **1,041** | −29 | Dynamic editor |
| `/pictures/upload` | ~1,040 | **1,018** | −22 | Dynamic cropper |

**Targets:** three/R3F stays on `/` only (grep shared chunks in `bun run analyze`). chart.js remains analytics-only via `charts-lazy.tsx`. Cropper and video editor remain `dynamic()`.

## Lighthouse (unlighthouse)

Scores are not re-crawled in CI for this doc. Run locally:

```bash
bun run build && bun run start
bun run audit:pages
```

Copy numeric scores into `docs/perf/lighthouse.md`. Baseline table was placeholders only.

## Network (`perf:network`)

Guest route tables live in `docs/perf/network.md`. Regenerate after `bun run perf:setup` and a running `next start`. Phase 12 did not overwrite network tables (Playwright requires local Chromium + server).

## Re-renders

See `docs/perf/renders.md`. Phase 12 fixes: list stagger wrapper no longer remounts when fetch settles (`list-stagger-item.tsx`, `animated-grid-item.tsx`).

## Phase 12 polish / correctness (perf-adjacent)

| Change | Effect |
| --- | --- |
| Justified grid row height = `min(300, avail/sumRatios)` | No horizontal clip on narrow viewports |
| Justified cards use `thumbnailUrl` | Smaller transfers on picture list |
| `sharp().rotate()` metadata on upload/backfill | Correct aspect for EXIF photos |
| Analytics renders one tab on server | Halves cold group query work on Me tab |
| `cacheTag("analytics")` on hero thumbnails | Hero updates when archive changes |