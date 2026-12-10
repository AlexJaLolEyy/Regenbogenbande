"use client";

import { useOverlayState, type UseOverlayStateProps } from "@heroui/react";

/** HeroUI v2-shaped API on top of v3 `useOverlayState`. */
export function useDisclosure(props?: UseOverlayStateProps) {
  const state = useOverlayState(props);
  const onOpenChange = (open?: boolean) => {
    if (open === undefined) state.close();
    else state.setOpen(open);
  };
  return {
    isOpen: state.isOpen,
    onOpen: state.open,
    onClose: state.close,
    onOpenChange,
    onToggle: state.toggle,
  };
}