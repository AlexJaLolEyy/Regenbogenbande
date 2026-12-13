/**
 * Local dev seed: realistic data plus generated media, so screenshots are repeatable.
 * Run: bun run dev:seed   (refuses to run unless DATABASE_URL points at localhost)
 * Prints a SESSION_COOKIE line for the owner (used by scripts/dev/screens.ts).
 */
import { createHmac, randomBytes } from "node:crypto"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs"
import path from "node:path"
import sharp from "sharp"
import { prisma } from "@/src/lib/prisma"

const url = process.env.DATABASE_URL ?? ""
let host = ""
try {
  host = new URL(url).hostname
} catch {
  /* handled below */
}
if (host !== "localhost" && host !== "127.0.0.1") {
  console.error(`Refusing to seed: DATABASE_URL host is "${host}", expected localhost or 127.0.0.1.`)
  process.exit(1)
}

// Deterministic randomness so every run produces the same library.
let seedState = 20261212
function rnd() {
  seedState = (seedState * 1664525 + 1013904223) % 4294967296
  return seedState / 4294967296
}
const pick = <T,>(a: T[]): T => a[Math.floor(rnd() * a.length)]
const int = (min: number, max: number) => Math.floor(rnd() * (max - min + 1)) + min
const sample = <T,>(a: T[], n: number): T[] => [...a].sort(() => rnd() - 0.5).slice(0, n)

const MEDIA_DIR = path.join(process.cwd(), "public", "dev-media")
const DAY = 86_400_000

const USERS = [
  { name: "Alex", role: "owner" as const },
  { name: "Mira", role: "admin" as const },
  { name: "Jonas", role: "member" as const },
  { name: "Lena", role: "member" as const },
  { name: "Tim", role: "member" as const },
  { name: "Sara", role: "member" as const },
]
const CATEGORIES = ["Gaming", "Urlaub", "Lustig", "Musik", "Treffen", "Sport"]
const VIDEO_TITLES = [
  "Last-second clutch", "Beach day, finally", "Karaoke gone wrong", "Sunday kickabout", "The long drive home",
  "Birthday surprise", "Campfire stories", "Mario Kart rematch", "Sunrise hike", "Dance floor chaos",
  "Fishing with no fish", "New Year countdown", "Road trip playlist", "Board game night", "Snow day",
  "Boat trip", "Grill master", "Concert front row", "Late night ramen", "Trampoline fail", "Summer festival",
]
const QUOTE_LINES = [
  "I swear it was right here a minute ago.", "We are not taking the highway again.", "That was not a plan, that was a hope.",
  "Who let me drive?", "Technically it still counts.", "Five more minutes and then we leave.",
  "I didn't say that, I said something similar.", "Okay but hear me out.", "It's not a bug, it's character.",
  "Who has the charger?", "Nobody told me there'd be stairs.", "That's the best worst idea we've had.",
]
const LONG_LINE =
  "So first we thought we could just walk it, then someone said the bus was faster, then the bus didn't come, and in the end we all stood there at midnight arguing about whose idea it was."

async function ensureMedia() {
  rmSync(MEDIA_DIR, { recursive: true, force: true })
  mkdirSync(MEDIA_DIR, { recursive: true })
  const ratios: [number, number][] = [[3, 4], [4, 3], [1, 1], [16, 9], [9, 16], [2, 1]]
  const pics: { file: string; thumb: string; w: number; h: number }[] = []
  for (let i = 0; i < 60; i++) {
    const small = i === 7
    const [rw, rh] = small ? [4, 3] : ratios[i % ratios.length]
    const w = small ? 400 : 1200
    const h = Math.round((w * rh) / rw)
    const hue = (i * 47) % 360
    const hue2 = (hue + 60) % 360
    const noise = await sharp({ create: { width: w, height: h, channels: 3, noise: { type: "gaussian", mean: 128, sigma: 28 } } })
      .blur(1.2)
      .png()
      .toBuffer()
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 45% 55%)"/><stop offset="1" stop-color="hsl(${hue2} 50% 30%)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="${w * (0.2 + rnd() * 0.6)}" cy="${h * (0.2 + rnd() * 0.5)}" r="${Math.min(w, h) * 0.22}" fill="hsl(${hue2} 60% 75% / .55)"/></svg>`
    const file = `p${i}.jpg`
    const thumb = `p${i}-t.jpg`
    const base = await sharp(Buffer.from(svg)).composite([{ input: noise, blend: "soft-light" }]).jpeg({ quality: 82 }).toBuffer()
    writeFileSync(path.join(MEDIA_DIR, file), base)
    writeFileSync(path.join(MEDIA_DIR, thumb), await sharp(base).resize({ width: 640, withoutEnlargement: true }).jpeg({ quality: 78 }).toBuffer())
    pics.push({ file, thumb, w, h })
  }
  // Video thumbnails (16:9) and clips
  const vthumbs: string[] = []
  for (let i = 0; i < 42; i++) {
    const hue = (i * 31 + 15) % 360
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="hsl(${hue} 40% 28%)"/><stop offset="1" stop-color="hsl(${(hue + 50) % 360} 50% 62%)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="${300 + rnd() * 700}" cy="${150 + rnd() * 300}" r="${90 + rnd() * 90}" fill="hsl(${hue} 70% 80% / .4)"/></svg>`
    const noise = await sharp({ create: { width: 1280, height: 720, channels: 3, noise: { type: "gaussian", mean: 128, sigma: 24 } } }).blur(1).png().toBuffer()
    const buf = await sharp(Buffer.from(svg)).composite([{ input: noise, blend: "soft-light" }]).jpeg({ quality: 80 }).toBuffer()
    const name = `v${i}-t.jpg`
    writeFileSync(path.join(MEDIA_DIR, name), await sharp(buf).resize({ width: 640 }).jpeg({ quality: 78 }).toBuffer())
    vthumbs.push(name)
  }
  const clips: string[] = []
  const hasFfmpeg = spawnSync("ffmpeg", ["-version"]).status === 0
  if (hasFfmpeg) {
    for (let i = 0; i < 6; i++) {
      const out = path.join(MEDIA_DIR, `clip${i}.mp4`)
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=size=1280x720:rate=30", "-t", "4", "-vf", `hue=h=${i * 60}`, "-pix_fmt", "yuv420p", "-c:v", "libx264", out])
      clips.push(`/dev-media/clip${i}.mp4`)
    }
  } else {
    console.warn("ffmpeg not found: video records get a placeholder videoUrl (no playable clips).")
    clips.push("/dev-media/clip0.mp4")
  }
  return { pics, vthumbs, clips }
}

async function main() {
  const { pics, vthumbs, clips } = await ensureMedia()

  // Truncate every app table (keeps the migrations table).
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`
  const list = tables.map((t) => `"${t.tablename}"`).join(", ")
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} RESTART IDENTITY CASCADE`)

  const users = []
  for (const u of USERS) {
    users.push(
      await prisma.user.create({
        data: { name: u.name, email: `${u.name.toLowerCase()}@dev.local`, role: u.role, status: "ACTIVE", emailVerified: true, discordId: `dev-${u.name.toLowerCase()}` },
      }),
    )
  }
  const owner = users[0]
  const cats = []
  for (const name of CATEGORIES) cats.push(await prisma.category.create({ data: { name } }))

  const now = Date.now()
  const today = new Date()
  /** createdAt spread over 3 years; the first 3 items of each kind land on today's day-month in earlier years. */
  const dateFor = (i: number) => {
    if (i < 3) {
      const d = new Date(today)
      d.setFullYear(today.getFullYear() - (i + 1))
      return d
    }
    return new Date(now - int(1, 3 * 365) * DAY - int(0, 80_000_000))
  }
  const ratingFor = () => (rnd() < 0.2 ? null : Math.round((2.5 + rnd() * 2.5) * 2) / 2)

  const videoIds: string[] = []
  for (let i = 0; i < 42; i++) {
    const createdAt = dateFor(i)
    const isPublic = rnd() < 0.6
    const parts = sample(users, int(0, 4))
    const avg = ratingFor()
    const v = await prisma.video.create({
      data: {
        title: i < VIDEO_TITLES.length ? VIDEO_TITLES[i] : `${pick(VIDEO_TITLES)} ${i}`,
        description: rnd() < 0.7 ? "Filmed on a phone, shaky in the best way. Everyone is in this one." : null,
        videoUrl: clips[i % clips.length],
        thumbnailUrl: `/dev-media/${vthumbs[i]}`,
        uploadedById: pick(users).id,
        categoryId: pick(cats).id,
        createdAt,
        uploadedAt: createdAt,
        views: int(0, 1800),
        ratingAvg: avg,
        ratingCount: avg ? int(1, 5) : 0,
        isPublic,
        publishedAt: isPublic ? createdAt : null,
        participants: { create: parts.map((p) => ({ userId: p.id })) },
      },
    })
    videoIds.push(v.id)
  }

  const pictureIds: string[] = []
  for (let i = 0; i < 60; i++) {
    const createdAt = dateFor(i)
    const isPublic = rnd() < 0.6
    const p = pics[i]
    const avg = ratingFor()
    const row = await prisma.picture.create({
      data: {
        title: `${pick(["Golden hour", "Group shot", "Blurry but great", "Table full of snacks", "Out of focus", "Look at that view", "Candid"])} ${i + 1}`,
        description: rnd() < 0.4 ? "One of the good ones." : null,
        imageUrl: `/dev-media/${p.file}`,
        thumbnailUrl: `/dev-media/${p.thumb}`,
        width: p.w,
        height: p.h,
        uploadedById: pick(users).id,
        categoryId: pick(cats).id,
        createdAt,
        uploadedAt: createdAt,
        views: int(0, 900),
        ratingAvg: avg,
        ratingCount: avg ? int(1, 5) : 0,
        isPublic,
        publishedAt: isPublic ? createdAt : null,
        participants: { create: sample(users, int(0, 4)).map((u) => ({ userId: u.id })) },
      },
    })
    pictureIds.push(row.id)
  }

  const quoteIds: string[] = []
  for (let i = 0; i < 18; i++) {
    const createdAt = dateFor(i + 3)
    const isPublic = rnd() < 0.6
    const speakers = sample(users, int(1, 3))
    const count = int(1, 6)
    const messages = Array.from({ length: count }, (_, k) => ({
      message: i === 0 && k === 0 ? LONG_LINE : pick(QUOTE_LINES),
      userId: pick(speakers).id,
      isContext: false,
    }))
    if (i === 1) messages.unshift({ message: "im Discord-Call", userId: speakers[0].id, isContext: true })
    const avg = ratingFor()
    const q = await prisma.quote.create({
      data: {
        uploadedById: pick(users).id,
        createdAt,
        uploadedAt: createdAt,
        views: int(0, 400),
        ratingAvg: avg,
        ratingCount: avg ? int(1, 5) : 0,
        isPublic,
        publishedAt: isPublic ? createdAt : null,
        participants: { create: speakers.map((u) => ({ userId: u.id })) },
        messages: { create: messages.map((m, k) => ({ ...m, createdAt: new Date(createdAt.getTime() + k * 1000) })) },
      },
    })
    quoteIds.push(q.id)
  }

  // Ratings by Alex on some items, so rating UI has state.
  for (const id of videoIds.slice(0, 10)) await prisma.rating.create({ data: { userId: owner.id, videoId: id, value: 3 + (rnd() < 0.5 ? 1 : 2) } })

  // 20 comments on 5 items.
  const commentTargets = [...videoIds.slice(0, 2), ...pictureIds.slice(0, 2), ...quoteIds.slice(0, 1)]
  const lines = ["Haha, I remember this!", "Best day of the year.", "Who filmed this?", "Can we do this again?", "That laugh at the end.", "Still funny."]
  let made = 0
  while (made < 20) {
    const t = commentTargets[made % commentTargets.length]
    const isVideo = videoIds.includes(t)
    const isPic = pictureIds.includes(t)
    await prisma.comment.create({
      data: { content: pick(lines), userId: pick(users).id, ...(isVideo ? { videoId: t } : isPic ? { pictureId: t } : { quoteId: t }) },
    })
    made++
  }

  // Alex has seen about half of everything, so the rest shows as "New".
  for (const id of videoIds.filter((_, i) => i % 2 === 0)) await prisma.userVideoView.create({ data: { userId: owner.id, videoId: id } })
  for (const id of pictureIds.filter((_, i) => i % 2 === 0)) await prisma.userPictureView.create({ data: { userId: owner.id, pictureId: id } })
  for (const id of quoteIds.filter((_, i) => i % 2 === 0)) await prisma.userQuoteView.create({ data: { userId: owner.id, quoteId: id } })

  // Owner session, cookie signed the way better-auth expects (HMAC-SHA256, base64, URL-encoded).
  const token = randomBytes(24).toString("base64url")
  await prisma.session.create({ data: { userId: owner.id, token, expiresAt: new Date(now + 30 * DAY) } })
  const secret = process.env.BETTER_AUTH_SECRET ?? ""
  const sig = createHmac("sha256", secret).update(token).digest("base64")
  const cookie = `better-auth.session_token=${encodeURIComponent(`${token}.${sig}`)}`
  const cookieFile = path.join(process.cwd(), ".dev-session")
  writeFileSync(cookieFile, cookie + "\n")
  if (!existsSync(path.join(MEDIA_DIR, "clip0.mp4"))) console.warn("No clips generated.")
  console.log(`Seeded ${videoIds.length} videos, ${pictureIds.length} pictures, ${quoteIds.length} quotes.`)
  console.log(`SESSION_COOKIE="${cookie}"`)
  console.log(`(also written to .dev-session, git-ignored)`)
  await prisma.$disconnect()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
