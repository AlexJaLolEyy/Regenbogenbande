import { Skeleton } from "@/src/lib/heroui";

export function AdminLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-72 rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}