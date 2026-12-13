"use client"

import { MotionConfig } from "motion/react"
import Image from "next/image"
import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import { cn } from "@/src/lib/utils"

/** Preview images shipped with the repo in public/lab (see scripts/dev/lab-media.ts); the lab needs no seed. */
export const VIDEO_TILES = [
  { title: "Last-second clutch", meta: "Mira · 3 days ago · 1,204 views", rating: "4.2", isNew: true, duration: "0:42" },
  { title: "Beach day, finally", meta: "Jonas · 2 weeks ago · 380 views", rating: "4.5", isNew: false, duration: "1:08" },
  { title: "Karaoke gone wrong", meta: "Lena · Mar 3 · 912 views", rating: "3.8", isNew: false, duration: "0:27" },
  { title: "Sunday kickabout", meta: "Tim · Feb 11 · 241 views", rating: "", isNew: false, duration: "2:15" },
  { title: "The long drive home", meta: "Sara · Jan 30 · 57 views", rating: "4.0", isNew: true, duration: "0:55" },
  { title: "Birthday surprise", meta: "Alex · Dec 24 · 1,392 views", rating: "5.0", isNew: false, duration: "0:19" },
  { title: "Campfire stories", meta: "Mira · Nov 12 · 88 views", rating: "3.5", isNew: false, duration: "3:02" },
  { title: "Mario Kart rematch", meta: "Jonas · Oct 4 · 640 views", rating: "4.1", isNew: false, duration: "1:31" },
]
export const videoThumb = (i: number) => `/lab/v${i}.jpg`
/** Aspect ratios of the generated pictures p0..p59 (index % 6), p7 is the small 400x300 one. */
export const PIC_RATIOS = [3 / 4, 4 / 3, 1, 16 / 9, 9 / 16, 2]
export const picRatio = (i: number) => (i === 7 ? 4 / 3 : PIC_RATIOS[i % 6])
export const picThumb = (i: number) => `/lab/p${i}.jpg`
export const picFull = (i: number) => `/lab/p${i}.jpg`

export function Thumb({ src, alt = "", className, sizes = "(min-width:1024px) 25vw, 50vw", style }: { src: string; alt?: string; className?: string; sizes?: string; style?: CSSProperties }) {
  return <Image src={src} alt={alt} fill sizes={sizes} className={cn("object-cover", className)} style={style} />
}

/** One of the 13 sections: header, short description, optional reduced-motion toggle. */
export function Section({ n, title, note, motion, children }: { n: number; title: string; note?: string; motion?: boolean; children: ReactNode }) {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    if (!motion) return
    if (reduced) document.documentElement.dataset.labReduced = "1"
    else delete document.documentElement.dataset.labReduced
    return () => {
      delete document.documentElement.dataset.labReduced
    }
  }, [reduced, motion])
  return (
    <section id={`sec-${n}`} data-lab-section={String(n).padStart(2, "0")} className="scroll-mt-16 border-t border-divider py-10 first:border-t-0">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-title font-semibold">
            {n}. {title}
          </h2>
          {note && <p className="mt-1 text-meta text-muted-foreground">{note}</p>}
        </div>
        {motion && (
          <label className="flex cursor-pointer items-center gap-2 text-meta text-muted-foreground">
            <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} className="size-4 accent-current" />
            Reduced motion
          </label>
        )}
      </div>
      <MotionConfig reducedMotion={reduced ? "always" : "never"}>
        <div className={cn(reduced && "lab-reduced")}>{children}</div>
      </MotionConfig>
    </section>
  )
}

/** An option wrapper: token overrides come from lab.css through data-opt. */
export function Option({ letter, label, tokens, opt, className, children, recommended }: { letter: string; label: string; tokens?: string; opt?: string; className?: string; children: ReactNode; recommended?: boolean }) {
  return (
    <figure data-lab-option={letter} className={cn("min-w-0", className)}>
      <div className="mb-2 flex items-baseline gap-2">
        <span className="inline-flex size-6 items-center justify-center rounded-md bg-foreground text-caption font-semibold text-background">{letter}</span>
        <span className="text-body font-medium">{label}</span>
        {recommended && <span className="text-caption text-muted-foreground">(default in DESIGN.md)</span>}
      </div>
      <div className="lab-opt" data-opt={opt}>
        {children}
      </div>
      {tokens && <figcaption className="mt-2 whitespace-pre-wrap font-mono text-meta text-muted-foreground">{tokens}</figcaption>}
    </figure>
  )
}

export function ReplayButton({ onClick, label = "Replay" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" data-lab-replay onClick={onClick} className="rounded-md border border-border bg-default px-3 py-1.5 text-meta font-medium text-foreground hover:bg-default/70">
      {label}
    </button>
  )
}

/** Simplified WCAG contrast helpers for section 12. */
export function luminance(hex: string) {
  const c = hex.replace("#", "")
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}
