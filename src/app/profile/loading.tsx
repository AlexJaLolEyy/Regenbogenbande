import { Skeleton } from "@/src/lib/heroui";

export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 p-6">
      <Skeleton className="h-10 w-48 rounded-md" />
      <Skeleton className="h-40 w-full rounded-lg" />
      <Skeleton className="h-32 w-full rounded-lg" />
    </div>
  );
}