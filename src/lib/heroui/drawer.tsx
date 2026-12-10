"use client";

import { Drawer as HDrawer } from "@heroui/react";
import type { ReactNode } from "react";

const placementMap = {
  left: "left",
  right: "right",
  top: "top",
  bottom: "bottom",
} as const;

export function Drawer({
  isOpen,
  onOpenChange,
  placement = "right",
  size,
  children,
}: {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: keyof typeof placementMap;
  size?: string;
  children: ReactNode;
}) {
  return (
    <HDrawer>
      <HDrawer.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <HDrawer.Content
          placement={placementMap[placement]}
          className={size === "lg" ? "max-h-[85dvh]" : undefined}
        >
          {children}
        </HDrawer.Content>
      </HDrawer.Backdrop>
    </HDrawer>
  );
}

export function DrawerContent({
  children,
}: {
  children: (onClose: () => void) => ReactNode;
}) {
  return <HDrawer.Dialog>{(state) => children(() => state.close())}</HDrawer.Dialog>;
}

export const DrawerHeader = HDrawer.Header;
export const DrawerBody = HDrawer.Body;
export const DrawerFooter = HDrawer.Footer;