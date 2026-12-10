"use client";

import { cn } from "@/src/lib/utils";
import { MediaPlayer, MediaProvider, type MediaPlayerInstance } from "@vidstack/react";
import { defaultLayoutIcons, DefaultVideoLayout } from "@vidstack/react/player/layouts/default";
import "@vidstack/react/player/styles/default/layouts/video.css";
import "@vidstack/react/player/styles/default/theme.css";
import { Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface VideoMeta {
    duration: number;
    width: number;
    height: number;
}

interface VideoPlayerProps {
    src: string;
    poster?: string;
    title?: string;
    /** Shown at the top edge while the player is fullscreen. */
    fullscreenStats?: { views: number; rating?: number };
    /** Pauses playback while true (e.g. a modal is open). Never starts playback by itself. */
    pauseWhen?: boolean;
    onMetadata?: (meta: VideoMeta) => void;
    className?: string;
}

/** Vidstack player themed through `--video-*` variables in globals.css. */
export function VideoPlayer({ src, poster, title, fullscreenStats, pauseWhen, onMetadata, className }: VideoPlayerProps) {
    const playerRef = useRef<MediaPlayerInstance>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        if (pauseWhen) playerRef.current?.pause();
    }, [pauseWhen]);

    useEffect(() => {
        const onFullscreen = () => setIsFullscreen(!!document.fullscreenElement);
        document.addEventListener("fullscreenchange", onFullscreen);
        return () => document.removeEventListener("fullscreenchange", onFullscreen);
    }, []);

    return (
        <MediaPlayer
            ref={playerRef}
            src={src}
            title={title}
            poster={poster}
            playsInline
            crossOrigin
            className={cn("video-player relative h-full w-full", className)}
            onLoadedMetadata={() => {
                const state = playerRef.current?.state;
                if (state) onMetadata?.({ duration: state.duration, width: state.mediaWidth, height: state.mediaHeight });
            }}
        >
            <MediaProvider />
            <DefaultVideoLayout icons={defaultLayoutIcons} />
            {isFullscreen && fullscreenStats && title ? (
                <div className="pointer-events-none absolute inset-x-0 top-0 z-50 bg-linear-to-b from-black/75 to-transparent px-4 pb-8 pt-4">
                    <p className="line-clamp-2 text-base font-semibold text-white">{title}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
                        <span>{fullscreenStats.views.toLocaleString()} views</span>
                        <span aria-hidden>·</span>
                        <Star size={14} className="text-gold" fill="currentColor" />
                        <span>{fullscreenStats.rating ? fullscreenStats.rating.toFixed(1) : "–"}</span>
                    </p>
                </div>
            ) : null}
        </MediaPlayer>
    );
}
