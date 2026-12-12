import { DynamicMarker } from "@/src/lib/components/ui/dynamic-marker"
import type { Metadata } from "next"
import React from "react"

export const instant = false

export const metadata: Metadata = {
    title: "Picture",
}

export default function DetailViewLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="h-full">
            <DynamicMarker />
            {children}
        </div>
    )
}