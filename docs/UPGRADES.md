# Dependency upgrades (design-polish)

## Applied

| Package | From | To | Notes |
| --- | --- | --- | --- |
| `next` | 16.3.1 | 16.5.1 | With `eslint-config-next@16.5.1` |
| `react` / `react-dom` | 19.2.7 | 19.3.1 | Removed `@types/*` overrides |
| `motion` | — | 15.0.2 | App imports `motion/react` |
| `@heroui/react` | 2.8.7 | 3.2.9 | v3 compound API; app imports `@/src/lib/heroui` compatibility shims |
| `@heroui/styles` | — | 3.2.9 | `@import "@heroui/styles"` in `globals.css` (replaces v2 Tailwind `hero.ts` plugin) |
| `typescript` | 5.9.3 | 6.0.2 | Workspace package for Next build + ESLint (typescript-eslint) |
| `@typescript/native` | — | 7.0.2 | `bun run typecheck` uses TS 7 native compiler |
| `lucide-react` | 1.24.x | 1.89.0 | |
| `chart.js` | 4.5.x | 4.6.x | |
| `vitest` | 5.1.0 | 5.1.2 | |
| `better-auth` | 1.6.23 | 1.7.30 | Requires explicit `zod@^4` (Better Auth 1.7 + Turbopack) |
| `zod` | (transitive) | 4.6.7 | Direct dep for Better Auth peer resolution |
| `tailwindcss` / `@tailwindcss/postcss` | 4.3.2 | 4.3.2 | Held at 4.3.2; 4.3.5 broke legacy `@plugin` paths (no longer needed after HeroUI v3 styles) |

## Pending (this branch)

| Item | Target | Reason deferred |
| --- | --- | --- |
| `tailwindcss` 4.3.5+ | latest 4.3 | Re-test after HeroUI v3; no `hero.ts` plugin anymore |
| HeroUI shim layer | retire gradually | See plan `p1-heroui-shim-debt`; `src/lib/heroui/` wraps v3 only |
| React Compiler | enabled in `next.config.ts` | Landed early (Phase 2); see commit history |
| Per-item `generateMetadata` on `/*/[id]` | deferred | Cache Components instant-nav validation rejects `"use cache"` + `params` on dynamic shells; detail layouts use static segment titles + `instant = false` until Next supports cached per-id metadata or `generateStaticParams` at scale |
| `components/` (root) | still excluded in `tsconfig.json` | Unused magicui folder; delete manually when convenient |

## Editor note (TypeScript 7)

In VS Code, use **“TypeScript: Select TypeScript Version” → Workspace** or disable the TS 7 language server if the Next.js plugin diagnostics misbehave; `bun run build` uses project `tsc` 7.0.2.