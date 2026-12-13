import { Skeleton } from "@heroui/react";
import { PageShell } from "./page-shell";

/** Mirrors the single-column upload form: header, media stage, details fields. */
export function UploadLoading() {
  return (
    <PageShell variant="scroll">
      <Skeleton className="h-9 w-48 rounded-md" />
      <div className="mx-auto mt-6 w-full max-w-3xl space-y-8">
        <Skeleton className="aspect-video w-full rounded-lg" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-20 rounded" />
          <Skeleton className="h-12 w-2/3 rounded-md" />
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-16 rounded-md" />
            <Skeleton className="h-16 rounded-md" />
          </div>
          <Skeleton className="h-28 w-full rounded-md" />
        </div>
      </div>
    </PageShell>
  );
}
