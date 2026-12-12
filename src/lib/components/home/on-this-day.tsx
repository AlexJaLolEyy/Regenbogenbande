import type { OnThisDayItem } from "@/src/lib/home/stats";
import NextImage from "next/image";
import Link from "next/link";

/** Horizontal strip of moments that happened on today's date in earlier years. Renders nothing when empty. */
export function OnThisDay({ items }: { items: OnThisDayItem[] }) {
    if (items.length === 0) return null;
    return (
        <section aria-labelledby="on-this-day-heading" className="mx-auto w-full max-w-6xl px-6 py-12">
            <h2 id="on-this-day-heading" className="text-lg font-semibold">
                On this day
            </h2>
            <p className="mb-5 text-sm text-muted-foreground">Moments from this date in earlier years.</p>
            <ul className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:thin]">
                {items.map((m) => (
                    <li key={`${m.kind}-${m.id}`} className="w-56 shrink-0">
                        <Link href={m.href} className="group block rounded-xl focus-visible:outline-2 outline-theme-accent">
                            <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-default">
                                <NextImage src={m.thumbnailUrl} alt="" fill sizes="224px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                            </div>
                            <p className="mt-2 truncate text-sm font-medium">{m.title || "Untitled"}</p>
                            <p className="text-xs tabular-nums text-muted-foreground">{m.year}</p>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
