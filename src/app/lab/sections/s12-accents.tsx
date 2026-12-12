"use client"

import { Option, Section, contrast } from "./lab-kit"

/** DESIGN.md 2.4 values. Light accents carry white text, dark accents carry #0F0F10. */
const ACCENTS = [
  { name: "neutral", light: "#18181A", dark: "#EDEDED" },
  { name: "ocean", light: "#3470AE", dark: "#5B9BDB" },
  { name: "forest", light: "#3A7455", dark: "#54A07A" },
  { name: "teal", light: "#267A7A", dark: "#44AFAF" },
  { name: "wine", light: "#913644", dark: "#C25A69" },
  { name: "pink", light: "#A44E6C", dark: "#DB86A6" },
  { name: "violet", light: "#6E5EBA", dark: "#978ADB" },
]
const THEMES = {
  light: { bg: "#F8F8F7", fg: "#18181A", onAccent: "#FFFFFF", border: "#E3E3E1" },
  dark: { bg: "#0F0F10", fg: "#EDEDED", onAccent: "#0F0F10", border: "#2A2A2B" },
} as const

function Row({ name, accent, theme }: { name: string; accent: string; theme: keyof typeof THEMES }) {
  const t = THEMES[theme]
  const btn = contrast(accent, t.onAccent)
  const link = contrast(accent, t.bg)
  const ok = (n: number, min: number) => (n >= min ? "#3F9B6B" : "#D0625C")
  return (
    <div className="rounded-lg p-3" style={{ background: t.bg, color: t.fg, border: `1px solid ${t.border}`, colorScheme: theme }}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="w-14 text-meta font-medium">{name}</span>
        <span className="inline-flex h-8 items-center rounded-md px-3 text-meta font-medium" style={{ background: accent, color: t.onAccent }}>Primary</span>
        <span className="inline-flex h-8 items-center rounded-md px-3 text-meta" style={{ border: `1px solid ${t.border}`, boxShadow: `0 0 0 2px ${t.bg}, 0 0 0 4px ${accent}` }}>Focus</span>
        <span className="relative px-2 text-meta font-medium">Videos<span className="absolute inset-x-1 -bottom-1 h-0.5 rounded" style={{ background: accent }} /></span>
        <span className="text-meta underline underline-offset-2" style={{ color: accent }}>A link</span>
      </div>
      <p className="mt-2 font-mono text-caption">
        {accent} · button text <span style={{ color: ok(btn, 4.5) }}>{btn.toFixed(1)}:1</span> · link on page <span style={{ color: ok(link, 4.5) }}>{link.toFixed(1)}:1</span> (ring needs 3:1)
      </p>
    </div>
  )
}

export function AccentsSection() {
  return (
    <Section n={12} title="Accents" note="Every accent in both themes on a primary button, focus ring, selected tab and link. Measured live. An accent you reject here is removed from the app. Neutral is always the default.">
      <div className="grid gap-6 lg:grid-cols-2">
        {(["light", "dark"] as const).map((th) => (
          <Option key={th} letter={th === "light" ? "L" : "D"} label={th === "light" ? "Light theme (white text on accent)" : "Dark theme (dark text on accent)"}>
            <div className="space-y-2">{ACCENTS.map((a) => <Row key={a.name} name={a.name} accent={th === "light" ? a.light : a.dark} theme={th} />)}</div>
          </Option>
        ))}
      </div>
    </Section>
  )
}
