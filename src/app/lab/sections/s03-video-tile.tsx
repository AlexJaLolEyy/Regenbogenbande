"use client"

import { Play, Star } from "lucide-react"
import { Option, Section, Thumb, VIDEO_TILES, videoThumb } from "./lab-kit"

const T = VIDEO_TILES

function OpenTile({ i }: { i: number }) {
  const t = T[i]
  return (
    <a href="#" onClick={(e) => e.preventDefault()} className="group block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-default">
        <Thumb src={videoThumb(i)} className="transition-[filter] duration-150 group-hover:brightness-[1.04]" />
        <span className="absolute bottom-2 right-2 rounded-sm bg-black/55 px-1.5 py-0.5 text-caption tabular-nums text-white backdrop-blur-md">{t.duration}</span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        {t.isNew && <span className="size-1.5 shrink-0 rounded-full bg-theme-accent"><span className="sr-only">New</span></span>}
        <h3 className="truncate text-title-sm group-hover:underline underline-offset-2">{t.title}</h3>
      </div>
      <p className="mt-0.5 truncate text-meta tabular-nums text-muted-foreground">{t.meta}{t.rating && ` · ★ ${t.rating}`}</p>
    </a>
  )
}

function BoxedTile({ i }: { i: number }) {
  const t = T[i]
  return (
    <a href="#" onClick={(e) => e.preventDefault()} className="group block overflow-hidden rounded-lg border border-border bg-card dark:border-transparent">
      <div className="relative aspect-video overflow-hidden bg-default">
        <Thumb src={videoThumb(i)} />
        <span className="absolute bottom-2 right-2 rounded-sm bg-black/55 px-1.5 py-0.5 text-caption tabular-nums text-white backdrop-blur-md">{t.duration}</span>
      </div>
      <div className="p-3">
        <h3 className="flex items-center gap-2 truncate text-title-sm">
          {t.isNew && <span className="size-1.5 shrink-0 rounded-full bg-theme-accent" />}
          {t.title}
        </h3>
        <p className="mt-0.5 truncate text-meta tabular-nums text-muted-foreground">{t.meta}</p>
      </div>
    </a>
  )
}

function TodayTile({ i }: { i: number }) {
  const t = T[i]
  return (
    <a href="#" onClick={(e) => e.preventDefault()} className="block rounded-2xl">
      <div className="group relative overflow-hidden rounded-2xl border border-border bg-card/70 shadow-sm backdrop-blur-md transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-lg">
        <div className="relative aspect-video overflow-hidden bg-black">
          <Thumb src={videoThumb(i)} className="transition-transform duration-200 group-hover:scale-[1.04]" />
          <span className="absolute left-2 top-2 z-10 rounded-lg border border-white/10 bg-black/60 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-md">Gaming</span>
          {t.isNew && <span className="absolute right-3 top-3 z-10 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-semibold uppercase text-white">New</span>}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
            <div className="flex size-12 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white"><Play size={20} fill="currentColor" /></div>
          </div>
        </div>
        <div className="space-y-2 p-3">
          <div className="flex items-center justify-between gap-2"><h3 className="truncate text-[15px] font-semibold">{t.title}</h3><span className="flex items-center gap-1 text-xs text-muted-foreground"><Star size={12} className="text-gold" fill="currentColor" />{t.rating || "0.0"}</span></div>
          <div className="flex items-center justify-between text-xs text-muted-foreground"><span>{t.meta.split(" · ")[0]}</span><span>{t.meta.split(" · ")[1]}</span></div>
        </div>
      </div>
    </a>
  )
}

export function VideoTileSection() {
  return (
    <Section n={3} title="Video tile" note="Hover each tile to see the live hover state. A removes the box, badge, play button and participant stack; B keeps a quiet card; C is the current tile.">
      <div className="grid gap-8 lg:grid-cols-3">
        <Option letter="A" label="Open tile" recommended tokens="image radius 12 · text below, no box · one meta line · hover: brighten 4% + underline"><div className="grid grid-cols-1 gap-4"><OpenTile i={0} /><OpenTile i={4} /></div></Option>
        <Option letter="B" label="Boxed card" tokens="--card fill · border in light only · 12 px padding"><div className="grid grid-cols-1 gap-4"><BoxedTile i={0} /><BoxedTile i={4} /></div></Option>
        <Option letter="C" label="Today" tokens="glass card · category badge · play circle · NEW pill · footer with 2 rows"><div className="grid grid-cols-1 gap-4"><TodayTile i={0} /><TodayTile i={4} /></div></Option>
      </div>
    </Section>
  )
}
