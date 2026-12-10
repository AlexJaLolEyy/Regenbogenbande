"use client";

import { MODAL_CLASSNAMES } from "@/src/lib/components/ui/form-kit";
import { Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from "@/src/lib/heroui";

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
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} classNames={MODAL_CLASSNAMES} backdrop="blur">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="text-lg font-semibold">{title}</ModalHeader>
            <ModalBody>
              <p className="text-sm text-muted-foreground">{description}</p>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onPress={onClose} isDisabled={isLoading}>
                Cancel
              </Button>
              <Button color="danger" onPress={() => void onConfirm()} isLoading={isLoading}>
                {confirmLabel}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
