"use client";

import { formatDuration } from "@/src/lib/utils/format";
import { Pause, Play } from "lucide-react";
import { useMemo, useRef } from "react";
import type { EditorSegment, VideoClip } from "./types";
import { useSegmentPlayer } from "./use-segment-player";

interface SegmentPreviewPlayerProps {
  clips: VideoClip[];
  segments: EditorSegment[];
  poster?: string;
}

/** Plays the edit (segments in order) virtually, without rendering a new file. */
export function SegmentPreviewPlayer({ clips, segments, poster }: SegmentPreviewPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const clipUrls = useMemo(() => Object.fromEntries(clips.map((c) => [c.key, c.url])), [clips]);
  const { isPlaying, currentSegmentIndex, playheadTime, togglePlay, seekToSegment } = useSegmentPlayer(videoRef, {
    segments,
    clipUrls,
  });

  const total = segments.reduce((sum, s) => sum + (s.end - s.start), 0);
  const elapsedBefore = segments
    .slice(0, currentSegmentIndex)
    .reduce((sum, s) => sum + (s.end - s.start), 0);
  const current = segments[currentSegmentIndex];
  const elapsed = Math.min(
    total,
    elapsedBefore + (current ? Math.max(0, Math.min(playheadTime, current.end) - current.start) : 0)
  );
  const percent = total > 0 ? (elapsed / total) * 100 : 0;

  const seekVirtual = (clientX: number) => {
    const bar = barRef.current;
    if (!bar || total <= 0) return;
    const rect = bar.getBoundingClientRect();
    let target = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) * total;
    for (let i = 0; i < segments.length; i++) {
      const len = segments[i].end - segments[i].start;
      if (target <= len || i === segments.length - 1) {
        void seekToSegment(i, segments[i].start + Math.min(target, len));
        return;
      }
      target -= len;
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-black">
      <div className="relative min-h-0 flex-1">
        <video
          ref={videoRef}
          poster={poster}
          playsInline
          className="h-full w-full cursor-pointer object-contain"
          onClick={togglePlay}
        />
      </div>
      <div className="flex items-center gap-3 border-t border-white/10 px-3 py-2 text-white">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10"
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <div
          ref={barRef}
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(total)}
          aria-valuenow={Math.round(elapsed)}
          tabIndex={0}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            seekVirtual(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1) seekVirtual(e.clientX);
          }}
          className="relative h-1.5 flex-1 cursor-pointer rounded-full bg-white/20"
        >
          {segments.slice(0, -1).reduce<React.ReactNode[]>((marks, seg, i) => {
            const at =
              segments.slice(0, i + 1).reduce((sum, s) => sum + (s.end - s.start), 0) / (total || 1);
            marks.push(<span key={seg.id} className="absolute top-0 h-full w-0.5 bg-black" style={{ left: `${at * 100}%` }} />);
            return marks;
          }, [])}
          <div className="absolute inset-y-0 left-0 rounded-full bg-theme-accent" style={{ width: `${percent}%` }} />
        </div>
        <span className="font-mono text-xs tabular-nums">
          {formatDuration(elapsed)} / {formatDuration(total)}
        </span>
      </div>
    </div>
  );
}
