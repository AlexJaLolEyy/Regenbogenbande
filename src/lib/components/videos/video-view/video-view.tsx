"use client";

import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import { CategoryBadge } from "@/src/lib/components/ui/category-badge";
import { PageHeader } from "@/src/lib/components/ui/page-header";
import { PageShell } from "@/src/lib/components/ui/page-shell";
import { Comment, Video } from "@/src/lib/types/types";
import { formatDate, formatDuration, relativeDate } from "@/src/lib/utils/format";
import { Clapperboard, Star } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { CommentsSection } from "../../shared/comments-section";
import { RatingModal } from "../../shared/rating-modal";
import { ActionBar, Stage, useDetailEscape } from "../../shared/view-parts";
import { VideoPlayer, type VideoMeta } from "../video-player";

function VideoDetailsPanel({
    video,
    technicalDetails,
}: {
    video: Video;
    technicalDetails: { label: string; value: string }[];
}) {
    const [expanded, setExpanded] = useState(false);
    const description = video.description?.trim() ?? "";
    const hasDescription = description.length > 0;
    const preview =
        hasDescription && !expanded
            ? description.length > 180
                ? `${description.slice(0, 180)}…`
                : description
            : description;

    return (
        <div className="rounded-lg border border-border bg-card">
            <div className="px-4 py-3">
                {hasDescription && (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{preview}</p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                        <UserAvatar
                            src={video.uploadedBy.profilePicture || undefined}
                            name={video.uploadedBy.username?.[0]}
                            className="h-6 w-6 border border-border"
                        />
                        <span className="font-medium text-foreground">{video.uploadedBy.username}</span>
                    </span>
                    <span>{relativeDate(video.createdAt)}</span>
                </div>
            </div>

            <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="w-full border-t border-divider px-4 py-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-default"
            >
                {expanded ? "Show less" : "Show more"}
            </button>

            {expanded && (
                <div className="space-y-4 border-t border-divider px-4 py-4 text-sm">
                    {hasDescription && (
                        <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">{description}</p>
                    )}
                    <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                        <div>
                            <dt className="text-muted-foreground">Views</dt>
                            <dd className="font-medium text-foreground">{video.views.toLocaleString()}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Rating</dt>
                            <dd className="flex items-center gap-1 font-medium text-foreground">
                                <Star size={14} className="text-gold" fill="currentColor" />
                                {video.averageRating ? video.averageRating.toFixed(1) : "–"}
                            </dd>
                        </div>
                        {video.category && (
                            <div className="min-w-0">
                                <dt className="text-muted-foreground">Game</dt>
                                <dd className="mt-1">
                                    <CategoryBadge category={video.category} />
                                </dd>
                            </div>
                        )}
                    </dl>
                    {video.participants.length > 0 && (
                        <div>
                            <p className="mb-2 text-xs text-muted-foreground">Participants</p>
                            <ul className="space-y-1.5">
                                {video.participants.slice(0, 8).map((p) => (
                                    <li key={p.id} className="flex items-center gap-2">
                                        <UserAvatar
                                            src={p.profilePicture || undefined}
                                            name={p.username?.[0]}
                                            className="h-6 w-6 border border-border"
                                        />
                                        <span>{p.username}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    <dl className="space-y-1.5 text-xs">
                        {technicalDetails.map((d) => (
                            <div key={d.label} className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">{d.label}</dt>
                                <dd className="text-foreground">{d.value}</dd>
                            </div>
                        ))}
                        <div className="flex justify-between gap-4">
                            <dt className="text-muted-foreground">Uploaded</dt>
                            <dd>{formatDate(video.uploadedAt)}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-muted-foreground">Visibility</dt>
                            <dd>{video.isPublic ? "Public" : "Private"}</dd>
                        </div>
                    </dl>
                </div>
            )}
        </div>
    );
}

export default function VideoView({
    video,
    initialComments = [],
    recommendations,
}: {
    video: Video;
    initialComments?: Comment[];
    recommendations?: ReactNode;
}) {
    const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
    const [meta, setMeta] = useState<VideoMeta | null>(null);
    useDetailEscape("/videos");

    const technicalDetails: { label: string; value: string }[] = [];
    if (meta?.duration) technicalDetails.push({ label: "Duration", value: formatDuration(meta.duration) });
    if (meta?.width && meta?.height) {
        technicalDetails.push({ label: "Resolution", value: `${meta.width} × ${meta.height}` });
    }

    return (
        <PageShell variant="scroll">
            <div className="w-full pb-8">
                <div className="mx-auto max-w-450">
                    <div className="mb-6 flex items-start gap-3">
                        <PageHeader
                            backHref="/videos"
                            icon={Clapperboard}
                            title={video.title}
                            crumbs={[
                                { icon: Clapperboard, label: "Videos", href: "/videos" },
                                { label: video.title },
                            ]}
                            className="min-w-0 flex-1"
                        />
                        <kbd className="mt-2 hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-caption text-faint md:inline">Esc</kbd>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">
                        <div className="min-w-0 space-y-4 lg:col-start-1">
                            <Stage className="aspect-video max-h-[calc(100svh-9rem)] bg-black">
                                <VideoPlayer
                                    src={video.videoUrl}
                                    poster={video.thumbnailUrl}
                                    title={video.title}
                                    pauseWhen={isRatingModalOpen}
                                    onMetadata={setMeta}
                                    fullscreenStats={{ views: video.views, rating: video.averageRating }}
                                />
                            </Stage>

                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                    <h1 className="text-lg font-semibold tracking-tight text-foreground">{video.title}</h1>
                                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
                                        <span>{video.views.toLocaleString()} views</span>
                                        <span className="text-faint">·</span>
                                        <span className="inline-flex items-center gap-1">
                                            <Star size={14} className="text-gold" fill="currentColor" />
                                            {video.averageRating ? video.averageRating.toFixed(1) : "–"}
                                        </span>
                                    </p>
                                </div>
                                <ActionBar
                                    type="video"
                                    id={video.id}
                                    ownerId={video.uploadedBy.id}
                                    title={video.title}
                                    onRate={() => setIsRatingModalOpen(true)}
                                    compact
                                    className="shrink-0"
                                />
                            </div>

                            <VideoDetailsPanel video={video} technicalDetails={technicalDetails} />

                            <CommentsSection contentType="video" contentId={video.id} initialComments={initialComments} />
                        </div>

                        <aside className="min-w-0 lg:col-start-2 lg:row-start-1">
                            <div className="space-y-6 lg:sticky lg:top-20">{recommendations}</div>
                        </aside>
                    </div>
                </div>
            </div>

            <RatingModal
                contentType="video"
                contentId={video.id}
                isOpen={isRatingModalOpen}
                onOpenChange={setIsRatingModalOpen}
            />
        </PageShell>
    );
}