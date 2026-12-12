"use client"

import { useEffect, useRef, useState } from "react"
import { Option, Section, Thumb, VIDEO_TILES, videoThumb } from "./lab-kit"

function HoverTile({ i, mode }: { i: number; mode: "A" | "B" | "C" | "D" }) {
  const t = VIDEO_TILES[i]
  const [preview, setPreview] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  const enter = () => { if (mode === "D") timer.current = setTimeout(() => setPreview(true), 600) }
  const leave = () => { if (timer.current) clearTimeout(timer.current); setPreview(false) }
  const media = {
    A: "transition-[filter] duration-150 group-hover:brightness-[1.04]",
    B: "",
    C: "transition-transform duration-200 ease-out group-hover:scale-[1.03]",
    D: "transition-[filter] duration-150 group-hover:brightness-[1.04]",
  }[mode]
  const wrap = {
    A: "",
    B: "transition-[transform,box-shadow] duration-150 group-hover:-translate-y-0.5 group-hover:shadow-md",
    C: "",
    D: "",
  }[mode]
  const title = mode === "A" || mode === "D" ? "group-hover:underline underline-offset-2" : ""
  return (
    <a href="#" onClick={(e) => e.preventDefault()} onPointerEnter={enter} onPointerLeave={leave} className="group block">
      <div className={`relative aspect-video overflow-hidden rounded-lg bg-default ${wrap} ${mode === "B" ? "ring-1 ring-transparent group-hover:ring-border" : ""}`}>
        <Thumb src={videoThumb(i)} className={media} />
        {preview && <video src="/dev-media/clip0.mp4" muted playsInline loop autoPlay className="absolute inset-0 h-full w-full object-cover" />}
      </div>
      <p className={`mt-2 truncate text-title-sm ${title}`}>{t.title}</p>
      <p className="truncate text-meta text-muted-foreground">{t.meta.split(" · ").slice(0, 2).join(" · ")}</p>
    </a>
  )
}

export function HoverSection() {
  return (
    <Section n={4} title="Tile hover" motion note="Hover each tile. D shows a muted preview after 600 ms (only on devices with a real pointer in the app).">
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
        <Option letter="A" label="Brighten + underline" recommended tokens="filter brightness 1.04 · 150 ms · title underline"><HoverTile i={1} mode="A" /></Option>
        <Option letter="B" label="Lift + border" tokens="translateY(-2px) · border brightens · 150 ms"><HoverTile i={1} mode="B" /></Option>
        <Option letter="C" label="Image zoom" tokens="scale 1.03 inside the clip · 200 ms"><HoverTile i={1} mode="C" /></Option>
        <Option letter="D" label="A + video preview" tokens="after 600 ms hover: muted loop over the image"><HoverTile i={1} mode="D" /></Option>
      </div>
    </Section>
  )
}
