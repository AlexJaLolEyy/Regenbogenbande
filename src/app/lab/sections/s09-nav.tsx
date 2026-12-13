"use client"

import { motion } from "motion/react"
import { Film, Home, Image as ImageIcon, MessageSquareQuote, Moon } from "lucide-react"
import { useState } from "react"
import { Option, Section } from "./lab-kit"

type Motion = "spring" | "instant" | "fade"
const ITEMS = [
  { label: "Overview", Icon: Home },
  { label: "Videos", Icon: Film },
  { label: "Pictures", Icon: ImageIcon },
  { label: "Quotes", Icon: MessageSquareQuote },
]

function Nav({ how, shape = "rounded-md", id, footer }: { how: Motion; shape?: string; id: string; footer?: "menu" | "button" }) {
  const [active, setActive] = useState(1)
  const pill = `absolute inset-0 bg-card shadow-[0_1px_2px_rgb(0_0_0/0.06)] ${shape}`
  return (
    <div className="w-56 rounded-xl bg-shell p-2">
      <ul className="space-y-0.5">
        {ITEMS.map(({ label, Icon }, i) => (
          <li key={label}>
            <button type="button" data-lab-replay onClick={() => setActive(i)} className={`relative flex h-9 w-full items-center gap-3 px-3 text-body ${shape} ${active === i ? "font-medium text-foreground" : "text-muted-foreground hover:bg-default/50 hover:text-foreground"}`}>
              {active === i && how === "spring" && <motion.span layoutId={`pill-${id}`} className={pill} transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              {active === i && how === "instant" && <span className={pill} />}
              {active === i && how === "fade" && <motion.span key={`f${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className={pill} />}
              <Icon size={16} className="relative" />
              <span className="relative">{label}</span>
            </button>
          </li>
        ))}
      </ul>
      {footer && (
        <div className="mt-3 flex items-center gap-2 border-t border-divider pt-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-default text-meta font-medium">A</span>
          <div className="min-w-0 flex-1"><p className="truncate text-body font-medium">Alex</p><p className="text-caption text-muted-foreground">Owner</p></div>
          {footer === "button" ? (
            <span className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-default" aria-label="Switch theme"><Moon size={14} /></span>
          ) : (
            <span className="text-caption text-faint">⌄</span>
          )}
        </div>
      )}
    </div>
  )
}

export function NavSection() {
  return (
    <Section n={9} title="Navigation: indicator, pill shape, theme switch" motion note="Click items to move the active pill. Shape and theme switch placement are separate choices.">
      <h3 className="mb-3 text-title-sm font-medium">Indicator movement</h3>
      <div className="mb-10 grid gap-8 md:grid-cols-3">
        <Option letter="A" label="Spring slide (today)" recommended><Nav how="spring" id="a" /></Option>
        <Option letter="B" label="Instant"><Nav how="instant" id="b" /></Option>
        <Option letter="C" label="Fade 150 ms"><Nav how="fade" id="c" /></Option>
      </div>
      <h3 className="mb-3 text-title-sm font-medium">Pill shape</h3>
      <div className="mb-10 grid gap-8 md:grid-cols-3">
        <Option letter="A" label="rounded-md (8)" recommended><Nav how="instant" id="sa" shape="rounded-md" /></Option>
        <Option letter="B" label="rounded-full (as in the reference)"><Nav how="instant" id="sb" shape="rounded-full" /></Option>
      </div>
      <h3 className="mb-3 text-title-sm font-medium">Theme switch</h3>
      <div className="grid gap-8 md:grid-cols-3">
        <Option letter="A" label="In the account menu (today)" recommended><Nav how="instant" id="ta" footer="menu" /></Option>
        <Option letter="B" label="Icon button in the sidebar footer"><Nav how="instant" id="tb" footer="button" /></Option>
      </div>
    </Section>
  )
}
