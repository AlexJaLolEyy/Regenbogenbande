"use client";

import { Modal as HModal, cn } from "@heroui/react";
import type { ReactNode } from "react";

type ModalClassNames = {
  base?: string;
  header?: string;
  body?: string;
  footer?: string;
  content?: string;
  closeButton?: string;
};

export function Modal({
  isOpen,
  onOpenChange,
  children,
  backdrop = "opaque",
  classNames,
  size: _size,
  scrollBehavior: _scroll,
  motionProps: _motion,
}: {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
  backdrop?: "opaque" | "blur" | "transparent";
  classNames?: ModalClassNames;
  size?: string;
  scrollBehavior?: string;
  motionProps?: unknown;
}) {
  void _motion;
  const variant = backdrop === "blur" ? "blur" : backdrop === "transparent" ? "transparent" : "opaque";
  return (
    <HModal>
      <HModal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange} variant={variant}>
        <HModal.Container className={cn(classNames?.base)}>{children}</HModal.Container>
      </HModal.Backdrop>
    </HModal>
  );
}

export function ModalContent({
  children,
  className,
}: {
  children: (onClose: () => void) => ReactNode;
  className?: string;
}) {
  return (
    <HModal.Dialog className={className}>
      {(state) => children(() => state.close())}
    </HModal.Dialog>
  );
}

export const ModalHeader = HModal.Header;
export const ModalBody = HModal.Body;
export const ModalFooter = HModal.Footer;