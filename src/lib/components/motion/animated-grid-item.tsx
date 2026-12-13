"use client";

import { DURATION, EASE } from "@/src/lib/motion";
import { motion } from "motion/react";
import { ReactNode } from "react";

interface AnimatedGridItemProps {
    children: ReactNode;
    delay?: number;
    className?: string;
    /** When false, skip entrance motion (keeps the same wrapper to avoid remount flicker). */
    fromHidden?: boolean;
}

export function AnimatedGridItem({ children, delay = 0, className, fromHidden = true }: AnimatedGridItemProps) {
    return (
        <motion.div
            initial={fromHidden ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.slow, delay: fromHidden ? delay : 0, ease: EASE }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function AnimatedMasonryItem({ children, delay = 0, className, fromHidden = true }: AnimatedGridItemProps) {
    return (
        <motion.div
            initial={fromHidden ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: DURATION.slow,
                delay: fromHidden ? delay : 0,
                ease: EASE,
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function AnimatedSlideUpItem({ children, delay = 0, className }: AnimatedGridItemProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
