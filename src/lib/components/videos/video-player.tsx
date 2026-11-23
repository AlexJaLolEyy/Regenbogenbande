"use client";

import { cn } from "@/src/lib/utils";
import { MediaPlayer, MediaProvider, type MediaPlayerInstance } from "@vidstack/react";
import { defaultLayoutIcons, DefaultVideoLayout } from "@vidstack/react/player/layouts/default";
import "@vidstack/react/player/styles/default/layouts/video.css";
import "@vidstack/react/player/styles/default/theme.css";
import { useEffect, useRef } from "react";

export interface VideoMeta {
    duration: number;
    width: number;
    height: number;
}

interface VideoPlayerProps {
    src: string;
    poster?: string;
    title?: string;
    /** Pauses playback while true (e.g. a modal is open). Never starts playback by itself. */
    pauseWhen?: boolean;
    onMetadata?: (meta: VideoMeta) => void;
    className?: string;
}

/** Vidstack player themed through `--video-*` variables in globals.css. */
export function VideoPlayer({ src, poster, title, pauseWhen, onMetadata, className }: VideoPlayerProps) {
    const playerRef = useRef<MediaPlayerInstance>(null);

    useEffect(() => {
        if (pauseWhen) playerRef.current?.pause();
    }, [pauseWhen]);

    return (
        <MediaPlayer
            ref={playerRef}
            src={src}
            title={title}
            poster={poster}
            playsInline
            crossOrigin
            className={cn("video-player h-full w-full", className)}
            onLoadedMetadata={() => {
                const state = playerRef.current?.state;
                if (state) onMetadata?.({ duration: state.duration, width: state.mediaWidth, height: state.mediaHeight });
            }}
        >
            <MediaProvider />
            <DefaultVideoLayout icons={defaultLayoutIcons} />
        </MediaPlayer>
    );
}
