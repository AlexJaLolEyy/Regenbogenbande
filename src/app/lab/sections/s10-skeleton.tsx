"use client"

import { Skeleton } from "@heroui/react"
import { Option, Section } from "./lab-kit"

function SkeletonGrid({ cls }: { cls: string }) {
  return (
    <div className={`grid grid-cols-2 gap-3 ${cls}`}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i}>
          <div className="lab-skel aspect-video w-full" />
          <div className="lab-skel mt-2 h-[15px] w-[70%]" />
          <div className="lab-skel mt-1.5 h-[13px] w-[45%]" />
        </div>
      ))}
    </div>
  )
}

export function SkeletonSection() {
  return (
    <Section n={10} title="Skeleton" motion note="Same anatomy as the loaded tile in every option; only the animation differs. The HeroUI Skeleton below is its built-in version for reference.">
      <div className="grid gap-8 md:grid-cols-3">
        <Option letter="A" label="Pulse" recommended tokens="opacity .6↔1 · 1.6 s"><SkeletonGrid cls="lab-skel-a" /></Option>
        <Option letter="B" label="Shimmer" tokens="sweeping highlight · 1.6 s (HeroUI: --skeleton-animation: shimmer)"><SkeletonGrid cls="lab-skel-b" /></Option>
        <Option letter="C" label="Static" tokens="no animation"><SkeletonGrid cls="lab-skel-c" /></Option>
      </div>
      <div className="mt-6 max-w-xs"><p className="mb-1 text-caption text-muted-foreground">HeroUI Skeleton, default</p><Skeleton className="h-16 w-full rounded-lg" /></div>
    </Section>
  )
}
