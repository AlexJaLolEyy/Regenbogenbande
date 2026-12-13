"use client"

import { motion } from "motion/react"
import { useState } from "react"
import { Option, ReplayButton, Section, Thumb, VIDEO_TILES, videoThumb } from "./lab-kit"

type Mode = "A" | "B" | "C" | "D"

function Grid({ mode, runKey }: { mode: Mode; runKey: number }) {
  return (
    <div key={`${mode}-${runKey}`} className="grid grid-cols-2 gap-3">
      {VIDEO_TILES.slice(0, 8).map((t, i) => {
        const initial = mode === "A" ? false : mode === "B" ? { opacity: 0 } : { opacity: 0, y: mode === "D" ? 12 : 6 }
        const delay = mode === "B" || mode === "A" ? 0 : Math.min(i, 8) * (mode === "D" ? 0.06 : 0.03)
        return (
          <motion.div key={t.title} initial={initial} animate={{ opacity: 1, y: 0 }} transition={{ duration: mode === "B" ? 0.15 : 0.2, ease: [0.22, 1, 0.36, 1], delay }}>
            <div className="relative aspect-video overflow-hidden rounded-lg bg-default"><Thumb src={videoThumb(i)} /></div>
            <p className="mt-1.5 truncate text-meta font-medium">{t.title}</p>
          </motion.div>
        )
      })}
    </div>
  )
}

export function EntranceSection() {
  const [k, setK] = useState(0)
  return (
    <Section n={5} title="List entrance" motion note="What happens when a list first appears. Press Replay (it replays all four at once).">
      <div className="mb-4"><ReplayButton onClick={() => setK((v) => v + 1)} /></div>
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
        <Option letter="A" label="None" tokens="items are simply there"><Grid mode="A" runKey={k} /></Option>
        <Option letter="B" label="Fade" tokens="opacity 0→1 · 150 ms"><Grid mode="B" runKey={k} /></Option>
        <Option letter="C" label="Rise + fade, 30 ms stagger" recommended tokens="y 6→0 + fade · 30 ms stagger · first 8"><Grid mode="C" runKey={k} /></Option>
        <Option letter="D" label="Rise + fade, slower" tokens="y 12→0 + fade · 60 ms stagger"><Grid mode="D" runKey={k} /></Option>
      </div>
    </Section>
  )
}
