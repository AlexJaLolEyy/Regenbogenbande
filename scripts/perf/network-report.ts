/**
 * Records network activity per route for guest (and optional member) sessions.
 *
 * Usage:
 *   bun run build && bun run start   # in another terminal
 *   bun run perf:network
 *
 * Env:
 *   PERF_BASE_URL          default http://127.0.0.1:3000
 *   PERF_AUTH=guest        optional — use guest login before member routes (default when set)
 *   PERF_OUTPUT            default docs/perf/network.md
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Request, type Response } from "@playwright/test";

type Row = {
  method: string;
  url: string;
  status: number;
  resourceType: string;
  transferKb: number;
  durationMs: number;
  serverAction: boolean;
};

const BASE = process.env.PERF_BASE_URL ?? "http://127.0.0.1:3000";
const OUT = resolve(process.cwd(), process.env.PERF_OUTPUT ?? "docs/perf/network.md");

const GUEST_ROUTES = ["/", "/videos", "/pictures", "/quotes", "/login"] as const;
const MEMBER_ROUTES = ["/analytics", "/profile"] as const;

function shortUrl(full: string): string {
  try {
    const u = new URL(full);
    return u.pathname + (u.search ? u.search : "");
  } catch {
    return full;
  }
}

function sizeKb(headers: Record<string, string>): number {
  const raw = headers["content-length"];
  if (!raw) return 0;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n / 1024 : 0;
}

async function collectRoute(pagePath: string, label: string): Promise<{ rows: Row[]; label: string }> {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const rows: Row[] = [];
  const started = new Map<Request, number>();

  page.on("request", (req) => started.set(req, Date.now()));
  page.on("response", async (res) => {
    const req = res.request();
    const t0 = started.get(req) ?? Date.now();
    const headers = await res.allHeaders();
    rows.push({
      method: req.method(),
      url: shortUrl(res.url()),
      status: res.status(),
      resourceType: req.resourceType(),
      transferKb: Math.round(sizeKb(headers) * 10) / 10,
      durationMs: Math.max(0, Date.now() - t0),
      serverAction: req.method() === "POST" && Boolean(headers["next-action"] ?? req.headers()["next-action"]),
    });
  });

  await page.goto(new URL(pagePath, BASE).href, { waitUntil: "networkidle", timeout: 120_000 });
  await page.waitForTimeout(500);
  await browser.close();
  return { rows, label: `${label} — \`${pagePath}\`` };
}

function renderSection(title: string, rows: Row[]): string {
  const totalKb = Math.round(rows.reduce((s, r) => s + r.transferKb, 0) * 10) / 10;
  const slowest = [...rows].sort((a, b) => b.durationMs - a.durationMs)[0];
  const lines = [
    `### ${title}`,
    "",
    `| Method | URL | Status | Type | KB | ms | Server action |`,
    `| --- | --- | --- | --- | --- | --- | --- |`,
    ...rows
      .slice(0, 80)
      .map(
        (r) =>
          `| ${r.method} | ${r.url.replace(/\|/g, "\\|")} | ${r.status} | ${r.resourceType} | ${r.transferKb} | ${r.durationMs} | ${r.serverAction ? "yes" : ""} |`
      ),
    "",
    `- **Requests:** ${rows.length}`,
    `- **Transfer (approx.):** ${totalKb} KB`,
    slowest ? `- **Slowest:** \`${slowest.method} ${slowest.url}\` (${slowest.durationMs} ms)` : "",
    "",
  ];
  return lines.join("\n");
}

async function main() {
  const sections: string[] = [
    "# Network report",
    "",
    `Generated against **${BASE}** (${new Date().toISOString().slice(0, 10)}).`,
    "",
    "Guest routes: no login. Member routes: set `PERF_AUTH=guest` to click **Continue as guest** on `/login` first.",
    "",
  ];

  for (const path of GUEST_ROUTES) {
    const { rows, label } = await collectRoute(path, "Guest");
    sections.push(renderSection(label, rows));
  }

  if (process.env.PERF_AUTH === "guest") {
    sections.push("## Guest auth session", "");
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(new URL("/login", BASE).href, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /continue as guest/i }).click();
    await page.waitForTimeout(2000);

    for (const path of MEMBER_ROUTES) {
      const rows: Row[] = [];
      const started = new Map<Request, number>();
      page.on("request", (req) => started.set(req, Date.now()));
      page.on("response", async (res) => {
        const req = res.request();
        const t0 = started.get(req) ?? Date.now();
        const headers = await res.allHeaders();
        rows.push({
          method: req.method(),
          url: shortUrl(res.url()),
          status: res.status(),
          resourceType: req.resourceType(),
          transferKb: Math.round(sizeKb(headers) * 10) / 10,
          durationMs: Math.max(0, Date.now() - t0),
          serverAction: req.method() === "POST" && Boolean(headers["next-action"]),
        });
      });
      await page.goto(new URL(path, BASE).href, { waitUntil: "networkidle", timeout: 120_000 });
      await page.waitForTimeout(500);
      sections.push(renderSection(`Member — \`${path}\``, rows));
    }
    await browser.close();
  }

  writeFileSync(OUT, sections.join("\n"), "utf8");
  console.info(`Wrote ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});