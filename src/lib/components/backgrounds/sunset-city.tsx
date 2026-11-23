"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const SunsetCityBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    return (
        <div className={cn("relative flex flex-col h-full w-full overflow-hidden bg-[#2a1b1b]", className)}>
            {/* Sunset Gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-purple-900 via-orange-700 to-yellow-600 h-[80%]" />

            {/* Sun */}
            <div className="absolute bottom-[30%] left-[50%] -translate-x-1/2 w-[30vh] h-[30vh] bg-gradient-to-t from-orange-400 to-yellow-300 rounded-full blur-[2px] shadow-[0_0_50px_rgba(255,165,0,0.6)]" />

            {/* Clouds */}
            <div className="absolute top-[20%] w-full h-full opacity-30">
                <motion.div
                    animate={{ x: [-20, 20, -20] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[10%] left-[20%] w-[300px] h-[40px] bg-purple-900 rounded-full blur-[10px]"
                />
                <motion.div
                    animate={{ x: [20, -20, 20] }}
                    transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[25%] right-[20%] w-[400px] h-[50px] bg-orange-900 rounded-full blur-[15px]"
                />
            </div>

            {/* City/Mountain Silhouette */}
            <div className="absolute bottom-0 w-full h-[30%] bg-[#0f0505] z-10"
                style={{
                    clipPath: 'polygon(0% 100%, 0% 40%, 5% 45%, 10% 30%, 15% 45%, 20% 50%, 25% 40%, 30% 60%, 40% 30%, 50% 50%, 60% 20%, 70% 50%, 80% 40%, 90% 60%, 100% 30%, 100% 100%)'
                }}
            ></div>

            {/* Grain Overlay */}
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

            <div className="relative z-20 w-full h-full text-white/90 shadow-black drop-shadow-md">{children}</div>
        </div>
    );
};
