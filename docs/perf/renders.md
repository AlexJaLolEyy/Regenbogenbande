# Re-render profiling

Tooling added in Phase 3; fixes land in later UI phases when hotspots are confirmed.

## react-scan (dev)

1. In `.env.local`: `NEXT_PUBLIC_REACT_SCAN=1`
2. `bun run dev` and open the overlay (toolbar highlights unnecessary renders).

## Scenarios to profile

| Area | What to do | Watch for |
| --- | --- | --- |
| List pages | Type in filter bar, change page | Whole grid re-rendering; debounce gaps |
| Sidebar | Collapse / expand | Layout subtree under `AppShell` |
| Upload forms | Toggle tabs, add pills, open editor/cropper | Form + `motion` boundary churn |

## React DevTools + Performance

- **Profiler:** record filter typing on `/videos` (10s), check render count on card rows.
- **Chrome Performance:** enable React Performance Tracks; compare navigation `/` → `/videos` with prefetch on vs hard reload.

## Recording results

After each session, add a dated bullet under **Findings** with route, component, and proposed phase (e.g. Phase 7 list cards).

### Findings

- _2026-12-10:_ Tooling wired (`ReactScanBoot`, `WebVitals`); no manual profile captured in CI yet.