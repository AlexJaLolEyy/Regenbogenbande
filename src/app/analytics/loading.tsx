import { Skeleton } from "@/src/lib/heroui";

export default function Loading() {
  return (
    <div className="container mx-auto max-w-6xl space-y-6 p-6">
      <Skeleton className="h-10 w-48 rounded-md" />
      <Skeleton className="h-64 w-full rounded-lg" />
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );
}