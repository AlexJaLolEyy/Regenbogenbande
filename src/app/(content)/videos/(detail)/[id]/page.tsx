import { getComments } from "@/src/lib/actions/comments";
import { incrementView } from "@/src/lib/actions/views";
import { getSession } from "@/src/lib/auth-utils";
import VideoView from "@/src/lib/components/videos/video-view/video-view";
import {
  RecommendationsFallback,
  RecommendationsSection,
} from "@/src/lib/components/shared/recommendations-section";
import { DetailPageFallback } from "@/src/lib/components/ui/detail-page-fallback";
import { getVideoById } from "@/src/lib/db/selects/videos";
import { loadVideoRecommendations } from "@/src/lib/recommendations/load";
import { after } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type PageProps = { params: Promise<{ id: string }> };

async function VideoDetail({ params }: PageProps) {
  const { id } = await params;

  const session = await getSession();
  const selectedVideo = await getVideoById(id, session);
  if (!selectedVideo) notFound();

  after(() => incrementView("video", id));

  const initialComments = await getComments("video", id);
  const recommendationsPromise = loadVideoRecommendations(
    session,
    id,
    selectedVideo.category.id,
    selectedVideo.participants.map((p) => p.id)
  );

  return (
    <VideoView
      video={selectedVideo}
      initialComments={initialComments}
      recommendations={
        <Suspense fallback={<RecommendationsFallback contentType="video" layout="stack" />}>
          <RecommendationsSection contentType="video" layout="stack" recommendationsPromise={recommendationsPromise} />
        </Suspense>
      }
    />
  );
}

export default function Page(props: PageProps) {
  return (
    <>
      <Suspense fallback={<DetailPageFallback />}>
        <VideoDetail params={props.params} />
      </Suspense>
    </>
  );
}