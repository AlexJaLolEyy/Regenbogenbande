"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EDITOR_VOLUME_STORAGE_KEY, readEditorVolume } from "./editor-player-bar";
import type { EditorSegment } from "./types";

interface UseSegmentPlayerOptions {
  segments: EditorSegment[];
  clipUrls: Record<string, string>;
  onPlayheadChange?: (segmentIndex: number, timeInClip: number) => void;
}

type FrameVideo = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: () => void) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

/** How early before the segment end we cut, to avoid showing a frame of the cut part. */
const END_EPSILON = 0.03;

export function useSegmentPlayer(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  { segments, clipUrls, onPlayheadChange }: UseSegmentPlayerOptions
) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [playheadTime, setPlayheadTime] = useState(0);
  const [volume, setVolumeState] = useState(readEditorVolume);
  const [muted, setMuted] = useState(false);
  const segmentIndexRef = useRef(0);
  const isTransitioningRef = useRef(false);
  /** True once the last segment has finished; guards against re-entering the end handler. */
  const endedRef = useRef(false);
  const isPlayingRef = useRef(false);

  const updatePlaying = useCallback((value: boolean) => {
    isPlayingRef.current = value;
    setIsPlaying(value);
  }, []);

  const getSegment = useCallback(
    (index: number) => segments[index] ?? null,
    [segments]
  );

  const seekToSegment = useCallback(
    async (index: number, timeInSegment?: number) => {
      const video = videoRef.current;
      const segment = getSegment(index);
      if (!video || !segment) return;

      endedRef.current = false;
      segmentIndexRef.current = index;
      setCurrentSegmentIndex(index);

      const clipUrl = clipUrls[segment.clipKey];
      if (!clipUrl) return;

      const targetTime = timeInSegment ?? segment.start;
      const clampedTime = Math.max(segment.start, Math.min(targetTime, segment.end));

      isTransitioningRef.current = true;

      const needsSrcChange = video.getAttribute("data-clip-url") !== clipUrl;
      if (needsSrcChange) {
        video.src = clipUrl;
        video.setAttribute("data-clip-url", clipUrl);
        await new Promise<void>((resolve) => {
          const onLoaded = () => {
            video.removeEventListener("loadedmetadata", onLoaded);
            resolve();
          };
          video.addEventListener("loadedmetadata", onLoaded);
        });
      }

      video.currentTime = clampedTime;
      setPlayheadTime(clampedTime);
      onPlayheadChange?.(index, clampedTime);
      isTransitioningRef.current = false;
    },
    [clipUrls, getSegment, onPlayheadChange, videoRef]
  );

  const play = useCallback(async () => {
    const video = videoRef.current;
    if (!video || segments.length === 0) return;

    if (endedRef.current) {
      // Pressing play after the end restarts from the first segment.
      await seekToSegment(0);
    } else {
      await seekToSegment(segmentIndexRef.current, video.currentTime || segments[segmentIndexRef.current]?.start);
    }
    await video.play();
    updatePlaying(true);
  }, [seekToSegment, segments, updatePlaying, videoRef]);

  const pause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    updatePlaying(false);
  }, [updatePlaying, videoRef]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      void play();
    }
  }, [isPlaying, pause, play]);

  const setVolume = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(1, next));
    setVolumeState(clamped);
    setMuted(clamped === 0);
    localStorage.setItem(EDITOR_VOLUME_STORAGE_KEY, String(clamped));
    const video = videoRef.current;
    if (video) {
      video.volume = clamped;
      video.muted = clamped === 0;
    }
  }, [videoRef]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      const video = videoRef.current;
      if (video) video.muted = next;
      return next;
    });
  }, [videoRef]);

  const seekBy = useCallback(
    (deltaSeconds: number) => {
      const video = videoRef.current;
      const segment = getSegment(segmentIndexRef.current);
      if (!video || !segment) return;
      const next = Math.max(segment.start, Math.min(video.currentTime + deltaSeconds, segment.end));
      video.currentTime = next;
      setPlayheadTime(next);
      onPlayheadChange?.(segmentIndexRef.current, next);
    },
    [getSegment, onPlayheadChange, videoRef]
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.muted = muted || volume === 0;
  }, [muted, volume, videoRef]);

  const tick = useCallback(() => {
    if (isTransitioningRef.current || endedRef.current) return;

    const video = videoRef.current;
    const segment = getSegment(segmentIndexRef.current);
    if (!video || !segment) return;

    const currentTime = video.currentTime;
    setPlayheadTime(currentTime);
    onPlayheadChange?.(segmentIndexRef.current, currentTime);

    if (!isPlayingRef.current || currentTime < segment.end - END_EPSILON) return;

    const nextIndex = segmentIndexRef.current + 1;
    if (nextIndex < segments.length) {
      void seekToSegment(nextIndex).then(() => {
        if (isPlayingRef.current) void video.play();
      });
    } else {
      endedRef.current = true;
      video.pause();
      updatePlaying(false);
      setPlayheadTime(segment.end);
    }
  }, [getSegment, onPlayheadChange, seekToSegment, segments.length, updatePlaying, videoRef]);

  // Check boundaries per rendered frame (rVFC, falling back to rAF) instead of the ~4Hz timeupdate event.
  useEffect(() => {
    const video = videoRef.current as FrameVideo | null;
    if (!video || !isPlaying) return;

    let cancelled = false;
    let handle = 0;
    const useVfc = typeof video.requestVideoFrameCallback === "function";

    const loop = () => {
      if (cancelled) return;
      tick();
      handle = useVfc ? video.requestVideoFrameCallback!(loop) : requestAnimationFrame(loop);
    };
    handle = useVfc ? video.requestVideoFrameCallback!(loop) : requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      if (useVfc) video.cancelVideoFrameCallback?.(handle);
      else cancelAnimationFrame(handle);
    };
  }, [isPlaying, tick, videoRef]);

  // Keep the playhead in sync while paused and seeking (scrubbing from outside).
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTimeUpdate = () => {
      if (isPlayingRef.current || isTransitioningRef.current) return;
      setPlayheadTime(video.currentTime);
    };
    video.addEventListener("timeupdate", onTimeUpdate);
    return () => video.removeEventListener("timeupdate", onTimeUpdate);
  }, [videoRef]);

  // Re-sync the <video> element whenever the segment list changes (external system)
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (segments.length === 0) return;
    if (segmentIndexRef.current >= segments.length) {
      segmentIndexRef.current = 0;
      setCurrentSegmentIndex(0);
    }
    void seekToSegment(segmentIndexRef.current);
  }, [segments, seekToSegment]);
  /* eslint-enable react-hooks/set-state-in-effect */

  return {
    isPlaying,
    currentSegmentIndex,
    playheadTime,
    volume,
    muted,
    play,
    pause,
    togglePlay,
    toggleMute,
    setVolume,
    seekBy,
    seekToSegment,
    setPlayheadTime,
  };
}