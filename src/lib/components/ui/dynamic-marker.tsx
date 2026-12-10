import { Suspense } from "react";
import { connection } from "next/server";

async function ConnectionMarker() {
  await connection();
  return null;
}

/** Opts a partially static route into runtime metadata/streaming (Cache Components). */
export function DynamicMarker() {
  return (
    <Suspense fallback={null}>
      <ConnectionMarker />
    </Suspense>
  );
}