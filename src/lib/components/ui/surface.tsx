import { cn } from "@/src/lib/utils";
import React from "react";

/** Flat card surface: opaque token fill and a 1px border. Depth comes from surface steps, not blur or shadow. */
export const Surface = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className, children, ...props }, ref) => (
        <div ref={ref} className={cn("rounded-lg border border-border bg-card p-4 text-card-foreground dark:border-transparent", className)} {...props}>
            {children}
        </div>
    )
);
Surface.displayName = "Surface";
