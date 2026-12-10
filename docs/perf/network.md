# Network request report

**Script:** `bun run perf:network` · **Prereq:** `bun run perf:setup` once, then `bun run build && bun run start`

## Env

| Variable | Default | Meaning |
| --- | --- | --- |
| `PERF_BASE_URL` | `http://127.0.0.1:3000` | Target origin |
| `PERF_AUTH` | _(unset)_ | Set to `guest` to hit `/analytics` and `/profile` after **Continue as guest** on `/login` |
| `PERF_OUTPUT` | `docs/perf/network.md` | Report path (overwritten) |

## Guest routes captured

- `/`, `/videos`, `/pictures`, `/quotes`, `/login`

Posts with a `next-action` response header are flagged as **Server action** in the table.

## Regenerating

```bash
bun run build
bun run start
# new terminal
bun run perf:network
# optional authenticated guest session:
PERF_AUTH=guest bun run perf:network
```

> **Note:** Playwright needs a local Chromium install (`bun run perf:setup`). CI/sandbox environments may not launch the browser; run the script on your machine after `next start` is listening.

## Latest snapshot

_Regenerate with `bun run perf:network` — committed tables are optional; keep summaries in PR notes when comparing branches._