"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const SkyDayBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    return (
        <div className={cn("relative flex flex-col h-full w-full overflow-hidden", className)}>
            {/* Beautiful Blue Gradient Base */}
            <div className="absolute inset-0 bg-gradient-to-b from-sky-400 via-sky-300 to-blue-200" />

            <div className="absolute inset-0 opacity-80">
                {/* Sun Glow */}
                <div className="absolute -top-[10%] -right-[10%] w-[50vw] h-[50vw] bg-white rounded-full blur-[100px] opacity-60 mix-blend-soft-light" />

                {/* Clouds (Abstract/Soft) */}
                <motion.div
                    animate={{ x: [-100, 1000] }}
                    transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
                    className="absolute top-[20%] left-[-20%] w-[400px] h-[100px] bg-white blur-[60px] opacity-40 rounded-full"
                />
                <motion.div
                    animate={{ x: [-100, 1200] }} // different speed
                    transition={{ duration: 180, delay: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute top-[40%] left-[-30%] w-[500px] h-[150px] bg-white blur-[70px] opacity-30 rounded-full"
                />
                <motion.div
                    animate={{ x: [-100, 1200] }}
                    transition={{ duration: 150, delay: 60, repeat: Infinity, ease: "linear" }}
                    className="absolute top-[10%] left-[-20%] w-[300px] h-[80px] bg-white blur-[50px] opacity-50 rounded-full"
                />
            </div>

            {/* Subtle grain for texture */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

            <div className="relative z-10 w-full h-full text-slate-800">{children}</div>
        </div>
    );
};
