"use client";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const ShootingStarsBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    if (!mounted) return <div className="bg-[#030308] h-full w-full">{children}</div>;

    // Shooting Stars Logic - Alive Pattern
    // Less frequent (higher max delay), spread across top and bottom mostly but some middle
    const shootingStars = Array.from({ length: 8 }).map((_, i) => ({
        id: i,
        xStart: Math.random() * 120 - 10 + "%",
        yStart: Math.random() * 120 - 10 + "%",
        delay: Math.random() * 20 + 5, // Slower frequency (5s to 25s wait)
        duration: Math.random() * 2 + 1,
        scale: Math.random() * 0.6 + 0.4,
        angle: Math.random() * 10 + 30 // 30 to 40 degrees
    }));

    // Static Stars
    const staticStars = Array.from({ length: 70 }).map((_, i) => ({
        id: i + 100,
        left: Math.random() * 100 + "%",
        top: Math.random() * 100 + "%",
        opacity: Math.random() * 0.7 + 0.1,
        size: Math.random() * 2 + 1 + "px"
    }));

    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#030308] overflow-hidden", className)}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_var(--tw-gradient-stops))] from-[#0f172a] via-[#020617] to-[#000000]" />

            <div className="absolute inset-0">
                {/* Static backdrop */}
                {staticStars.map(star => (
                    <div
                        key={star.id}
                        className="absolute bg-white rounded-full transition-opacity duration-[3000ms]"
                        style={{
                            left: star.left,
                            top: star.top,
                            opacity: star.opacity,
                            width: star.size,
                            height: star.size
                        }}
                    />
                ))}

                {/* Shooting Stars */}
                {shootingStars.map(star => (
                    <motion.div
                        key={star.id}
                        initial={{ x: star.xStart, y: star.yStart, opacity: 0, scale: 0 }}
                        animate={{
                            x: `calc(${String(star.xStart)} + 150vh)`,
                            y: `calc(${String(star.yStart)} + 100vh)`,
                            opacity: [0, 1, 1, 0],
                            scale: [star.scale, star.scale, star.scale * 0.5],
                        }}
                        transition={{
                            duration: star.duration,
                            repeat: Infinity,
                            repeatDelay: Math.random() * 15 + 10, // Long variable pauses
                            delay: star.delay,
                            ease: "linear"
                        }}
                        className="absolute w-[250px] h-[1px] bg-gradient-to-l from-white via-cyan-200 to-transparent shadow-[0_0_20px_rgba(255,255,255,0.8)]"
                        style={{ rotate: `${star.angle}deg` }}
                    />
                ))}
            </div>
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
