"use client";

import { cn } from "@/src/lib/utils";
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import { Skeleton } from "@heroui/react";
import { Eye } from "lucide-react";
import { formatDate, relativeDate } from "@/src/lib/utils/format";
import React from "react";
import type { User } from "../../types/types";
import { Rating } from "../shared/rating";

/** One grid language for every media list (videos, pictures, quotes). */
export const LIST_GRID =
    "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 md:gap-4";
export const LIST_MASONRY =
    "columns-1 md:columns-2 lg:columns-3 2xl:columns-4 gap-3 md:gap-4";

/** Card surface: opaque token fill, border darkens on hover. */
export const MediaCard = ({
    children,
    className,
    isNew,
}: {
    children: React.ReactNode;
    className?: string;
    /** Shows a small "New" badge for content the current user has not seen yet */
    isNew?: boolean;
}) => (
    <div
        className={cn(
            "group relative overflow-hidden rounded-lg border border-border bg-card text-card-foreground",
            "transition-[background-color,border-color] duration-150 hover:border-foreground/30 hover:bg-default/40",
            className
        )}
    >
        {isNew && (
            <span className="pointer-events-none absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/70 px-2 py-0.5 text-caption font-semibold uppercase tracking-wide text-white backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-theme-accent" />
                New
            </span>
        )}
        {children}
    </div>
);

/** Small date/category pill that sits on top of media. */
export const MediaPill = ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <span
        className={cn(
            "rounded-lg border border-white/10 bg-black/60 px-2 py-1 text-caption font-medium text-white backdrop-blur-md",
            className
        )}
    >
        {children}
    </span>
);

export const UserChip = ({ user, className }: { user?: User | null; className?: string }) => (
    <span className={cn("flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground", className)}>
        <UserAvatar
            src={user?.profilePicture || undefined}
            name={user?.username?.[0]?.toUpperCase() || "?"}
            className="h-5 w-5 shrink-0 text-caption"
        />
        <span className="max-w-24 truncate">{user?.username || "Unknown"}</span>
    </span>
);

export const Views = ({ count }: { count?: number }) => (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <Eye size={12} />
        {count || 0}
    </span>
);

/** Stacked participant avatars with "+N" overflow. */
export const ParticipantStack = ({
    participants,
    max = 3,
    tone = "overlay",
    avatarClassName,
}: {
    participants: User[];
    max?: number;
    tone?: "overlay" | "card";
    avatarClassName?: string;
}) => {
    if (!participants?.length) return null;
    const shown = participants.slice(0, max);
    const rest = participants.length - shown.length;
    return (
        <div className="flex items-center">
            {shown.map((p) => (
                <UserAvatar
                    key={p.id}
                    src={p.profilePicture || undefined}
                    name={p.username?.[0]?.toUpperCase()}
                    title={p.username}
                    className={cn(
                        "-ml-2 h-6 w-6 border-2 text-caption first:ml-0",
                        tone === "card" ? "border-card" : "border-black/60",
                        avatarClassName
                    )}
                />
            ))}
            {rest > 0 && (
                <span className={cn("-ml-2 flex h-6 min-w-6 items-center justify-center rounded-full border-2 px-1 text-caption font-medium", tone === "card" ? "border-card bg-default text-muted-foreground" : "border-black/60 bg-black/70 text-white")}>
                    +{rest}
                </span>
            )}
        </div>
    );
};

/** Thumbnail image classes: brightens 4% on card hover, no zoom or lift. */
export const THUMB_ZOOM = "transition-[filter] duration-150 ease-out group-hover:brightness-[1.04]";

/** Overlay that shows on hover, and always on touch devices. */
export const HOVER_REVEAL = "opacity-0 transition duration-150 group-hover:opacity-100 [@media(hover:none)]:opacity-100";

/**
 * Footer shared by video/picture/quote cards.
 * Row 1: title (truncated) left, views + rating right.
 * Row 2: avatar + username left, relative date right.
 * Without a title (quotes) views + rating move to row 2's line below the user row.
 */
export const CardFooter = ({
    title,
    user,
    date,
    views,
    rating,
    className,
}: {
    title?: string;
    user?: User | null;
    date?: Date | string;
    views?: number;
    rating?: number | null;
    className?: string;
}) => (
    <div className={cn("shrink-0 space-y-2.5 border-t border-divider p-3", className)}>
        <div className="flex items-center justify-between gap-3">
            {title !== undefined ? (
                <h2 className="min-w-0 truncate text-title-sm font-semibold leading-snug text-foreground underline-offset-2 group-hover:underline" title={title}>
                    {title}
                </h2>
            ) : (
                <span />
            )}
            <div className="flex shrink-0 items-center gap-3">
                <Views count={views} />
                <Rating value={rating} />
            </div>
        </div>
        <div className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                <UserAvatar
                    src={user?.profilePicture || undefined}
                    name={user?.username?.[0]?.toUpperCase() || "?"}
                    className="h-6 w-6 shrink-0 text-caption"
                />
                <span className="truncate">{user?.username || "Unknown"}</span>
            </span>
            {date && (
                <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground" title={formatDate(date)}>
                    {relativeDate(date)}
                </span>
            )}
        </div>
    </div>
);
/** Shared skeleton card for all list types. `media` = thumbnail aspect class. */
export const CardSkeleton = ({ media = "aspect-video", footer = true, className }: { media?: string; footer?: boolean; className?: string }) => (
    <div className={cn("overflow-hidden rounded-lg border border-border bg-card", className)}>
        <Skeleton className={cn("w-full rounded-none", media)} />
        {footer && (
            <div className="space-y-2.5 border-t border-divider p-3">
                <div className="flex items-center justify-between gap-3">
                    <Skeleton className="h-5 w-3/5 rounded" />
                    <Skeleton className="h-4 w-12 rounded" />
                </div>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-6 w-6 rounded-full" />
                        <Skeleton className="h-3.5 w-20 rounded" />
                    </div>
                    <Skeleton className="h-3.5 w-16 rounded" />
                </div>
            </div>
        )}
    </div>
);

/** Tokened content box used by every media list page. */
export const ListPanel = ({
    title,
    subtitle,
    headerRight,
    footer,
    scrollResetKey,
    edgeFade,
    scrollRef: externalScrollRef,
    children,
}: {
    title?: string;
    subtitle?: string;
    headerRight?: React.ReactNode;
    footer?: React.ReactNode;
    /** When this value changes (e.g. the page number) the list scrolls back to the top */
    scrollResetKey?: unknown;
    /** Top/bottom scroll fades (admin lists). */
    edgeFade?: boolean;
    /** Ref to the scrolling content box, for lists that size their pages from it. */
    scrollRef?: React.RefObject<HTMLDivElement | null>;
    children: React.ReactNode;
}) => {
    const internalScrollRef = React.useRef<HTMLDivElement>(null);
    const scrollRef = externalScrollRef ?? internalScrollRef;
    const [fade, setFade] = React.useState({ top: false, bottom: false });

    const updateFade = React.useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        const overflowing = el.scrollHeight > el.clientHeight + 1;
        setFade({
            top: overflowing && el.scrollTop > 4,
            bottom: overflowing && el.scrollTop + el.clientHeight < el.scrollHeight - 4,
        });
    }, []);

    React.useEffect(() => {
        scrollRef.current?.scrollTo({ top: 0 });
    }, [scrollResetKey]);

    React.useEffect(() => {
        if (!edgeFade) return;
        updateFade();
        const el = scrollRef.current;
        if (!el || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(updateFade);
        observer.observe(el);
        return () => observer.disconnect();
    }, [edgeFade, updateFade, children]);

    return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div
            ref={scrollRef}
            onScroll={edgeFade ? updateFade : undefined}
            className="flex-1 overflow-y-auto overscroll-contain scrollbar-hide"
        >
            {(title || subtitle || headerRight) && (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 pl-1">
                    {(title || subtitle) && (
                        <div>
                            {title && <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>}
                            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
                        </div>
                    )}
                    {headerRight}
                </div>
            )}
            {children}
        </div>
        {edgeFade && (
            <>
                <div
                    aria-hidden
                    className={cn(
                        "pointer-events-none absolute inset-x-0 top-0 z-10 h-8 bg-linear-to-b from-background to-transparent transition-opacity duration-150",
                        fade.top ? "opacity-100" : "opacity-0"
                    )}
                />
                <div
                    aria-hidden
                    className={cn(
                        "pointer-events-none absolute inset-x-0 z-10 h-8 bg-linear-to-t from-background to-transparent transition-opacity duration-150",
                        footer ? "bottom-10" : "bottom-0",
                        fade.bottom ? "opacity-100" : "opacity-0"
                    )}
                />
            </>
        )}
        {footer && (
            <div className="z-10 flex shrink-0 justify-center border-t border-divider bg-background py-2">
                {footer}
            </div>
        )}
    </div>
    );
};
