/**
 * Screenshot + axe matrix for design review.
 *
 *   bun run dev:screens --out /mnt/project-files/screenshots/design-pass/baseline \
 *     [--base http://localhost:3000] [--routes /videos,/pictures] [--widths 390,1440] \
 *     [--roles guest,owner] [--themes light,dark] [--no-extras] [--only-extras] [--no-axe]
 *   bun run dev:screens --lab --out /mnt/project-files/design/lab     (design lab capture: PNG per section and theme, WEBM per motion section)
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
  // Scroll the window once so lazy images below the fold are loaded before a full-page capture.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 60))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForLoadState("networkidle").catch(() => {})
  await page.waitForTimeout(500)
}

const LAB_SLUGS = ["palette", "radius", "video-tile", "tile-hover", "list-entrance", "route-change", "overlays", "lightbox", "navigation", "skeleton", "picture-grid", "accents", "home-glow"]
const nn = (n: number) => String(n).padStart(2, "0")

/** Lab capture: a PNG of every section in both themes, plus a recording of each motion section being driven. */
async function labCapture() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const errors: string[] = []
  const hideBadge = () => {
    document.addEventListener("DOMContentLoaded", () => {
      const st = document.createElement("style")
      st.textContent = "nextjs-portal{display:none!important}"
      document.head.appendChild(st)
    })
  }
  for (const theme of themes) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
    await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme)
    await ctx.addInitScript(hideBadge)
    const page = await ctx.newPage()
    page.on("console", (m) => m.type() === "error" && errors.push(`[${theme}] ${m.text().split("\n")[0]}`))
    page.on("pageerror", (e) => errors.push(`[${theme}] ${e.message.split("\n")[0]}`))
    await page.goto(BASE + "/lab", { waitUntil: "domcontentloaded", timeout: 120_000 })
    await settle(page)
    for (let n = 1; n <= LAB_SLUGS.length; n++) {
      const sec = page.locator(`[data-lab-section="${nn(n)}"]`)
      // The lab lives inside the scrolling app frame: grow the viewport to the section so it is captured whole.
      const box = await sec.boundingBox()
      await page.setViewportSize({ width: 1440, height: Math.min(Math.ceil((box?.height ?? 800) + 140), 5000) })
      await sec.scrollIntoViewIfNeeded()
      await page.waitForTimeout(500)
      await sec.screenshot({ path: path.join(OUT!, `${nn(n)}-${LAB_SLUGS[n - 1]}-${theme}.png`) })
      await page.setViewportSize({ width: 1440, height: 900 })
    }
    await ctx.close()
  }

  const motionSections: Record<number, (page: Page, sec: ReturnType<Page["locator"]>) => Promise<void>> = {
    4: async (page, sec) => {
      for (const tile of await sec.locator("a.group").all()) {
        await tile.hover()
        await page.waitForTimeout(1100)
      }
    },
    5: async (page, sec) => {
      for (let i = 0; i < 2; i++) {
        await sec.locator("[data-lab-replay]").first().click()
        await page.waitForTimeout(1800)
      }
    },
    6: async (page, sec) => {
      const tabs = sec.locator('[role="tab"]')
      const count = await tabs.count()
      for (let i = 0; i < count; i += 2) {
        await tabs.nth(i + 1).click()
        await page.waitForTimeout(600)
        await tabs.nth(i).click()
        await page.waitForTimeout(600)
      }
    },
    7: async (page, sec) => {
      const triggers = sec.locator("[data-lab-replay]")
      const count = await triggers.count()
      for (let i = 0; i < count; i++) {
        await triggers.nth(i).click()
        await page.waitForTimeout(700)
        await page.keyboard.press("Escape")
        await page.waitForTimeout(500)
      }
    },
    8: async (page, sec) => {
      for (const group of await sec.locator("figure[data-lab-option]").all()) {
        await group.locator("[data-lab-replay]").first().click()
        await page.waitForTimeout(900)
        await page.keyboard.press("Escape")
        await page.waitForTimeout(600)
      }
    },
    9: async (page, sec) => {
      for (const group of await sec.locator("figure[data-lab-option]").all()) {
        const items = group.locator("[data-lab-replay]")
        for (const i of [2, 3, 0, 1]) {
          await items.nth(i).click()
          await page.waitForTimeout(350)
        }
      }
    },
    10: async (page) => {
      await page.waitForTimeout(3500)
    },
    13: async (page, sec) => {
      await sec.locator('input[type="checkbox"]').first().check()
      await page.waitForTimeout(4000)
    },
  }
  for (const [nStr, drive] of Object.entries(motionSections)) {
    const n = Number(nStr)
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, recordVideo: { dir: path.join(OUT!, ".tmp"), size: { width: 1440, height: 900 } } })
    await ctx.addInitScript(() => localStorage.setItem("theme", "light"))
    await ctx.addInitScript(hideBadge)
    const page = await ctx.newPage()
    page.on("pageerror", (e) => errors.push(`[video ${nn(n)}] ${e.message.split("\n")[0]}`))
    try {
      await page.goto(BASE + "/lab", { waitUntil: "domcontentloaded", timeout: 120_000 })
      await settle(page)
      const sec = page.locator(`[data-lab-section="${nn(n)}"]`)
      await sec.scrollIntoViewIfNeeded()
      await page.waitForTimeout(500)
      await drive(page, sec)
      await page.waitForTimeout(500)
    } catch (e) {
      errors.push(`[video ${nn(n)}] ${(e as Error).message.split("\n")[0]}`)
    }
    const video = page.video()
    await ctx.close()
    await video?.saveAs(path.join(OUT!, `${nn(n)}-${LAB_SLUGS[n - 1]}.webm`))
  }
  writeFileSync(path.join(OUT!, "lab-console.txt"), errors.length ? errors.join("\n") + "\n" : "no console or page errors\n")
  console.log(`Lab capture done. ${errors.length} console/page errors. Output: ${OUT}`)
  await browser.close()
}

async function main() {
  if (flag("lab")) return labCapture().then(() => prisma.$disconnect())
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
    const routes = (role === "owner" ? [...publicRoutes, ...ownerOnly] : publicRoutes).filter((r) => !flag("only-extras") && (!filter || filter.includes(r)))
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
        if (width === 1440 && role === "owner" && !flag("no-extras") && (!filter || flag("only-extras"))) await extras(page, theme, failures)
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
    const first = await page.locator('a[href^="/videos/c"]').first().getAttribute("href")
    await page.goto(BASE + first, { waitUntil: "domcontentloaded" })
    await settle(page)
    await page.getByRole("button", { name: /rate/i }).first().click()
  })
  await step("picture-detail", async () => {
    await page.goto(BASE + "/pictures", { waitUntil: "domcontentloaded" })
    await settle(page)
    await page.locator('a[href^="/pictures/c"]').first().click()
    await settle(page)
    // Open the full-size view if the detail page offers one (replaced by the grid lightbox in DP-10/DP-12).
    const full = page.getByRole("button", { name: /full|enlarge|zoom|expand/i }).first()
    if (await full.count()) await full.click().catch(() => {})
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
    await page.goto(BASE + "/videos?page=2", { waitUntil: "commit" })
    await page.waitForTimeout(1000)
    await page.unroute("**/videos**")
  })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
