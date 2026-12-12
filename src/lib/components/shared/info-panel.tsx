"use client";

import { cn } from "@/src/lib/utils";
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import { formatDate, relativeDate } from "@/src/lib/utils/format";
import { Star } from "lucide-react";
import { useState } from "react";
import type { Category, User } from "../../types/types";
import { CategoryBadge } from "../ui/category-badge";

export interface InfoPanelProps {
    title: string;
    /** Action row (Rate / Share / menu). */
    actions: React.ReactNode;
    uploader: User;
    date: Date;
    views: number;
    rating?: number;
    /** Hidden for quotes. */
    category?: Category | null;
    description?: string | null;
    participants: User[];
    /** Small key/value list at the bottom. */
    details?: { label: string; value: React.ReactNode }[];
    isPublic: boolean;
    uploadedAt: Date;
}

const Block = ({ className, children }: { className?: string; children: React.ReactNode }) => (
    <div className={cn("border-t border-divider px-5 py-4 first:border-t-0", className)}>{children}</div>
);

const Label = ({ children }: { children: React.ReactNode }) => (
    <span className="text-xs text-muted-foreground">{children}</span>
);

/** Right column of all detail pages: one solid panel, blocks separated by dividers. */
export function InfoPanel({
    title,
    actions,
    uploader,
    date,
    views,
    rating,
    category,
    description,
    participants,
    details = [],
    isPublic,
    uploadedAt,
}: InfoPanelProps) {
    const [expanded, setExpanded] = useState(false);
    const hasDescription = !!description?.trim();
    const longDescription = hasDescription && (description!.length > 220 || description!.split("\n").length > 6);

    return (
        <aside className="rounded-2xl border border-border bg-card lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto custom-scrollbar">
            <Block>
                <h1 className="line-clamp-3 text-2xl font-semibold tracking-tight text-foreground" title={title}>
                    {title}
                </h1>
            </Block>

            <Block>{actions}</Block>

            <Block className="flex items-center gap-3">
                <UserAvatar
                    src={uploader.profilePicture || undefined}
                    name={uploader.username?.[0]}
                    className="h-9 w-9 border border-border"
                />
                <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{uploader.username}</p>
                    <p className="text-xs text-muted-foreground" title={formatDate(date)}>
                        {relativeDate(date)}
                    </p>
                </div>
            </Block>

            <Block>
                <dl className={cn("grid gap-4", category ? "grid-cols-3" : "grid-cols-2")}>
                    <div className="flex flex-col gap-1">
                        <dt><Label>Views</Label></dt>
                        <dd className="text-sm font-medium text-foreground">{views.toLocaleString()}</dd>
                    </div>
                    <div className="flex flex-col gap-1">
                        <dt><Label>Rating</Label></dt>
                        <dd className="flex items-center gap-1 text-sm font-medium text-foreground">
                            <Star size={14} className="text-gold" fill="currentColor" />
                            {rating ? rating.toFixed(1) : "–"}
                        </dd>
                    </div>
                    {category && (
                        <div className="flex min-w-0 flex-col gap-1">
                            <dt><Label>Game</Label></dt>
                            <dd><CategoryBadge category={category} /></dd>
                        </div>
                    )}
                </dl>
            </Block>

            {hasDescription && (
                <Block>
                    <p className={cn("whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground", !expanded && "line-clamp-6")}>
                        {description}
                    </p>
                    {longDescription && (
                        <button
                            type="button"
                            onClick={() => setExpanded((v) => !v)}
                            className="mt-2 text-xs font-medium text-foreground underline-offset-2 hover:underline"
                        >
                            {expanded ? "Show less" : "Show more"}
                        </button>
                    )}
                </Block>
            )}

            {participants.length > 0 && (
                <Block>
                    <p className="mb-2"><Label>Participants</Label></p>
                    <ul className="space-y-1.5">
                        {participants.slice(0, 6).map((p) => (
                            <li key={p.id} className="flex items-center gap-2.5">
                                <UserAvatar
                                    src={p.profilePicture || undefined}
                                    name={p.username?.[0]}
                                    className="h-6 w-6 border border-border"
                                />
                                <span className="truncate text-sm text-foreground">{p.username}</span>
                            </li>
                        ))}
                    </ul>
                    {participants.length > 6 && (
                        <p className="mt-1.5 text-xs text-muted-foreground">+{participants.length - 6} more</p>
                    )}
                </Block>
            )}

            <Block>
                <dl className="space-y-1.5 text-xs">
                    {details.map((d) => (
                        <div key={d.label} className="flex items-center justify-between gap-4">
                            <dt className="text-muted-foreground">{d.label}</dt>
                            <dd className="text-foreground">{d.value}</dd>
                        </div>
                    ))}
                    <div className="flex items-center justify-between gap-4">
                        <dt className="text-muted-foreground">Uploaded</dt>
                        <dd className="text-foreground">{formatDate(uploadedAt)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                        <dt className="text-muted-foreground">Visibility</dt>
                        <dd>
                            <span className="rounded-md border border-border bg-default px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                                {isPublic ? "Public" : "Private"}
                            </span>
                        </dd>
                    </div>
                </dl>
            </Block>
        </aside>
    );
}
