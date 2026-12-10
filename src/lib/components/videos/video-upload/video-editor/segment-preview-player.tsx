"use client";

import { useMemo, useRef } from "react";
import type { EditorSegment, VideoClip } from "./types";
import { useSegmentPlayer } from "./use-segment-player";
import { EditorPlayerBar, useEditorPlayerKeys } from "./editor-player-bar";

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
  const {
    isPlaying,
    currentSegmentIndex,
    playheadTime,
    volume,
    muted,
    togglePlay,
    toggleMute,
    setVolume,
    seekBy,
    seekToSegment,
  } = useSegmentPlayer(videoRef, {
    segments,
    clipUrls,
  });

  useEditorPlayerKeys({
    onTogglePlay: togglePlay,
    onToggleMute: toggleMute,
    onSeek: seekBy,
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

  const segmentMarkers = segments.slice(0, -1).map((seg, i) => {
    const at = segments.slice(0, i + 1).reduce((sum, s) => sum + (s.end - s.start), 0) / (total || 1);
    return <span key={seg.id} className="absolute top-0 h-full w-0.5 bg-black/60" style={{ left: `${at * 100}%` }} />;
  });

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
      <div ref={barRef} className="shrink-0">
        <EditorPlayerBar
          isPlaying={isPlaying}
          elapsed={elapsed}
          total={total}
          muted={muted}
          volume={volume}
          onTogglePlay={togglePlay}
          onToggleMute={toggleMute}
          onVolumeChange={setVolume}
          onSeekPointer={seekVirtual}
          seekPercent={percent}
          segmentMarkers={segmentMarkers}
        />
      </div>
    </div>
  );
}