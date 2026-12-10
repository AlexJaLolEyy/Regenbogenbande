# Performance baseline (pre design-polish)

Captured on branch `feature/design-polish` from `feature/design-elevation` **before** UI and dependency changes beyond branch setup.

## Environment

- **Date:** 2026-12-10
- **Next.js:** 16.3.1
- **React:** 19.2.7
- **Package manager:** bun
- **Build:** `bun run build` (Turbopack production build, success)

## Build routes (26 app routes)

| Route | Rendering |
| --- | --- |
| `/` | dynamic |
| `/videos`, `/pictures`, `/quotes` | dynamic |
| `/videos/[id]`, `/pictures/[id]`, `/quotes/[id]` | dynamic |
| Upload / edit routes | dynamic |
| `/analytics` | dynamic |
| `/admin/*` | static (client-heavy) |
| `/login`, `/profile`, `/impressum` | static |

Compile time ~7.7s; TypeScript check ~6.7s; static generation 26 pages ~1.5s.

## Bundle / Lighthouse

Phase 3 added [`bundle.md`](bundle.md), [`lighthouse.md`](lighthouse.md), [`network.md`](network.md), and [`renders.md`](renders.md). Re-run `bun run analyze:output`, `bun run audit:pages`, and `bun run perf:network` after meaningful perf changes.

## Notes

- Guest-facing pages to audit: `/`, `/videos`, `/pictures`, `/quotes`, plus one public detail page per content type.
- Lighthouse and request tables will be appended when `docs/perf/lighthouse.md` and `docs/perf/network.md` exist (Phase 3).