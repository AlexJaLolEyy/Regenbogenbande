import { getSession } from "@/src/lib/auth-utils";
import { getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { HomeView } from "@/src/lib/components/home/home-view";
import { getHomeStats, getLatestPublicClips, getPublicHeroThumbnails } from "@/src/lib/home/stats";
import { Suspense } from "react";

function HomeFallback() {
  return (
    <div className="flex min-h-screen animate-pulse flex-col gap-8 p-8">
      <div className="h-10 w-64 rounded-xl bg-default" />
      <div className="h-48 w-full max-w-4xl rounded-2xl bg-default" />
    </div>
  );
}

async function HomeContent() {
  const session = await getSession();
  const isGuest = getEffectiveRole(session) === "guest";
  const [stats, latest, heroThumbnails] = await Promise.all([
    getHomeStats(isGuest ? "public" : "all"),
    getLatestPublicClips(),
    getPublicHeroThumbnails(),
  ]);
  return <HomeView isGuest={isGuest} stats={stats} latest={latest} heroThumbnails={heroThumbnails} />;
}

export default function Home() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}