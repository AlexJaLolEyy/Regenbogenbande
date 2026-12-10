"use client";

import { AccentAura } from "@/src/lib/components/backgrounds/accent-aura";
import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const MemoryFieldScene = dynamic(() => import("./memory-field-scene"), { ssr: false });

function detectWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function subscribeWide(cb: () => void) {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function readWide() {
  return window.matchMedia("(min-width: 768px)").matches;
}

/**
 * Slow-drifting thumbnail field behind the home hero. Falls back to AccentAura when
 * WebGL, width, motion, or thumbnail count make the scene unsuitable.
 */
export function MemoryField({ thumbnails }: { thumbnails: string[] }) {
  const reduce = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const wideEnough = useSyncExternalStore(subscribeWide, readWide, () => false);
  const webgl = useSyncExternalStore(() => () => {}, detectWebGL, () => false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry?.isIntersecting ?? false), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const useFallback = reduce || !webgl || !wideEnough || thumbnails.length < 6;

  if (useFallback) {
    return <AccentAura className="absolute inset-0 -z-10" />;
  }

  return (
    <div ref={hostRef} className="pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-90">
      <MemoryFieldScene urls={thumbnails.slice(0, 24)} active={active} />
    </div>
  );
}