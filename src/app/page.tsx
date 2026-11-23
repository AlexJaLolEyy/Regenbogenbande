import { getSession } from "@/src/lib/auth-utils";
import { getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { HomeView } from "@/src/lib/components/home/home-view";
import { getHomeStats, getLatestPublicClips } from "@/src/lib/home/stats";

export default async function Home() {
    const session = await getSession();
    const isGuest = getEffectiveRole(session) === "guest";

    // Cached queries. Guests only ever see public-scope stats; latest clips are public for everyone.
    const [stats, latest] = await Promise.all([getHomeStats(isGuest ? "public" : "all"), getLatestPublicClips()]);

    return <HomeView isGuest={isGuest} stats={stats} latest={latest} />;
}
