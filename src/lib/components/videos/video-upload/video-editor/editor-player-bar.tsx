"use client";

import { Slider } from "@heroui/react";
import { formatDuration } from "@/src/lib/utils/format";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, type ReactNode } from "react";

export const EDITOR_VOLUME_STORAGE_KEY = "editor-volume";

export function readEditorVolume(): number {
  if (typeof window === "undefined") return 0.5;
  const parsed = parseFloat(localStorage.getItem(EDITOR_VOLUME_STORAGE_KEY) ?? "0.5");
  return Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 0.5;
}

export function useEditorPlayerKeys(handlers: {
  enabled?: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onSeek: (deltaSeconds: number) => void;
}) {
  const { enabled = true, onTogglePlay, onToggleMute, onSeek } = handlers;

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;

      if (e.key === " ") {
        e.preventDefault();
        onTogglePlay();
      } else if (e.key === "m" || e.key === "M") {
        onToggleMute();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onSeek(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onSeek(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, onSeek, onToggleMute, onTogglePlay]);
}

export function EditorPlayerBar({
  isPlaying,
  elapsed,
  total,
  muted,
  volume,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
  onSeekPointer,
  seekPercent,
  segmentMarkers,
}: {
  isPlaying: boolean;
  elapsed: number;
  total: number;
  muted: boolean;
  volume: number;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (value: number) => void;
  onSeekPointer: (clientX: number) => void;
  seekPercent: number;
  segmentMarkers?: ReactNode;
}) {
  return (
    <div className="flex h-10 items-center gap-3 bg-linear-to-t from-black/70 to-black/40 px-3 text-white">
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? "Pause" : "Play"}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-white/10"
      >
        {isPlaying ? <Pause size={16} strokeWidth={1.75} /> : <Play size={16} strokeWidth={1.75} />}
      </button>
      <span className="shrink-0 font-mono text-xs tabular-nums">
        {formatDuration(elapsed)} / {formatDuration(total)}
      </span>
      <div
        role="slider"
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={Math.round(total)}
        aria-valuenow={Math.round(elapsed)}
        tabIndex={0}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          onSeekPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) onSeekPointer(e.clientX);
        }}
        className="relative mx-1 h-1.5 min-w-0 flex-1 cursor-pointer rounded-full bg-white/20"
      >
        {segmentMarkers}
        <div className="absolute inset-y-0 left-0 rounded-full bg-theme-accent" style={{ width: `${seekPercent}%` }} />
      </div>
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? "Unmute" : "Mute"}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-white/10"
      >
        {muted || volume === 0 ? <VolumeX size={16} strokeWidth={1.75} /> : <Volume2 size={16} strokeWidth={1.75} />}
      </button>
      <Slider
        aria-label="Volume"
        step={0.05}
        minValue={0}
        maxValue={1}
        value={muted ? 0 : volume}
        onChange={(v) => onVolumeChange(v as number)}
        className="w-24 shrink-0"
      >
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider>
    </div>
  );
}