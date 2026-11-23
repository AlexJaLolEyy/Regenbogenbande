"use client";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const GalaxyThemeV2Background = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    // Generate static star field
    const stars = mounted ? Array.from({ length: 100 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100 + "%",
        top: Math.random() * 100 + "%",
        opacity: Math.random() * 0.8 + 0.2, // brighter stars
        size: Math.random() * 2 + 1 + "px",
        animationDelay: Math.random() * 5 + "s"
    })) : [];

    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#020205] overflow-hidden", className)}>
            {/* Deep Space Base */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#1a0b2e] via-[#050510] to-[#000000]" />

            {/* Nebula Overlay (Moderate Mix) */}
            <div className="absolute inset-0 opacity-40 mix-blend-screen">
                <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-purple-900/40 via-blue-900/20 to-transparent blur-[120px]"
                />
                <motion.div
                    animate={{ scale: [1.1, 1, 1.1], opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-0 right-0 w-[80%] h-[80%] bg-gradient-to-tl from-pink-900/30 via-transparent to-transparent blur-[100px]"
                />
            </div>

            {/* Milky Way Band */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-50">
                <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent rotate-45 blur-[80px]" />
            </div>

            {/* Star Field */}
            <div className="absolute inset-0">
                {stars.map(star => (
                    <motion.div
                        key={star.id}
                        animate={{ opacity: [star.opacity, 0.2, star.opacity] }}
                        transition={{ duration: 3, repeat: Infinity, delay: parseFloat(star.animationDelay), ease: "easeInOut" }}
                        className="absolute bg-white rounded-full shadow-[0_0_2px_rgba(255,255,255,0.8)]"
                        style={{
                            left: star.left,
                            top: star.top,
                            width: star.size,
                            height: star.size
                        }}
                    />
                ))}
            </div>

            {/* Planet 1 (Gas Giant) */}
            <motion.div
                animate={{ y: [-15, 15, -15] }}
                transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[15%] right-[10%] w-[140px] h-[140px] rounded-full z-10"
                style={{
                    background: 'radial-gradient(circle at 30% 30%, rgba(255,200,150,0.9) 0%, rgba(200,100,50,1) 40%, rgba(80,40,10,1) 100%)',
                    boxShadow: '0 0 50px rgba(255,150,50,0.4), inset -30px -30px 60px rgba(0,0,0,0.8)'
                }}
            />

            {/* Planet 2 (Blue Moon) */}
            <motion.div
                animate={{ x: [0, -30, 0] }}
                transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-[20%] left-[15%] w-[80px] h-[80px] rounded-full z-10 opacity-80"
                style={{
                    background: 'linear-gradient(135deg, #e0e7ff 0%, #4338ca 100%)',
                    boxShadow: '0 0 30px rgba(99, 102, 241, 0.5), inset -10px -10px 20px rgba(0,0,0,0.9)'
                }}
            />

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
