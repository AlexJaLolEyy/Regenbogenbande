"use client"

import { AnimatePresence, motion } from "motion/react"
import { X } from "lucide-react"
import { useEffect, useState } from "react"
import { Option, Section, Thumb, picFull, picRatio, picThumb } from "./lab-kit"

type Mode = "A" | "B" | "C"
const IDS = [0, 1, 2, 3]

function Box({ mode }: { mode: Mode }) {
  const [open, setOpen] = useState<number | null>(null)
  useEffect(() => {
    if (open === null) return
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null)
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [open])
  const ratio = open === null ? 1 : picRatio(open)
  return (
    <>
      <div className="grid grid-cols-4 gap-2">
        {IDS.map((id) => (
          <button key={id} type="button" data-lab-replay aria-label={`Open picture ${id + 1}`} onClick={() => setOpen(id)} className="relative aspect-square overflow-hidden rounded-md">
            <motion.div layoutId={mode === "A" ? `lab8-${id}` : undefined} className="absolute inset-0">
              <Thumb src={picThumb(id)} sizes="120px" />
            </motion.div>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {open !== null && (
          <motion.div
            key="lb"
            role="dialog"
            aria-label="Picture"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/94"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: mode === "C" ? 0.2 : 0.22 }}
            onClick={() => setOpen(null)}
          >
            <button type="button" aria-label="Close" className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-md text-white hover:bg-white/10" onClick={() => setOpen(null)}><X size={20} /></button>
            <motion.div
              layoutId={mode === "A" ? `lab8-${open}` : undefined}
              initial={mode === "B" ? { opacity: 0, scale: 0.98 } : mode === "C" ? { opacity: 0 } : undefined}
              animate={{ opacity: 1, scale: 1 }}
              exit={mode === "B" ? { opacity: 0, scale: 0.98 } : { opacity: 0 }}
              transition={mode === "A" ? { type: "spring", stiffness: 420, damping: 36 } : { duration: mode === "B" ? 0.28 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
              style={{ width: `min(80vw, calc((100dvh - 112px) * ${ratio}))`, aspectRatio: String(ratio) }}
              onClick={(e) => e.stopPropagation()}
            >
              <Thumb src={picFull(open)} sizes="80vw" className="rounded-md object-contain" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export function LightboxSection() {
  return (
    <Section n={8} title="Lightbox open" motion note="Click a picture. Esc or click outside closes it.">
      <div className="grid gap-8 md:grid-cols-3">
        <Option letter="A" label="Zoom from the tile (shared element)" recommended tokens="layoutId · spring 420/36"><Box mode="A" /></Option>
        <Option letter="B" label="Fade + scale .98" tokens="280 ms"><Box mode="B" /></Option>
        <Option letter="C" label="Fade only" tokens="200 ms"><Box mode="C" /></Option>
      </div>
    </Section>
  )
}
