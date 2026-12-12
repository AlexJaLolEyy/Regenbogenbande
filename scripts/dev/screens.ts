/**
 * Screenshot + axe matrix for design review.
 *
 *   bun run dev:screens --out /mnt/project-files/screenshots/design-pass/baseline \
 *     [--base http://localhost:3000] [--routes /videos,/pictures] [--widths 390,1440] \
 *     [--roles guest,owner] [--themes light,dark] [--no-extras] [--no-axe]
 *
 * The owner session comes from SESSION_COOKIE (env) or the .dev-session file written by `dev:seed`.
 */
import { chromium, type BrowserContext, type Page } from "playwright"
import AxeBuilder from "@axe-core/playwright"
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs"
import path from "node:path"
import { prisma } from "@/src/lib/prisma"

function arg(name: string, fallback?: string) {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : fallback
}
const flag = (name: string) => process.argv.includes(`--${name}`)

const BASE = arg("base", "http://localhost:3000")!
const OUT = arg("out")
if (!OUT) {
  console.error("Usage: bun run dev:screens --out <dir> [--routes a,b] [--widths 390,1440] [--roles guest,owner] [--themes light,dark]")
  process.exit(1)
}
mkdirSync(OUT, { recursive: true })

const ALL_WIDTHS: Record<number, number> = { 390: 844, 834: 1112, 1440: 900 }
const widths = (arg("widths") ?? "390,834,1440").split(",").map(Number)
const themes = (arg("themes") ?? "light,dark").split(",") as ("light" | "dark")[]
const roles = (arg("roles") ?? "guest,owner").split(",") as ("guest" | "owner")[]

const slug = (r: string) => (r === "/" ? "home" : r.replace(/^\//, "").replace(/[/?=&]/g, "_"))

async function firstPublicIds() {
  const [v, p, q] = await Promise.all([
    prisma.video.findFirst({ where: { isPublic: true }, orderBy: { createdAt: "desc" }, select: { id: true } }),
    prisma.picture.findFirst({ where: { isPublic: true }, orderBy: { createdAt: "desc" }, select: { id: true } }),
    prisma.quote.findFirst({ where: { isPublic: true }, orderBy: { createdAt: "desc" }, select: { id: true } }),
  ])
  return { v: v?.id, p: p?.id, q: q?.id }
}

function sessionCookie() {
  const raw = process.env.SESSION_COOKIE ?? (existsSync(".dev-session") ? readFileSync(".dev-session", "utf8").trim() : "")
  const eq = raw.indexOf("=")
  return eq > 0 ? { name: raw.slice(0, eq), value: raw.slice(eq + 1) } : null
}

async function settle(page: Page) {
  await page.waitForLoadState("networkidle").catch(() => {})
  await page.waitForTimeout(500)
}

async function main() {
  const ids = await firstPublicIds()
  const publicRoutes = ["/", "/login", "/videos", "/pictures", "/quotes"]
  if (ids.v) publicRoutes.push(`/videos/${ids.v}`)
  if (ids.p) publicRoutes.push(`/pictures/${ids.p}`)
  if (ids.q) publicRoutes.push(`/quotes/${ids.q}`)
  const ownerOnly = ["/videos/upload", "/pictures/upload", "/quotes/upload", "/analytics", "/profile", "/admin/users", "/admin/content", "/admin/categories"]
  const filter = arg("routes")?.split(",")

  // CHROMIUM_PATH lets containers with a pre-installed browser skip `playwright install`.
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const summary: { route: string; theme: string; role: string; counts: Record<string, number> }[] = []
  const failures: string[] = []

  for (const role of roles) {
    const cookie = role === "owner" ? sessionCookie() : null
    if (role === "owner" && !cookie) {
      console.warn("No owner session found (run `bun run dev:seed`); skipping owner.")
      continue
    }
    const routes = (role === "owner" ? [...publicRoutes, ...ownerOnly] : publicRoutes).filter((r) => !filter || filter.includes(r))
    for (const theme of themes) {
      for (const width of widths) {
        const ctx: BrowserContext = await browser.newContext({ viewport: { width, height: ALL_WIDTHS[width] ?? 900 }, deviceScaleFactor: 1 })
        await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme)
        // Hide the Next.js dev badge so it never ends up in screenshots.
        await ctx.addInitScript(() => {
          document.addEventListener("DOMContentLoaded", () => {
            const s = document.createElement("style")
            s.textContent = "nextjs-portal{display:none!important}"
            document.head.appendChild(s)
          })
        })
        if (cookie) await ctx.addCookies([{ ...cookie, url: BASE }])
        const page = await ctx.newPage()
        for (const route of routes) {
          const name = `${role}-${theme}-${width}-${slug(route)}`
          try {
            await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 90_000 })
            await settle(page)
            await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true })
            if (width === 1440 && !flag("no-axe")) {
              const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()
              writeFileSync(path.join(OUT, `axe-${role}-${theme}-${slug(route)}.json`), JSON.stringify(res.violations, null, 2))
              const counts: Record<string, number> = {}
              for (const v of res.violations) counts[v.impact ?? "unknown"] = (counts[v.impact ?? "unknown"] ?? 0) + 1
              summary.push({ route, theme, role, counts })
            }
          } catch (e) {
            failures.push(`${name}: ${(e as Error).message.split("\n")[0]}`)
          }
        }
        if (width === 1440 && role === "owner" && !flag("no-extras") && !filter) await extras(page, theme, failures)
        await ctx.close()
      }
    }
  }

  if (!flag("no-axe") && summary.length) {
    const rows = summary.map((s) => `| ${s.role} | ${s.theme} | \`${s.route}\` | ${s.counts.critical ?? 0} | ${s.counts.serious ?? 0} | ${s.counts.moderate ?? 0} | ${s.counts.minor ?? 0} |`)
    writeFileSync(
      path.join(OUT, "axe-summary.md"),
      ["# axe summary (1440 px, WCAG 2.2 AA tags)", "", "| role | theme | route | critical | serious | moderate | minor |", "|---|---|---|---|---|---|---|", ...rows, ""].join("\n"),
    )
  }
  if (failures.length) writeFileSync(path.join(OUT, "failures.txt"), failures.join("\n") + "\n")
  console.log(`Done. ${failures.length} failures${failures.length ? " (see failures.txt)" : ""}. Output: ${OUT}`)
  await browser.close()
  await prisma.$disconnect()
}

/** Owner, 1440 wide: states that need an interaction first. Each is best effort and logged on failure. */
async function extras(page: Page, theme: string, failures: string[]) {
  const shot = (n: string) => page.screenshot({ path: path.join(OUT, `owner-${theme}-1440-state-${n}.png`) })
  const step = async (n: string, fn: () => Promise<void>) => {
    try {
      await fn()
      await page.waitForTimeout(400)
      await shot(n)
    } catch (e) {
      failures.push(`state-${n} (${theme}): ${(e as Error).message.split("\n")[0]}`)
    }
  }

  await step("user-menu", async () => {
    await page.goto(BASE + "/videos", { waitUntil: "domcontentloaded" })
    await settle(page)
    await page.getByRole("button", { name: /account|user menu|profile|Alex/i }).last().click()
  })
  await step("filter-select", async () => {
    await page.goto(BASE + "/videos", { waitUntil: "domcontentloaded" })
    await settle(page)
    await page.getByRole("button", { name: /categor|filter|sort/i }).first().click()
  })
  await step("rating-modal", async () => {
    const first = await page.locator('a[href^="/videos/"]').first().getAttribute("href")
    await page.goto(BASE + first, { waitUntil: "domcontentloaded" })
    await settle(page)
    await page.getByRole("button", { name: /rate/i }).first().click()
  })
  await step("lightbox", async () => {
    await page.goto(BASE + "/pictures", { waitUntil: "domcontentloaded" })
    await settle(page)
    await page.locator('a[href^="/pictures/"]').first().click()
    await settle(page)
  })
  await step("empty-list", async () => {
    await page.goto(BASE + "/videos?q=zzzz", { waitUntil: "domcontentloaded" })
    await settle(page)
  })
  await step("loading", async () => {
    await page.route("**/videos**", async (route) => {
      if (route.request().resourceType() === "document" || route.request().headers()["rsc"]) await new Promise((r) => setTimeout(r, 3000))
      await route.continue()
    })
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded" })
    await settle(page)
    await page.evaluate(() => (window.location.href = "/videos?page=2"))
    await page.waitForTimeout(1000)
    await page.unroute("**/videos**")
  })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
