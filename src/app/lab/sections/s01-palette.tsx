"use client"

import { Button } from "@heroui/react"
import { Search, Star } from "lucide-react"
import { Option, Section, Thumb, VIDEO_TILES, videoThumb } from "./lab-kit"

function PaletteMock() {
  return (
    <div className="lab-pal rounded-xl p-3">
      <div className="overflow-hidden rounded-xl border border-border bg-background p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.18)]">
        {/* filter bar: flat row, fields on --default */}
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-9 flex-1 items-center gap-2 rounded-lg bg-default px-3 text-meta text-faint">
            <Search size={14} /> Search…
          </div>
          <div className="h-9 w-24 rounded-lg bg-default" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {VIDEO_TILES.slice(0, 3).map((t, i) => (
            <div key={t.title} className="rounded-lg bg-card p-1.5">
              <div className="relative aspect-video overflow-hidden rounded-md">
                <Thumb src={videoThumb(i)} />
              </div>
              <p className="mt-1.5 truncate px-1 text-meta font-medium">{t.title}</p>
              <p className="truncate px-1 pb-1 text-caption text-muted-foreground">{t.meta.split(" · ")[0]} · {t.rating || "no rating"}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-[1fr_1fr] gap-3">
          {/* modal */}
          <div className="rounded-xl border border-border bg-elevated p-4 shadow-[0_8px_32px_rgb(0_0_0/0.18)]">
            <p className="text-body font-semibold">Rate this clip</p>
            <div className="mt-2 flex gap-1 text-[#B88A1A]">
              {[0, 1, 2, 3].map((s) => (
                <Star key={s} size={16} fill="currentColor" />
              ))}
              <Star size={16} />
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="primary">Save</Button>
              <Button size="sm" variant="secondary">Cancel</Button>
            </div>
          </div>
          {/* menu + table row */}
          <div className="space-y-3">
            <div className="w-40 rounded-lg border border-border bg-elevated p-1 shadow-[0_8px_24px_rgb(0_0_0/0.14)]">
              {["Edit", "Copy link", "Delete"].map((l, i) => (
                <div key={l} className={`rounded-md px-2 py-1.5 text-meta ${i === 0 ? "bg-default" : ""}`}>{l}</div>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-lg border-b border-divider px-2 py-2 text-meta">
              <span>Mira</span>
              <span className="text-muted-foreground">Admin</span>
              <span className="text-faint">12 clips</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const ROWS = [
  { letter: "A", label: "DESIGN.md palette", light: "pal-light-a", dark: "pal-dark-a", lt: "bg #F8F8F7  surface #FCFCFB  card #FFFFFF\ndefault #EDEFF1  shell #F1F1EF", dt: "bg #0F0F10  surface #141415  card #19191A\ndefault #232324  shell #0A0A0A" },
  { letter: "B", label: "Warmer light, lifted dark", light: "pal-light-b", dark: "pal-dark-b", lt: "bg #F9F8F6  surface #FDFCFA  default #F0EFEC", dt: "bg #121212  surface #171717  card #1C1C1C\nelevated #232323" },
  { letter: "C", label: "Cooler (ice) light, today's dark", light: "pal-light-c", dark: "pal-dark-c", lt: "bg #F6F7F8  surface #FBFCFC  default #ECEFF2", dt: "today: bg #111113  card #1B1B1E (slight blue cast)" },
  { letter: "D", label: "Today (stone/beige light)", light: "pal-light-d", dark: "pal-dark-c", lt: "today: bg #EAE8E3  shell #DEDBD4  card #F2F0EC", dt: "today: bg #111113 (same as C)" },
]

export function PaletteSection() {
  return (
    <Section n={1} title="Palette" note="Light and dark side by side, each in a forced theme. Each frame shows shell, app frame, filter bar, three tiles, a modal, a menu and a table row.">
      <div className="space-y-10">
        {ROWS.map((r) => (
          <Option key={r.letter} letter={r.letter} label={r.label} recommended={r.letter === "A"}>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="light" style={{ colorScheme: "light" }}>
                <div className="lab-opt" data-opt={r.light}><PaletteMock /></div>
                <p className="mt-2 whitespace-pre-wrap font-mono text-meta text-muted-foreground">Light · {r.lt}</p>
              </div>
              <div className="dark" style={{ colorScheme: "dark" }}>
                <div className="lab-opt" data-opt={r.dark}><PaletteMock /></div>
                <p className="mt-2 whitespace-pre-wrap font-mono text-meta text-muted-foreground">Dark · {r.dt}</p>
              </div>
            </div>
          </Option>
        ))}
      </div>
    </Section>
  )
}
