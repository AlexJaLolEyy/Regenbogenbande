"use client";

import { incrementView } from '@/src/lib/actions/views';
import { queryKeys } from '@/src/lib/queries/query-keys';
import { useQueryClient } from '@tanstack/react-query';
import { Comment, Video } from '@/src/lib/types/types';
import { formatDuration } from '@/src/lib/utils/format';
import { useEffect, useRef, useState } from 'react';
import { CommentsSection } from '../../shared/comments-section';
import { InfoPanel } from '../../shared/info-panel';
import { RatingModal } from '../../shared/rating-modal';
import { RecommendationsSection } from '../../shared/recommendations-section';
import { ActionBar, Stage, ViewPage } from '../../shared/view-parts';
import { VideoPlayer, type VideoMeta } from '../video-player';

export default function VideoView({ video, initialComments = [] }: { video: Video, initialComments?: Comment[] }) {
    const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
    const [meta, setMeta] = useState<VideoMeta | null>(null);
    const viewIncrementedRef = useRef(false);

    const queryClient = useQueryClient();
    useEffect(() => {
        if (!viewIncrementedRef.current) {
            viewIncrementedRef.current = true;
            incrementView('video', video.id).then(() => {
                // lists show a "New" badge, refresh them so it disappears
                queryClient.invalidateQueries({ queryKey: queryKeys.videos.lists() });
            });
        }
    }, [video.id, queryClient]);

    const details: { label: string; value: string }[] = [];
    if (meta?.duration) details.push({ label: 'Duration', value: formatDuration(meta.duration) });
    if (meta?.width && meta?.height) details.push({ label: 'Resolution', value: `${meta.width} × ${meta.height}` });

    return (
        <ViewPage
            backHref="/videos"
            title={video.title}
            stage={
                <Stage className="aspect-video max-h-[calc(100svh-9rem)] bg-black">
                    <VideoPlayer
                        src={video.videoUrl}
                        poster={video.thumbnailUrl}
                        title={video.title}
                        pauseWhen={isRatingModalOpen}
                        onMetadata={setMeta}
                    />
                </Stage>
            }
            panel={
                <InfoPanel
                    title={video.title}
                    actions={
                        <ActionBar
                            type="video"
                            id={video.id}
                            ownerId={video.uploadedBy.id}
                            title={video.title}
                            onRate={() => setIsRatingModalOpen(true)}
                        />
                    }
                    uploader={video.uploadedBy}
                    date={video.createdAt}
                    uploadedAt={video.uploadedAt}
                    views={video.views}
                    rating={video.averageRating}
                    category={video.category}
                    description={video.description}
                    participants={video.participants}
                    details={details}
                    isPublic={video.isPublic}
                />
            }
            below={
                <>
                    <RecommendationsSection contentType="video" currentId={video.id} categoryId={video.category.id} participantIds={video.participants.map((p) => p.id)} />
                    <CommentsSection contentType="video" contentId={video.id} initialComments={initialComments} />
                </>
            }
        >
            <RatingModal
                contentType="video"
                contentId={video.id}
                isOpen={isRatingModalOpen}
                onOpenChange={setIsRatingModalOpen}
            />
        </ViewPage>
    );
}
