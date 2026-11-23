"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const ForestLakeBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    return (
        <div className={cn("relative flex flex-col h-full w-full overflow-hidden bg-[#1a2b3c]", className)}>
            {/* Sky */}
            <div className="absolute inset-0 h-[60%] bg-gradient-to-b from-[#0f172a] via-[#1e293b] to-[#334155]" />

            {/* Stars in Sky */}
            <div className="absolute top-0 w-full h-[50%] opacity-50">
                {Array.from({ length: 20 }).map((_, i) => (
                    <div key={i} className="absolute bg-white rounded-full w-[2px] h-[2px]"
                        style={{ top: Math.random() * 80 + '%', left: Math.random() * 100 + '%' }} />
                ))}
            </div>

            {/* Mountains */}
            <div className="absolute top-[40%] left-0 w-full h-[60%] z-0">
                {/* Back Mountains */}
                <div className="absolute bottom-[30%] left-[-10%] w-[120%] h-[50%] bg-[#1e293b] rotate-0 skew-x-0 rounded-t-[50%] scale-x-150"
                    style={{ clipPath: 'polygon(0% 100%, 20% 40%, 40% 90%, 60% 30%, 80% 80%, 100% 100%)' }} />
                {/* Front Mountains */}
                <div className="absolute bottom-[20%] left-[-20%] w-[140%] h-[40%] bg-[#0f172a] opacity-80"
                    style={{ clipPath: 'polygon(0% 100%, 15% 30%, 35% 80%, 50% 20%, 75% 90%, 100% 100%)' }} />
            </div>

            {/* Forest (Trees Silhouette) */}
            <div className="absolute bottom-[35%] w-full h-[15%] flex items-end justify-center z-10 gap-1 opacity-90">
                {Array.from({ length: 50 }).map((_, i) => (
                    <div key={i}
                        className="w-4 bg-[#020617]"
                        style={{
                            height: Math.random() * 60 + 40 + '%',
                            clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'
                        }}
                    />
                ))}
            </div>

            {/* Lake / Water Reflection */}
            <div className="absolute bottom-0 w-full h-[35%] bg-gradient-to-b from-[#0f172a] to-[#020617] z-20">
                {/* Reflection Blur */}
                <div className="absolute top-0 w-full h-full bg-gradient-to-b from-[#1e293b] to-transparent opacity-20 blur-sm" />
                {/* Water Ripples */}
                <motion.div
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent"
                />
            </div>

            <div className="relative z-30 w-full h-full">{children}</div>
        </div>
    );
};
