"use client"

import { useEffect, useState } from "react"
import { Option, Section, Thumb, videoThumb } from "./lab-kit"

/** Average colour of a 4x4 downscale of the image (runtime, canvas). */
function useSampledColor(src: string) {
  const [rgb, setRgb] = useState<[number, number, number] | null>(null)
  useEffect(() => {
    const img = new window.Image()
    img.onload = () => {
      const c = document.createElement("canvas")
      c.width = c.height = 4
      const ctx = c.getContext("2d")
      if (!ctx) return
      ctx.drawImage(img, 0, 0, 4, 4)
      const d = ctx.getImageData(0, 0, 4, 4).data
      let r = 0, g = 0, b = 0
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2] }
      const n = d.length / 4
      setRgb([Math.round(r / n), Math.round(g / n), Math.round(b / n)])
    }
    img.src = src
  }, [src])
  return rgb
}

function Hero({ mode, drift }: { mode: "A" | "B" | "C"; drift: boolean }) {
  const rgb = useSampledColor(videoThumb(1))
  const glow =
    mode === "B" ? "radial-gradient(closest-side, color-mix(in srgb, var(--foreground) 8%, transparent), transparent)" :
    mode === "C" && rgb ? `radial-gradient(closest-side, rgb(${rgb[0]} ${rgb[1]} ${rgb[2]} / .28), transparent)` : "none"
  return (
    <div className="relative overflow-hidden rounded-xl bg-background px-6 py-10">
      {mode !== "A" && <div aria-hidden className={`pointer-events-none absolute left-1/2 top-1/2 h-[140%] w-[90%] -translate-x-1/2 -translate-y-1/2 ${drift ? "lab-glow-drift" : ""}`} style={{ background: glow }} />}
      <div className="relative mx-auto max-w-sm">
        <p className="mb-2 text-caption text-muted-foreground">On this day, 2 years ago</p>
        <div className="relative aspect-video overflow-hidden rounded-lg"><Thumb src={videoThumb(1)} sizes="400px" /></div>
        <p className="mt-3 text-h1 font-semibold">Beach day, finally</p>
        <p className="text-meta text-muted-foreground">Jonas · 2 years ago</p>
      </div>
    </div>
  )
}

export function GlowSection() {
  const [drift, setDrift] = useState(false)
  return (
    <Section n={13} title="Home glow (for the home brief)" motion note="One soft light behind a featured memory, allowed on the home page and login only. Static by default; the toggle adds a 20 s slow drift.">
      <label className="mb-4 flex w-fit cursor-pointer items-center gap-2 text-meta text-muted-foreground">
        <input type="checkbox" checked={drift} onChange={(e) => setDrift(e.target.checked)} className="size-4" /> Slow drift (20 s)
      </label>
      <div className="grid gap-8 lg:grid-cols-3">
        <Option letter="A" label="None" recommended tokens="flat background"><Hero mode="A" drift={drift} /></Option>
        <Option letter="B" label="Neutral soft light" tokens="foreground at 8% behind the tile"><Hero mode="B" drift={drift} /></Option>
        <Option letter="C" label="Sampled from the image" tokens="average of a 4×4 downscale, 28% alpha, fades to the background"><Hero mode="C" drift={drift} /></Option>
      </div>
    </Section>
  )
}
