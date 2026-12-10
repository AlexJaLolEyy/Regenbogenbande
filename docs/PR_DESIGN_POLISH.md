# Pull request: Design polish and modernization

Branch: `feature/design-polish` → `feature/design-elevation` (or `main` when elevation merges)

## Summary

- Stack upgrade: Next **16.5.1**, React **19.3.1**, HeroUI **3.2.9**, **motion** 15, TypeScript **7** for `bun run typecheck` alongside TS **6** for build/ESLint (see [UPGRADES.md](./UPGRADES.md)).
- Next alignment: React Compiler, typed routes, Cache Components, error/loading/not-found, metadata/sitemap/robots/manifest, admin layout guard, server-side recommendations and view counts, impressum removed.
- UI/UX pass: inset glass shell, PageHeader, lists (justified pictures, quote cards), YouTube-style video detail, fixed-height uploads, profile avatar crop, admin skeletons, home memory-field hero.
- **Phase 11 branding deferred** (name/icon/`brand.ts`) — product decision.
- **Phase 12:** audit fixes, [perf results](./perf/results.md), focus/motion polish.

## Version table

| Package | Before | After |
| --- | --- | --- |
| next | 16.3.1 | 16.5.1 |
| react / react-dom | 19.2.7 | 19.3.1 |
| @heroui/react | 2.8.7 | 3.2.9 |
| framer-motion | 12.x | removed → `motion` 15 |
| typescript (build) | 5.9.3 | 6.0.2 workspace |
| typecheck | — | `@typescript/native` 7.0.2 |

Full adopt/defer list: [UPGRADES.md](./UPGRADES.md).

## Editor note (TypeScript 7)

In VS Code, prefer workspace TypeScript or **“Disable TypeScript 7 Language Server”** if the Next.js plugin diagnostics misbehave. `bun run build` and CI use the project compiler; `bun run typecheck` uses TS 7 native.

## Legal / content

- **Impressum** route and footer link removed — private, non-commercial friends site; **not legal advice**.
- Public guest copy on home stats: public-only counts until sign-in.

## Accessibility / motion

- UI transitions capped at **200ms** (plan); ambient hero/marquee exempt.
- **Reduced motion:** marquee and 3D hero respect `prefers-reduced-motion`; on Windows, **Settings → Accessibility → Visual effects → Animation effects** can disable motion system-wide — expected.
- Phase 12: keyboard focus rings on filter search and upload hero title; `transition-all` replaced on glass utilities.

## Performance

Before/after route client sizes and tooling notes: [docs/perf/results.md](./perf/results.md). Home client bundle grew (~+200 KB) from optional WebGL hero; list and detail routes slightly smaller than baseline.

## Screenshots (add before merge)

- [ ] Home — light / dark
- [ ] Videos list + detail — light / dark
- [ ] Picture justified grid — mobile width
- [ ] Upload (video) — editor modal
- [ ] Statistics — Me tab
- [ ] Admin users skeleton → loaded

## Test plan

- [ ] `bun run lint` (warnings only where pre-existing)
- [ ] `bun run build`
- [ ] `bun run test`
- [ ] Guest: `/`, lists, public detail pages, login
- [ ] Member: upload video/picture/quote, edit, profile avatar crop, analytics Me/Group tabs
- [ ] Admin: categories, users, content; non-admin redirected from `/admin`
- [ ] Justified picture grid on ~360px width — no horizontal clip
- [ ] Optional: `bun run audit:pages` with `next start`

## Out of scope / follow-ups

- Brand name, app icon, OG image ([Phase 11](./.cursor/plans/design_polish_and_modernization_f4b88b39.plan.md))
- Retire `@/src/lib/heroui` shims incrementally
- Per-id `generateMetadata` blocked by Cache Components + dynamic params — see UPGRADES.md
- Re-run `scripts/backfill-picture-dims.ts` after `sharp().rotate()` change for existing EXIF-wrong rows