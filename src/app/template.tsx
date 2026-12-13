"use client";

import { DURATION, EASE } from "@/src/lib/motion";
import { motion } from "motion/react";

/** Route change: content slides in 8 px and fades. Opacity starts at .4 so server-rendered content is never blank. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0.4, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.page, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
