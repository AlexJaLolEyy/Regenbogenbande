# Lighthouse / SEO crawl (unlighthouse)

**Tool:** [unlighthouse](https://unlighthouse.dev/) · **Script:** `bun run audit:pages`

## Run locally

```bash
bun run build
bun run start          # terminal 1 — http://127.0.0.1:3000
bun run audit:pages    # terminal 2 — crawls reachable guest pages
```

Guest-facing URLs to spot-check manually (align with `docs/perf/baseline.md`):

- `/`, `/videos`, `/pictures`, `/quotes`
- One public detail URL per type (when content exists)
- `/login` (static shell)

Unlighthouse writes HTML under `.unlighthouse/` (gitignored). Copy **scores only** into the table below when you run a crawl — do not commit the HTML report.

## Score summary

| URL | Performance | A11y | Best practices | SEO | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| `/` | — | — | — | — | Run `audit:pages` after production build |
| `/videos` | — | — | — | — | |
| `/pictures` | — | — | — | — | |
| `/quotes` | — | — | — | — | |

## SEO fixtures already on branch

- `robots.ts`, `sitemap.ts`, `manifest.ts`, root metadata (Phase 2)
- Per-id OG titles deferred — see `docs/UPGRADES.md`