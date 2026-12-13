"use client";

import { PRIMARY_CTA, SECONDARY_CTA } from "@/src/lib/components/ui/form-kit";
import { Button } from "@/src/lib/heroui";
import { Save } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

/** Warns before the tab is closed or reloaded while there are unsaved changes. */
export function useUnsavedChangesWarning(isDirty: boolean) {
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);
}

interface EditSaveBarProps {
  isDirty: boolean;
  isSaving: boolean;
  /** False when the viewer is not allowed to edit. */
  canSave: boolean;
  cancelHref: string;
  /** Short error shown instead of the dirty hint. */
  error?: string | null;
  onSave: () => void;
}

/** Sticky bottom bar of the edit forms: dirty hint on the left, Cancel + Save on the right. */
export function EditSaveBar({ isDirty, isSaving, canSave, cancelHref, error, onSave }: EditSaveBarProps) {
  return (
    <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
      <p className={`text-sm ${error ? "text-danger" : "text-muted-foreground"}`} role="status">
        {error ?? (isDirty ? "Unsaved changes" : "No changes yet")}
      </p>
      <div className="flex gap-3">
        <Button as={Link} href={cancelHref} variant="bordered" className={`${SECONDARY_CTA} h-10 px-5`}>
          Cancel
        </Button>
        <Button
          className={`${PRIMARY_CTA} h-10 flex-none px-5`}
          startContent={<Save size={16} />}
          onPress={onSave}
          isDisabled={!isDirty || !canSave}
          isLoading={isSaving}
        >
          Save changes
        </Button>
      </div>
    </div>
  );
}
