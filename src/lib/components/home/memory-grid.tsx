import type { HomeMemory } from "@/src/lib/home/stats";
import NextImage from "next/image";
import Link from "next/link";

/** Quiet grid of real public moments. Static, no motion, no overlays beyond a caption on hover. */
export function MemoryGrid({ memories }: { memories: HomeMemory[] }) {
    if (memories.length === 0) return null;
    return (
        <section aria-labelledby="memories-heading" className="mx-auto w-full max-w-6xl px-6 pb-4 pt-6">
            <h2 id="memories-heading" className="sr-only">
                Recent memories
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 md:gap-3">
                {memories.slice(0, 8).map((m) => (
                    <li key={`${m.kind}-${m.id}`}>
                        <Link
                            href={m.href}
                            className="group relative block aspect-[4/3] overflow-hidden rounded-xl border border-border bg-default focus-visible:outline-2 outline-theme-accent"
                        >
                            <NextImage
                                src={m.thumbnailUrl}
                                alt={m.title}
                                fill
                                sizes="(min-width:768px) 25vw, (min-width:640px) 33vw, 50vw"
                                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                            <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-6 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                                {m.title}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
