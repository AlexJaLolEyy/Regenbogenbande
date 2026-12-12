"use client";

import { useEffect } from "react";

export default function GlobalError({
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
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center font-sans text-foreground">
        <h1 className="text-2xl font-semibold tracking-tight">Etwas ist schiefgelaufen</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Ein schwerer Fehler ist aufgetreten. Bitte lade die Seite neu.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:bg-default"
        >
          Erneut versuchen
        </button>
      </body>
    </html>
  );
}