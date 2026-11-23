"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const VividDotsBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-zinc-950 overflow-hidden", className)}>
            <div className="absolute inset-0">
                {/* 6 Vivid Colored Dots with different animations */}
                <motion.div
                    animate={{ x: [-50, 50, -50], y: [-30, 30, -30], scale: [1, 1.3, 1] }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[10%] left-[10%] w-[30vw] h-[30vw] bg-purple-600/30 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{ x: [30, -30, 30], y: [50, -50, 50], scale: [1.3, 1, 1.3] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[20%] right-[15%] w-[40vw] h-[40vw] bg-blue-600/20 rounded-full blur-[130px]"
                />
                <motion.div
                    animate={{ x: [-20, 20, -20], y: [-40, 40, -40] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[10%] left-[20%] w-[35vw] h-[35vw] bg-pink-600/20 rounded-full blur-[100px]"
                />

                {/* New Vivid Colors */}
                <motion.div
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
                    transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[20%] right-[10%] w-[25vw] h-[25vw] bg-green-500/20 rounded-full blur-[110px]"
                />
                <motion.div
                    animate={{ x: [50, -50, 50], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[40%] left-[40%] w-[30vw] h-[30vw] bg-yellow-500/10 rounded-full blur-[140px]"
                />
                <motion.div
                    animate={{ scale: [1.1, 1, 1.1] }}
                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -top-[5%] left-[50%] w-[20vw] h-[20vw] bg-cyan-500/20 rounded-full blur-[90px]"
                />
            </div>
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
