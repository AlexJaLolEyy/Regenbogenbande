import { getComments } from "@/src/lib/actions/comments";
import { incrementView } from "@/src/lib/actions/views";
import { getSession } from "@/src/lib/auth-utils";
import PictureView from "@/src/lib/components/pictures/picture-view/picture-view";
import {
  RecommendationsFallback,
  RecommendationsSection,
} from "@/src/lib/components/shared/recommendations-section";
import { DetailPageFallback } from "@/src/lib/components/ui/detail-page-fallback";
import { getPictureById } from "@/src/lib/db/selects/pictures";
import { loadPictureRecommendations } from "@/src/lib/recommendations/load";
import { after } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type PageProps = { params: Promise<{ id: string }> };

async function PictureDetail({ params }: PageProps) {
  const { id } = await params;

  const session = await getSession();
  const selectedPicture = await getPictureById(id, session);
  if (!selectedPicture) notFound();

  after(() => incrementView("picture", id));

  const initialComments = await getComments("picture", id);
  const recommendationsPromise = loadPictureRecommendations(
    session,
    id,
    selectedPicture.category.id,
    selectedPicture.participants.map((p) => p.id)
  );

  return (
    <PictureView
      picture={selectedPicture}
      initialComments={initialComments}
      recommendations={
        <Suspense fallback={<RecommendationsFallback contentType="picture" />}>
          <RecommendationsSection contentType="picture" recommendationsPromise={recommendationsPromise} />
        </Suspense>
      }
    />
  );
}

export default function Page(props: PageProps) {
  return (
    <>
      <Suspense fallback={<DetailPageFallback />}>
        <PictureDetail params={props.params} />
      </Suspense>
    </>
  );
}