import Image from 'next/image';
import Link from 'next/link';
import type { VideoListItem } from "../../../types/types";
import { CategoryBadge } from '../../ui/category-badge';
import { CardFooter, HOVER_REVEAL, MediaCard, ParticipantStack, THUMB_ZOOM } from '../../ui/media-card';

export default function VideoComponent({ video, priority = false }: { video: VideoListItem; priority?: boolean }) {
  return (
    <Link href={`/videos/${video.id}`} className="block rounded-lg focus-visible:outline-2 outline-theme-accent">
      <MediaCard isNew={video.isSeen === false}>
        {/* Thumbnail */}
        <div className="relative aspect-video overflow-hidden bg-black">
          <Image
            width={500}
            height={500}
            src={video.thumbnailUrl || "/bg-1.jpg"}
            alt={video.title}
            priority={priority}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
            className={`h-full w-full object-cover ${THUMB_ZOOM}`}
          />

          {video.category?.name && (
            <CategoryBadge category={video.category} overlay className="absolute left-2 top-2 z-20" />
          )}

          {video.participants?.length > 0 && (
            <div className={`absolute bottom-2 left-2 z-20 ${HOVER_REVEAL}`}>
              <ParticipantStack participants={video.participants} />
            </div>
          )}
        </div>

        <CardFooter title={video.title} user={video.uploadedBy} date={video.createdAt} views={video.views} rating={video.averageRating} />
      </MediaCard>
    </Link>
  );
}
