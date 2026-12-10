/**
 * Backfill Picture.width / Picture.height from stored imageUrl bytes.
 * Run: bun run scripts/backfill-picture-dims.ts
 */
import "dotenv/config";
import { prisma } from "@/src/lib/prisma";
import sharp from "sharp";

async function loadImageBuffer(url: string): Promise<Buffer | null> {
  try {
    if (url.startsWith("http://") || url.startsWith("https://")) {
      const res = await fetch(url);
      if (!res.ok) return null;
      return Buffer.from(await res.arrayBuffer());
    }
    return null;
  } catch {
    return null;
  }
}

async function main() {
  const rows = await prisma.picture.findMany({
    where: { OR: [{ width: null }, { height: null }] },
    select: { id: true, imageUrl: true },
  });

  let updated = 0;
  for (const row of rows) {
    const buf = await loadImageBuffer(row.imageUrl);
    if (!buf) {
      console.warn(`skip ${row.id}: could not load ${row.imageUrl}`);
      continue;
    }
    const meta = await sharp(buf).rotate().metadata();
    if (!meta.width || !meta.height) continue;
    await prisma.picture.update({
      where: { id: row.id },
      data: { width: meta.width, height: meta.height },
    });
    updated++;
    console.log(`updated ${row.id} → ${meta.width}×${meta.height}`);
  }
  console.log(`Done. Updated ${updated} of ${rows.length} rows.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());