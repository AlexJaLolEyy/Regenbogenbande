import { Skeleton } from "@/src/lib/heroui";
import { PageShell } from "./page-shell";

export function UploadLoading() {
  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-6">
        <Skeleton className="h-10 w-2/3 rounded-md" />
        <Skeleton className="h-64 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-md" />
        <Skeleton className="h-12 w-full rounded-md" />
      </div>
    </PageShell>
  );
}