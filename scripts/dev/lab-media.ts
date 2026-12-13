/**
 * Generates the small tracked preview images used by /lab (public/lab). Run only when the set should change:
 *   bun run scripts/dev/lab-media.ts
 * The lab must work without `dev:seed`, so these ship with the repo (about 20 KB each).
 */
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import sharp from "sharp"

const OUT = path.join(process.cwd(), "public", "lab")
mkdirSync(OUT, { recursive: true })
let state = 7
const rnd = () => ((state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296)
const RATIOS = [3 / 4, 4 / 3, 1, 16 / 9, 9 / 16, 2]

async function make(name: string, w: number, h: number, hue: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 45% 55%)"/><stop offset="1" stop-color="hsl(${(hue + 55) % 360} 50% 30%)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="${w * (0.25 + rnd() * 0.5)}" cy="${h * (0.25 + rnd() * 0.45)}" r="${Math.min(w, h) * 0.22}" fill="hsl(${(hue + 55) % 360} 60% 75% / .5)"/></svg>`
  const noise = await sharp({ create: { width: w, height: h, channels: 3, noise: { type: "gaussian", mean: 128, sigma: 24 } } }).blur(1).png().toBuffer()
  const buf = await sharp(Buffer.from(svg)).composite([{ input: noise, blend: "soft-light" }]).jpeg({ quality: 70 }).toBuffer()
  writeFileSync(path.join(OUT, name), buf)
}

async function main() {
  for (let i = 0; i < 8; i++) await make(`v${i}.jpg`, 640, 360, (i * 43 + 15) % 360)
  for (let i = 0; i < 12; i++) {
    const r = i === 7 ? 4 / 3 : RATIOS[i % 6]
    const w = r >= 1 ? 640 : Math.round(640 * r)
    await make(`p${i}.jpg`, w, Math.round(w / r), (i * 47) % 360)
  }
}
main()
