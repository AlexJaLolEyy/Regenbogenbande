"use client"

import { Option, Section, Thumb, videoThumb } from "./lab-kit"

function RadiusSample() {
  return (
    <div className="space-y-4 rounded-xl bg-background p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="h-9 bg-foreground px-4 text-body font-medium text-background" style={{ borderRadius: "var(--lab-r-btn)" }}>Upload clip</button>
        <button type="button" className="h-9 border border-border bg-default px-4 text-body" style={{ borderRadius: "var(--lab-r-btn)" }}>Cancel</button>
        <div className="flex h-9 min-w-40 flex-1 items-center border border-border bg-default px-3 text-body text-faint" style={{ borderRadius: "var(--lab-r-input)" }}>Search…</div>
      </div>
      <div className="grid grid-cols-[1fr_1fr] gap-4">
        <div>
          <div className="relative aspect-video overflow-hidden" style={{ borderRadius: "var(--lab-r-tile)" }}>
            <Thumb src={videoThumb(2)} />
          </div>
          <p className="mt-2 text-title-sm font-medium">Karaoke gone wrong</p>
        </div>
        <div className="border border-border bg-elevated p-4 shadow-[0_8px_32px_rgb(0_0_0/0.14)]" style={{ borderRadius: "var(--lab-r-modal)" }}>
          <p className="text-body font-semibold">Delete this clip?</p>
          <p className="mt-1 text-meta text-muted-foreground">This cannot be undone.</p>
          <div className="mt-3 flex gap-2">
            <span className="inline-flex h-8 items-center bg-danger px-3 text-meta font-medium text-white" style={{ borderRadius: "var(--lab-r-btn)" }}>Delete</span>
            <span className="inline-flex h-8 items-center bg-default px-3 text-meta" style={{ borderRadius: "var(--lab-r-btn)" }}>Cancel</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function RadiusSection() {
  return (
    <Section n={2} title="Radius" note="Shown on button, input, tile and modal. The scale also applies to chips (4–6) and the app frame (the modal value).">
      <div className="grid gap-8 xl:grid-cols-3">
        <Option letter="A" label="6 / 8 / 12 / 16" opt="rad-a" recommended tokens="button 8 · input 8 · tile 12 · modal 16"><RadiusSample /></Option>
        <Option letter="B" label="Tighter 4 / 6 / 10 / 14" opt="rad-b" tokens="button 6 · input 6 · tile 10 · modal 14"><RadiusSample /></Option>
        <Option letter="C" label="Today (12 to 20)" opt="rad-c" tokens="button 12 · input 12 · tile 16 · modal 20"><RadiusSample /></Option>
      </div>
    </Section>
  )
}
