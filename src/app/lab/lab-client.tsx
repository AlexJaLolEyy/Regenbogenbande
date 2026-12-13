"use client"

import "./lab.css"
import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"
import { AccentsSection } from "./sections/s12-accents"
import { EntranceSection } from "./sections/s05-entrance"
import { GlowSection } from "./sections/s13-glow"
import { HoverSection } from "./sections/s04-hover"
import { LightboxSection } from "./sections/s08-lightbox"
import { NavSection } from "./sections/s09-nav"
import { OverlaySection } from "./sections/s07-overlays"
import { PaletteSection } from "./sections/s01-palette"
import { PictureGridSection } from "./sections/s11-picture-grid"
import { RadiusSection } from "./sections/s02-radius"
import { RouteSection } from "./sections/s06-route"
import { SkeletonSection } from "./sections/s10-skeleton"
import { VideoTileSection } from "./sections/s03-video-tile"

const TOC = ["Palette", "Radius", "Video tile", "Tile hover", "List entrance", "Route change", "Overlays", "Lightbox", "Navigation", "Skeleton", "Picture grid", "Accents", "Home glow"]

export function LabClient() {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false)
  return (
    <div className="mx-auto max-w-7xl px-6 pb-24">
      <header className="sticky top-0 z-20 -mx-6 mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-divider bg-background/95 px-6 py-3">
        <h1 className="text-title font-semibold">Design lab</h1>
        <nav aria-label="Sections" className="flex flex-wrap gap-x-3 text-meta text-muted-foreground">
          {TOC.map((t, i) => <a key={t} href={`#sec-${i + 1}`} className="hover:text-foreground">{i + 1} {t}</a>)}
        </nav>
        <button type="button" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} className="ml-auto rounded-md border border-border px-3 py-1 text-meta">
          Theme: {mounted ? resolvedTheme : "…"}
        </button>
      </header>
      <p className="mb-2 max-w-2xl text-body text-muted-foreground">Dev only. Each option is the real component with one thing changed. A is the default in DESIGN.md. Pick a letter per section; nothing here changes the app yet.</p>
      <PaletteSection />
      <RadiusSection />
      <VideoTileSection />
      <HoverSection />
      <EntranceSection />
      <RouteSection />
      <OverlaySection />
      <LightboxSection />
      <NavSection />
      <SkeletonSection />
      <PictureGridSection />
      <AccentsSection />
      <GlowSection />
    </div>
  )
}
