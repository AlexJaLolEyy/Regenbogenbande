# Local dev seed and review scripts

One command gets the app running with realistic data; a second takes the same screenshots and axe results every time.

## Setup

```bash
createdb rbb                      # Postgres 16; any local database works
cp .env.example .env.development  # then fill in the values below
cp .env.development .env.local    # Next.js and bun read .env.local
bunx prisma migrate deploy
```

Required keys (dummy values are fine except the database):

```
DATABASE_URL=postgresql://user:pass@localhost:5432/rbb   # host must be localhost/127.0.0.1, the seed refuses anything else
DIRECT_URL=postgresql://user:pass@localhost:5432/rbb
BETTER_AUTH_SECRET=local-dev-secret-0123456789abcdef0123456789
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
DISCORD_CLIENT_ID=x
DISCORD_CLIENT_SECRET=x
R2_PUBLIC_URL=https://x.r2.dev
R2_ACCOUNT_ID=x
R2_ACCESS_KEY_ID=x
R2_SECRET_ACCESS_KEY=x
R2_BUCKET_NAME=x
```

## Seed

```bash
bun run dev:seed
```

Truncates every app table, then creates 6 users, 6 categories, 42 videos, 60 pictures and 18 quotes with a fixed random seed,
and generates media into `public/dev-media/` (git-ignored). Video clips need `ffmpeg` on PATH; without it the records
point at a missing clip. It also creates an owner session and writes the signed cookie to `.dev-session` (git-ignored).

## Screenshots and axe

```bash
bun run dev                       # in another terminal
CHROMIUM_PATH=/opt/pw-browsers/chromium \   # only if the browser is pre-installed
bun run dev:screens --out /tmp/shots [--routes /videos,/pictures] [--widths 390,1440] [--roles guest,owner] [--themes light,dark]
```

Matrix: roles guest and owner, themes light and dark, widths 390, 834, 1440. Output is `<role>-<theme>-<width>-<route>.png`,
plus axe JSON and `axe-summary.md` for 1440 px, plus owner-only interaction states (`...-state-*.png`) at 1440.
Flags: `--no-axe`, `--no-extras`, `--base <url>`.
