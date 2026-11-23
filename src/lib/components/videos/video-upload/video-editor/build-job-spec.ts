import type { EditorSegment, VideoClip, VideoJobSpec } from "./types";

export function buildJobSpec(segments: EditorSegment[], clips: VideoClip[]): VideoJobSpec {
  return {
    clips: clips.map((clip) => clip.key),
    segments: segments.map((seg) => ({
      key: seg.clipKey,
      start: seg.start,
      end: seg.end,
    })),
    order: segments.map((seg) => seg.id),
  };
}
