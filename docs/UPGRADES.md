# Dependency upgrades (design-polish)

## Applied

| Package | From | To | Notes |
| --- | --- | --- | --- |
| `next` | 16.3.1 | 16.5.1 | With `eslint-config-next@16.5.1` |
| `react` / `react-dom` | 19.2.7 | 19.3.1 | Removed `@types/*` overrides |
| `motion` | — | 15.0.2 | App imports `motion/react`; `framer-motion` kept for HeroUI v2 peers |
| `typescript` | 5.9.3 | 6.0.2 | Workspace package for Next build + ESLint (typescript-eslint) |
| `@typescript/native` | — | 7.0.2 | `bun run typecheck` uses TS 7 native compiler |
| `lucide-react` | 1.24.x | 1.89.0 | |
| `chart.js` | 4.5.x | 4.6.x | |
| `vitest` | 5.1.0 | 5.1.2 | |
| `better-auth` | 1.6.23 | 1.7.30 | Requires explicit `zod@^4` (Better Auth 1.7 + Turbopack) |
| `zod` | (transitive) | 4.6.7 | Direct dep for Better Auth peer resolution |
| `tailwindcss` / `@tailwindcss/postcss` | 4.3.2 | 4.3.2 | Held at 4.3.2; 4.3.5 broke `@plugin` loading for HeroUI `hero.ts` |

## Pending (this branch)

| Item | Target | Reason deferred |
| --- | --- | --- |
| `@heroui/react` v3 | 3.2.9 | Requires compound-component migration (~32 files); stay on 2.8.7 until incremental migration commits |
| `tailwindcss` 4.3.5+ | latest 4.3 | Re-test HeroUI `@plugin './hero'` after HeroUI v3 CSS migration |
| React Compiler | enabled in `next.config.ts` | |
| `cacheComponents` | skipped for now | Build fails: `usePathname` in `AppShell` blocks prerender; needs Suspense split first |
| `typedRoutes` | skipped for now | ~15 dynamic `Link`/`redirect` sites need `Route` typing |

## Editor note (TypeScript 7)

In VS Code, use **“TypeScript: Select TypeScript Version” → Workspace** or disable the TS 7 language server if the Next.js plugin diagnostics misbehave; `bun run build` uses project `tsc` 7.0.2.