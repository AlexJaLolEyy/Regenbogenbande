import { RANGE_KEYS, parseRangeKey, resolveRange } from "@/src/lib/analytics/range";
import { getEffectiveRole, getSession } from "@/src/lib/auth-utils";
import { PageHeader } from "@/src/lib/components/ui/page-header";
import { PageShell } from "@/src/lib/components/ui/page-shell";
import { SegmentedControl } from "@/src/lib/components/ui/segmented-control";
import { ChartNoAxesColumn } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { GroupSections } from "./group-sections";
import { MeSections } from "./me-sections";
import { SectionSkeleton } from "./parts";

export const metadata = { title: "Statistics" };

const RANGE_LABELS: Record<(typeof RANGE_KEYS)[number], string> = {
    "7d": "7 days",
    "30d": "30 days",
    "90d": "90 days",
    "1y": "1 year",
    all: "All time",
};

const RANGE_SHORT: Record<(typeof RANGE_KEYS)[number], string> = { "7d": "7d", "30d": "30d", "90d": "90d", "1y": "1y", all: "All" };

export default async function AnalyticsPage({
    searchParams,
}: {
    searchParams: Promise<{ tab?: string; range?: string }>;
}) {
    const session = await getSession();
    const role = getEffectiveRole(session);
    if (!session?.user || role === "guest") redirect("/");

    const params = await searchParams;
    const tab = params.tab === "group" ? "group" : "me";
    const rangeKey = parseRangeKey(params.range);
    const range = resolveRange(rangeKey);
    const href = (t: string, r: string) => `/analytics?tab=${t}&range=${r}`;

    const subtitle =
        tab === "me" ? "Your activity and the reach of your uploads" : "How the whole Bande is doing";

    return (
        <PageShell variant="scroll" className="mx-auto w-full max-w-6xl">
            <PageHeader
                icon={ChartNoAxesColumn}
                title="Statistics"
                subtitle={subtitle}
                actions={
                    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                        <SegmentedControl
                            aria-label="Scope"
                            value={tab}
                            items={[
                                { key: "me", label: "Me", href: href("me", rangeKey) },
                                { key: "group", label: "Group", href: href("group", rangeKey) },
                            ]}
                        />
                        <SegmentedControl
                            aria-label="Range"
                            value={rangeKey}
                            items={RANGE_KEYS.map((r) => ({ key: r, label: <><span className="md:hidden" aria-hidden>{RANGE_SHORT[r]}</span><span className="hidden md:inline">{RANGE_LABELS[r]}</span><span className="sr-only md:hidden">{RANGE_LABELS[r]}</span></>, href: href(tab, r) }))}
                        />
                    </div>
                }
            />

            <p className="text-xs text-faint">
                View charts only count views recorded since detailed view tracking was introduced; lifetime view totals include older views.
            </p>

            {tab === "me" ? (
                <Suspense
                    key={`me-${rangeKey}`}
                    fallback={
                        <div className="grid gap-6">
                            <SectionSkeleton height="h-28" />
                            <SectionSkeleton />
                            <SectionSkeleton />
                        </div>
                    }
                >
                    <MeSections userId={session.user.id} range={range} />
                </Suspense>
            ) : (
                <Suspense
                    key={`group-${rangeKey}`}
                    fallback={
                        <div className="grid gap-6">
                            <SectionSkeleton height="h-28" />
                            <SectionSkeleton />
                            <SectionSkeleton />
                        </div>
                    }
                >
                    <GroupSections range={rangeKey} isAdmin={role === "owner" || role === "admin"} />
                </Suspense>
            )}
        </PageShell>
    );
}