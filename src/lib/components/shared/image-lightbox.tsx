"use client";

import { Button, Modal } from "@heroui/react";
import { ChevronLeft, ChevronRight, Download, ExternalLink, X } from "lucide-react";
import NextImage from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { asRoute } from "@/src/lib/routes";

export interface LightboxImage {
  url: string;
  title: string;
  /** Detail page of the picture; shown as a "Details" link in the toolbar. */
  href?: string;
}

interface ImageLightboxProps {
  images: LightboxImage[];
  index: number;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** Called with the new index when the user moves with arrows, keys or swipe. */
  onIndexChange?: (index: number) => void;
}

const TOOL = "size-10 rounded-full border-0 bg-white/10 text-white hover:bg-white/20";
const SWIPE = 48;

async function downloadImage(url: string, title: string) {
  try {
    const blob = await (await fetch(url)).blob();
    const objectUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `${title.replace(/\s+/g, "_")}_${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(objectUrl);
  } catch {
    window.open(url, "_blank");
  }
}

export const ImageLightbox = ({ images, index, isOpen, onOpenChange, onIndexChange }: ImageLightboxProps) => {
  const image = images[index];
  const count = images.length;
  const swipeStart = useRef<number | null>(null);
  const go = (delta: number) => {
    const next = index + delta;
    if (next >= 0 && next < count) onIndexChange?.(next);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, index, count]);

  if (!image) return null;

  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Container size="full">
        <Modal.Dialog aria-label={image.title} className="bg-black/95">
          {({ close }) => (
            <div
              className="relative flex h-full w-full items-center justify-center"
              onPointerDown={(e) => (swipeStart.current = e.clientX)}
              onPointerUp={(e) => {
                if (swipeStart.current === null) return;
                const dx = e.clientX - swipeStart.current;
                swipeStart.current = null;
                if (Math.abs(dx) > SWIPE) go(dx < 0 ? 1 : -1);
              }}
            >
              <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 p-3 md:p-4">
                <p className="text-meta tabular-nums text-white/70" aria-live="polite">
                  {count > 1 ? `${index + 1} / ${count}` : ""}
                </p>
                <div className="flex items-center gap-2">
                  {image.href && (
                    <Link
                      href={asRoute(image.href)}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-body text-white outline-white hover:bg-white/20 focus-visible:outline-2"
                    >
                      <ExternalLink size={16} aria-hidden />
                      Details
                    </Link>
                  )}
                  <Button isIconOnly variant="ghost" className={TOOL} onPress={() => downloadImage(image.url, image.title)} aria-label="Download image">
                    <Download size={18} />
                  </Button>
                  <Button isIconOnly variant="ghost" className={TOOL} onPress={close} aria-label="Close">
                    <X size={18} />
                  </Button>
                </div>
              </div>

              {index > 0 && (
                <Button isIconOnly variant="ghost" aria-label="Previous picture" onPress={() => go(-1)} className={`${TOOL} absolute left-4 top-1/2 z-10 hidden size-12 -translate-y-1/2 md:flex`}>
                  <ChevronLeft size={22} />
                </Button>
              )}
              {index < count - 1 && (
                <Button isIconOnly variant="ghost" aria-label="Next picture" onPress={() => go(1)} className={`${TOOL} absolute right-4 top-1/2 z-10 hidden size-12 -translate-y-1/2 md:flex`}>
                  <ChevronRight size={22} />
                </Button>
              )}

              <div className="relative h-[calc(100dvh-112px)] w-full max-w-[calc(100vw-32px)] md:max-w-[calc(100vw-160px)]">
                <NextImage key={image.url} src={image.url} alt={image.title} fill priority sizes="100vw" className="object-contain" />
              </div>

              <p className="absolute inset-x-0 bottom-0 truncate p-4 text-center text-body text-white/80">{image.title}</p>
            </div>
          )}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
};
