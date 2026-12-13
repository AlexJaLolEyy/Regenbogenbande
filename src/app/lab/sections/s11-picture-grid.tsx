"use client"

import { Option, Section, Thumb, picRatio, picThumb } from "./lab-kit"

const IDS = [0, 1, 2, 3, 4, 5, 7, 6, 8, 9, 10, 11]
const SCRIM = "pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 pt-8 opacity-0 transition-opacity duration-150 group-hover:opacity-100"

function Masonry({ caption }: { caption: boolean }) {
  return (
    <div className="columns-2 gap-3 lg:columns-3">
      {IDS.map((id) => (
        <a key={id} href="#" onClick={(e) => e.preventDefault()} className="group mb-3 block break-inside-avoid">
          <div className="relative overflow-hidden rounded-lg bg-default" style={{ aspectRatio: String(Math.min(Math.max(picRatio(id), 0.5), 2)) }}>
            <Thumb src={picThumb(id)} sizes="25vw" />
            {!caption && (
              <div className={SCRIM}>
                <p className="truncate text-title-sm text-white">Golden hour {id + 1}</p>
                <p className="text-caption text-white/80">★ 4.5</p>
              </div>
            )}
          </div>
          {caption && <p className="mt-1.5 truncate text-meta text-muted-foreground">Golden hour {id + 1}</p>}
        </a>
      ))}
    </div>
  )
}

function Justified() {
  const rows = [IDS.slice(0, 4), IDS.slice(4, 8), IDS.slice(8, 12)]
  return (
    <div className="space-y-2">
      {rows.map((row, r) => (
        <div key={r} className="flex gap-2">
          {row.map((id, k) => (
            // Only the first item sets the row height (row width / sum of ratios); the others stretch to it.
            <a key={id} href="#" onClick={(e) => e.preventDefault()} className="relative block overflow-hidden rounded-lg bg-default" style={{ flex: `${picRatio(id)} 1 0`, aspectRatio: k === 0 ? String(picRatio(id)) : undefined }}>
              <Thumb src={picThumb(id)} sizes="25vw" />
            </a>
          ))}
        </div>
      ))}
    </div>
  )
}

export function PictureGridSection() {
  return (
    <Section n={11} title="Picture grid" note="Same 12 pictures (portrait, landscape, square, panorama, one small file). Hover for the scrim in A.">
      <div className="grid gap-8 xl:grid-cols-3">
        <Option letter="A" label="Masonry, title on hover scrim" recommended tokens="no footer · ratio clamp 0.5–2.0"><Masonry caption={false} /></Option>
        <Option letter="B" label="Masonry, caption below" tokens="always-visible title under each picture"><Masonry caption /></Option>
        <Option letter="C" label="Justified rows" tokens="equal row heights, no gaps in a row, no cropping"><Justified /></Option>
      </div>
    </Section>
  )
}
