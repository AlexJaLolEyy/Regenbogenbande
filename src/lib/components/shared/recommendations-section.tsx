"use client";

import { getPictureRecommendations, getVideoRecommendations, type RecommendationItem } from '@/src/lib/actions/recommendations';
import { Button } from "@/src/lib/heroui";
import NextImage from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { VideoCompactCard } from '../videos/video-compact-card';

interface RecommendationsSectionProps {
  contentType: 'video' | 'picture';
  currentId: string;
  categoryId: string;
  participantIds?: string[];
}

const GRID = "grid grid-cols-2 gap-4 md:grid-cols-4";

export const RecommendationsSection = ({ contentType, currentId, categoryId, participantIds = [] }: RecommendationsSectionProps) => {
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  // Stable dependency for the participant list
  const participantKey = participantIds.join(',');

  useEffect(() => {
    if (!currentId) return;
    let cancelled = false;
    const ids = participantKey ? participantKey.split(',') : [];

    const load = contentType === 'video'
      ? getVideoRecommendations(currentId, categoryId, ids)
      : getPictureRecommendations(currentId, categoryId, ids);

    load
      .then((recs) => { if (!cancelled) setItems(recs); })
      .catch((error) => console.error("Failed to fetch recommendations:", error))
      .finally(() => { if (!cancelled) setIsLoading(false); });

    return () => { cancelled = true; };
  }, [contentType, currentId, categoryId, participantKey]);

  if (isLoading) {
    return (
      <section aria-busy="true">
        <h2 className="mb-4 text-lg font-semibold tracking-tight text-foreground">More like this</h2>
        <div className={GRID}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className={`${contentType === 'video' ? 'aspect-video' : 'aspect-[4/3]'} rounded-xl bg-muted`} />
              <div className="mt-2 h-3 w-3/4 rounded bg-muted" />
              <div className="mt-1.5 h-2.5 w-1/2 rounded bg-muted" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Nothing to recommend: hide the whole section.
  if (items.length === 0) return null;

  const visible = showAll ? items : items.slice(0, 4);

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold tracking-tight text-foreground">More like this</h2>
      <div className={GRID}>
        {visible.map((item) =>
          contentType === 'video' ? (
            <VideoCompactCard
              key={item.id}
              id={item.id}
              title={item.title}
              thumbnailUrl={item.thumbnailUrl}
              createdAt={item.createdAt}
              subline={item.reason}
            />
          ) : (
            <Link key={item.id} href={`/pictures/${item.id}`} className="group block rounded-xl focus-visible:outline-2 outline-theme-accent">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted">
                <NextImage
                  src={item.thumbnailUrl || item.imageUrl || '/bg-1.jpg'}
                  alt=""
                  fill
                  sizes="(min-width:768px) 20vw, 50vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-2 truncate text-sm font-medium" title={item.title}>{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.reason}</p>
            </Link>
          )
        )}
      </div>
      {items.length > 4 && (
        <Button
          size="sm"
          variant="bordered"
          className="mt-4 h-9 rounded-lg border-border font-medium text-foreground"
          onPress={() => setShowAll((v) => !v)}
        >
          {showAll ? 'Show less' : 'Show more'}
        </Button>
      )}
    </section>
  );
};
