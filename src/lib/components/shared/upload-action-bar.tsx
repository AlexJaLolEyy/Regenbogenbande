"use client";

import { asRoute } from "@/src/lib/routes";
import { cn } from "@/src/lib/utils";
import { PRIMARY_CTA, SECONDARY_CTA } from "@/src/lib/components/ui/form-kit";
import { buttonVariants } from "@heroui/styles";
import { Button, ProgressBar } from "@heroui/react";
import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";

export type UploadStatus = { stage: string; message?: string; progress?: number };

type Props = {
  status: UploadStatus;
  progressLabel: string;
  submitLabel: string;
  submitIcon: ReactNode;
  onSubmit: () => void;
  cancelHref: string;
};

/** Sticky bottom bar of every upload form: progress while saving, Cancel left of the primary action. */
export function UploadActionBar({ status, progressLabel, submitLabel, submitIcon, onSubmit, cancelHref }: Props) {
  const isPending = status.stage !== "idle" && status.stage !== "done" && status.stage !== "error";
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-8 space-y-3 border-t border-divider bg-background px-4 py-3 md:-mx-6 md:px-6">
      {status.stage !== "idle" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
          <div className="flex items-center justify-between text-meta font-medium">
            <span className="text-foreground">{status.message}</span>
            {status.progress !== undefined && <span className="tabular-nums text-foreground">{status.progress}%</span>}
          </div>
          <ProgressBar aria-label={progressLabel} value={status.progress} isIndeterminate={status.progress === undefined} className="h-1.5">
            <ProgressBar.Track>
              <ProgressBar.Fill className="bg-theme-accent" />
            </ProgressBar.Track>
          </ProgressBar>
        </motion.div>
      )}
      <div className="mx-auto flex w-full max-w-3xl flex-col-reverse gap-3 sm:flex-row">
        <Link href={asRoute(cancelHref)} className={cn(buttonVariants({ variant: "outline", size: "lg" }), SECONDARY_CTA, "w-full justify-center sm:w-auto")}>
          Cancel
        </Link>
        <Button size="lg" className={cn(PRIMARY_CTA, "w-full sm:w-auto")} onPress={onSubmit} isPending={isPending}>
          {submitIcon}
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
