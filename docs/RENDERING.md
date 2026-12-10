# Rendering model (feature/design-polish)

| Route area | Default | Notes |
| --- | --- | --- |
| `/` (home) | Partial prerender | `HomeContent` in `<Suspense>`; cached stats/clips via `"use cache"` |
| `/videos`, `/pictures`, `/quotes` lists | Partial prerender | List metadata on server; filters/pagination client |
| `/*/[id]` detail | Partial prerender | Session + data in `<Suspense>`; `after()` view counts; segment-level static title in detail `layout.tsx` |
| `/*/[id]/edit`, `/*/upload` | Server auth + client forms | `loading.tsx` on slow segments |
| `/login` | Static shell | Metadata in `login/layout.tsx` |
| `/profile` | Server guard + client UI | `profile-client.tsx` |
| `/analytics` | Partial prerender | Group analytics cached (`use cache`) |
| `/admin/*` | Server initial data + client tables | `loading.tsx`; users/categories/content split server `page` + client view |

`next.config.ts`: `cacheComponents`, `typedRoutes`, `partialPrefetching` enabled. `AppShell` pathname chrome is in `app-shell-chrome.tsx` wrapped by `<Suspense>` from server `app-shell.tsx`.

Detail routes export `instant = false` on `(detail)/layout.tsx` and render `DynamicMarker` so mixed static/dynamic shells are explicit. Per-item Open Graph titles from the DB are deferred — see `docs/UPGRADES.md`.