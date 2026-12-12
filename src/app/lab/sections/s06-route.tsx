"use client"

import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { flushSync } from "react-dom"
import { Option, Section, Thumb, VIDEO_TILES, videoThumb } from "./lab-kit"

type Mode = "A" | "B" | "C" | "D"
const TABS = ["Videos", "Pictures"] as const

function Content({ tab }: { tab: number }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {VIDEO_TILES.slice(tab * 3, tab * 3 + 3).map((t, i) => (
        <div key={t.title}>
          <div className="relative aspect-video overflow-hidden rounded-md bg-default"><Thumb src={videoThumb(tab * 3 + i)} /></div>
          <p className="mt-1 truncate text-caption">{t.title}</p>
        </div>
      ))}
    </div>
  )
}

function Swap({ mode }: { mode: Mode }) {
  const [tab, setTab] = useState(0)
  const change = (n: number) => {
    if (n === tab) return
    if (mode === "C" && typeof document !== "undefined" && "startViewTransition" in document) {
      ;(document as Document & { startViewTransition: (cb: () => void) => unknown }).startViewTransition(() => flushSync(() => setTab(n)))
    } else setTab(n)
  }
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <div role="tablist" className="mb-3 flex gap-1">
        {TABS.map((l, i) => (
          <button key={l} role="tab" aria-selected={tab === i} data-lab-replay onClick={() => change(i)} className={`rounded-md px-3 py-1 text-meta ${tab === i ? "bg-default font-medium" : "text-muted-foreground"}`}>{l}</button>
        ))}
      </div>
      <div className="min-h-24" style={mode === "C" ? { viewTransitionName: "lab-swap" } : undefined}>
        {mode === "A" && <Content tab={tab} />}
        {mode === "B" && (
          <motion.div key={tab} initial={{ opacity: 0.6 }} animate={{ opacity: 1 }} transition={{ duration: 0.22 }}><Content tab={tab} /></motion.div>
        )}
        {mode === "C" && <Content tab={tab} />}
        {mode === "D" && (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.18 }}><Content tab={tab} /></motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

export function RouteSection() {
  return (
    <Section n={6} title="Route and content change" motion note="Click the tabs in each box. This stands in for moving between pages or filters.">
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
        <Option letter="A" label="Instant" tokens="no transition"><Swap mode="A" /></Option>
        <Option letter="B" label="Fade 0.6→1" recommended tokens="opacity .6→1 · 220 ms"><Swap mode="B" /></Option>
        <Option letter="C" label="View Transition crossfade" tokens="document.startViewTransition · 200 ms (falls back to instant)"><Swap mode="C" /></Option>
        <Option letter="D" label="Slide 8 px + fade" tokens="x ±8 · fade · 180 ms, old leaves first"><Swap mode="D" /></Option>
      </div>
    </Section>
  )
}
