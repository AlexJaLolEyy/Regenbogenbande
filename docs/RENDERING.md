# Rendering model (feature/design-polish)

| Route area | Default | Notes |
| --- | --- | --- |
| `/` (home) | Server page + client islands | Stats/latest from server |
| `/videos`, `/pictures`, `/quotes` lists | Server or client hybrids | Filters/pagination client |
| `/*/[id]` detail | Server `page.tsx` | View count + metadata on server (Phase 2+) |
| `/*/[id]/edit`, `/*/upload` | Server auth guard + client forms | |
| `/login` | Client page | |
| `/profile` | Client today → server shell planned | |
| `/analytics` | Server + client charts | |
| `/admin/*` | Server layout guard + client tables | `admin/layout.tsx` |

`AppShell` stays client (`usePathname`). `cacheComponents` and full `typedRoutes` remain off until pathname/cache boundaries are split (see `next.config.ts` and `docs/UPGRADES.md`).