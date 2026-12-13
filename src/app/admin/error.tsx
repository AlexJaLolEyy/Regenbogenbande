"use client";

import { Button } from "@heroui/react";

import { useEffect } from "react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Admin error</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        This admin view could not be loaded.
      </p>
      <Button variant="tertiary" onPress={reset}>
        Try again
      </Button>
    </div>
  );
}