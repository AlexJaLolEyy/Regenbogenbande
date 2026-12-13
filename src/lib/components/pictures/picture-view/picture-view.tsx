"use client";

import { Comment, Picture } from '@/src/lib/types/types';
import type { ReactNode } from 'react';
import { Button } from "@heroui/react";
import { Images, Maximize2 } from 'lucide-react';
import NextImage from 'next/image';
import { useState } from 'react';
import { CommentsSection } from '../../shared/comments-section';
import { ImageLightbox } from '../../shared/image-lightbox';
import { InfoPanel } from '../../shared/info-panel';
import { RatingModal } from '../../shared/rating-modal';
import { ActionBar, Stage, ViewPage } from '../../shared/view-parts';

export default function PictureView({
    picture,
    initialComments = [],
    recommendations,
}: {
    picture: Picture;
    initialComments?: Comment[];
    recommendations?: ReactNode;
}) {
    const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    const [size, setSize] = useState<{ width: number; height: number } | null>(null);


    const details: { label: string; value: string }[] = [];
    if (size) details.push({ label: 'Dimensions', value: `${size.width} × ${size.height}` });
    const format = picture.imageUrl.split('?')[0].split('.').pop()?.toUpperCase();
    if (format && format.length <= 5) details.push({ label: 'Format', value: format });

    return (
        <ViewPage
            backHref="/pictures"
            icon={Images}
            title={picture.title}
            crumbs={[
                { icon: Images, label: "Pictures", href: "/pictures" },
                { label: picture.title },
            ]}
            stage={
                <Stage className="relative h-[min(calc(100svh-9rem),900px)] min-h-80 bg-black">
                    {/* Blurred backdrop fills the stage for any aspect ratio */}
                    <NextImage
                        src={picture.imageUrl}
                        fill
                        sizes="(min-width:1024px) 70vw, 100vw"
                        className="scale-110 object-cover opacity-30 blur-2xl"
                        alt=""
                        aria-hidden="true"
                    />
                    <NextImage
                        src={picture.imageUrl}
                        alt={picture.title}
                        fill
                        sizes="(min-width:1024px) 70vw, 100vw"
                        priority
                        onLoad={(e) => {
                            const img = e.currentTarget;
                            setSize({ width: img.naturalWidth, height: img.naturalHeight });
                        }}
                        onClick={() => setIsLightboxOpen(true)}
                        className="cursor-zoom-in object-contain"
                    />

                    <div className="absolute right-4 top-4 z-20">
                        <Button
                            isIconOnly
                            size="sm"
                            variant="tertiary"
                            aria-label="Open fullscreen"
                            className="rounded-lg border border-white/10 bg-black/60 text-white"
                            onPress={() => setIsLightboxOpen(true)}
                        >
                            <Maximize2 size={14} />
                        </Button>
                    </div>
                </Stage>
            }
            panel={
                <InfoPanel
                    title={picture.title}
                    actions={
                        <ActionBar
                            type="picture"
                            id={picture.id}
                            ownerId={picture.uploadedBy.id}
                            title={picture.title}
                            onRate={() => setIsRatingModalOpen(true)}
                        />
                    }
                    uploader={picture.uploadedBy}
                    date={picture.createdAt}
                    uploadedAt={picture.uploadedAt}
                    views={picture.views}
                    rating={picture.averageRating}
                    category={picture.category}
                    description={picture.description}
                    participants={picture.participants}
                    details={details}
                    isPublic={picture.isPublic}
                />
            }
            below={
                <>
                    {recommendations}
                    <CommentsSection contentType="picture" contentId={picture.id} initialComments={initialComments} />
                </>
            }
        >
            <RatingModal
                contentType="picture"
                contentId={picture.id}
                isOpen={isRatingModalOpen}
                onOpenChange={setIsRatingModalOpen}
            />

            <ImageLightbox
                images={[{ url: picture.imageUrl, title: picture.title }]}
                index={0}
                isOpen={isLightboxOpen}
                onOpenChange={setIsLightboxOpen}
            />
        </ViewPage>
    );
}
