"use client";

import { Button } from "@heroui/react";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-h1 font-semibold text-foreground">Something went wrong</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Something went wrong loading this page. Try again, or reload the page.
      </p>
      <Button variant="tertiary" onPress={reset}>
        Try again
      </Button>
    </div>
  );
}
