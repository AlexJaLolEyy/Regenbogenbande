import type { ReactNode } from "react";
import { PageShell } from "@/src/lib/components/ui/page-shell";
import { ListPanel } from "@/src/lib/components/ui/media-card";
import {
  AdminCategoriesSkeleton,
  AdminPublishingSkeleton,
  AdminUsersSkeleton,
} from "@/src/lib/components/ui/admin-skeletons";
import { Skeleton } from "@/src/lib/heroui";

function AdminLoadingShell({ children }: { children: ReactNode }) {
  return (
    <PageShell variant="default" className="mx-auto w-full max-w-350">
      <Skeleton className="h-10 w-64 rounded-xl" />
      <Skeleton className="h-10 w-full max-w-sm rounded-xl" />
      <ListPanel edgeFade>{children}</ListPanel>
    </PageShell>
  );
}

export function AdminCategoriesLoading() {
  return (
    <AdminLoadingShell>
      <AdminCategoriesSkeleton />
    </AdminLoadingShell>
  );
}

export function AdminUsersLoading() {
  return (
    <AdminLoadingShell>
      <AdminUsersSkeleton />
    </AdminLoadingShell>
  );
}

export function AdminPublishingLoading() {
  return (
    <PageShell variant="default" className="mx-auto w-full max-w-350">
      <Skeleton className="h-10 w-72 rounded-xl" />
      <div className="grid min-h-0 flex-1 gap-6 lg:grid-cols-3">
        <div className="flex min-h-0 flex-col gap-4 lg:col-span-2">
          <Skeleton className="h-10 w-full max-w-md rounded-xl" />
          <ListPanel edgeFade>
            <AdminPublishingSkeleton />
          </ListPanel>
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </PageShell>
  );
}

/** @deprecated Use route-specific loaders. */
export function AdminLoading() {
  return <AdminCategoriesLoading />;
}