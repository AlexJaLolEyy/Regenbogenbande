import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { LabClient } from "./lab-client"

export const metadata: Metadata = { title: "Design lab", robots: { index: false, follow: false } }

/** Dev-only design lab: options for Alex to compare. Hidden in production unless NEXT_PUBLIC_LAB=1. */
export default function LabPage() {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_LAB !== "1") notFound()
  return <LabClient />
}
