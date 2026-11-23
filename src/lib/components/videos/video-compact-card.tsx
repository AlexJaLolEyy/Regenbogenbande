import Link from "next/link";
import NextImage from "next/image";
import { relativeDate } from "@/src/lib/utils/format";

interface VideoCompactCardProps {
    id: string;
    title: string;
    thumbnailUrl: string;
    createdAt: Date | string;
    /** Optional muted line under the date (e.g. recommendation reason). */
    subline?: string;
}

export function VideoCompactCard({ id, title, thumbnailUrl, createdAt, subline }: VideoCompactCardProps) {
    return (
        <Link href={`/videos/${id}`} className="group block rounded-xl focus-visible:outline-2 outline-theme-accent">
            <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-muted">
                <NextImage
                    src={thumbnailUrl || "/bg-1.jpg"}
                    alt=""
                    fill
                    sizes="(min-width:768px) 25vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
            </div>
            <p className="mt-2 truncate text-sm font-medium" title={title}>{title}</p>
            <p className="text-xs text-muted-foreground">
                {relativeDate(createdAt)}
                {subline ? ` · ${subline}` : ""}
            </p>
        </Link>
    );
}
