import { cn } from "@/src/lib/utils";
import { relativeDate } from "@/src/lib/utils/format";
import NextImage from "next/image";
import Link from "next/link";

interface VideoCompactCardProps {
    id: string;
    title: string;
    thumbnailUrl: string;
    createdAt: Date | string;
    /** Optional muted line under the date (e.g. recommendation reason). */
    subline?: string;
    layout?: "column" | "row";
}

export function VideoCompactCard({ id, title, thumbnailUrl, createdAt, subline, layout = "column" }: VideoCompactCardProps) {
    const row = layout === "row";

    return (
        <Link
            href={`/videos/${id}`}
            className={cn(
                "group rounded-lg focus-visible:outline-2 outline-theme-accent",
                row ? "flex gap-3" : "block"
            )}
        >
            <div
                className={cn(
                    "relative shrink-0 overflow-hidden rounded-lg border border-border bg-default",
                    row ? "aspect-video w-[168px]" : "aspect-video w-full"
                )}
            >
                <NextImage
                    src={thumbnailUrl || "/bg-1.jpg"}
                    alt=""
                    fill
                    sizes={row ? "168px" : "(min-width:768px) 25vw, 50vw"}
                    className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                />
            </div>
            <div className={cn("min-w-0", row ? "py-0.5" : "mt-2")}>
                <p className={cn("truncate text-sm font-medium", row ? "line-clamp-2 whitespace-normal" : undefined)} title={title}>
                    {title}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {relativeDate(createdAt)}
                    {subline ? ` · ${subline}` : ""}
                </p>
            </div>
        </Link>
    );
}
