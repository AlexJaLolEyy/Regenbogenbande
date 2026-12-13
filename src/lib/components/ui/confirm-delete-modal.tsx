"use client";

import { Modal } from "@heroui/react";
import { Button } from "@heroui/react";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  onConfirm: () => void | Promise<void>;
  isLoading?: boolean;
  confirmLabel?: string;
}

/** Shared confirm dialog for destructive actions (content and comment delete). */
export function ConfirmDeleteModal({
  isOpen,
  onOpenChange,
  title,
  description,
  onConfirm,
  isLoading,
  confirmLabel = "Delete",
}: ConfirmDeleteModalProps) {
  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange} variant="blur">
<Modal.Container>
<Modal.Dialog>
        {({ close: onClose }) => (
          <>
            <Modal.Header><Modal.Heading>{title}</Modal.Heading></Modal.Header>
            <Modal.Body>
              <p className="text-sm text-muted-foreground">{description}</p>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="ghost" onPress={onClose} isDisabled={isLoading}>
                Cancel
              </Button>
              <Button onPress={() => void onConfirm()} isPending={isLoading} variant="danger">
                {confirmLabel}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal.Dialog>
</Modal.Container>
    </Modal.Backdrop>
  );
}
