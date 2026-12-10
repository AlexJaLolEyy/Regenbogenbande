import { Skeleton } from "@/src/lib/heroui";
import { PageShell } from "./page-shell";

export function UploadLoading() {
  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-6">
        <Skeleton className="h-10 w-2/3 rounded-xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </PageShell>
  );
}