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
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Admin-Fehler</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Diese Admin-Ansicht konnte nicht geladen werden.
      </p>
      <Button variant="tertiary" onPress={reset}>
        Erneut versuchen
      </Button>
    </div>
  );
}