"use client";

import { cn } from "@/src/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import { asRoute } from "@/src/lib/routes";
import Link from "next/link";
import { useId } from "react";

export interface SegmentedItem {
    key: string;
    label: React.ReactNode;
    /** Link variant: renders a Link instead of a button. */
    href?: string;
}

interface SegmentedControlProps {
    items: SegmentedItem[];
    value: string;
    onChange?: (key: string) => void;
    "aria-label"?: string;
    className?: string;
}

/**
 * Shared switch used for tabs and range pickers. Selected = inverted
 * (foreground on background), hover = soft foreground tint.
 */
export function SegmentedControl({ items, value, onChange, className, ...rest }: SegmentedControlProps) {
    const id = useId();
    const reduce = useReducedMotion();

    return (
        <div
            role={items.some((i) => i.href) ? undefined : "tablist"}
            aria-label={rest["aria-label"]}
            className={cn("inline-flex flex-wrap gap-1 rounded-xl bg-default p-1", className)}
        >
            {items.map((item) => {
                const active = item.key === value;
                const cls = cn(
                    "relative rounded-lg px-4 py-1.5 text-sm transition-colors focus-visible:outline-2 outline-theme-accent",
                    active ? "font-medium text-background" : "text-muted-foreground hover:bg-foreground/8 hover:text-foreground"
                );
                const pill = active && (
                    <motion.span
                        layoutId={`seg-${id}`}
                        className="absolute inset-0 rounded-lg bg-foreground"
                        transition={reduce ? { duration: 0 } : { type: "spring", damping: 30, stiffness: 400 }}
                    />
                );
                const label = <span className="relative">{item.label}</span>;
                return item.href ? (
                    <Link key={item.key} href={asRoute(item.href)} className={cls} aria-current={active ? "page" : undefined}>
                        {pill}
                        {label}
                    </Link>
                ) : (
                    <button key={item.key} type="button" role="tab" aria-selected={active} onClick={() => onChange?.(item.key)} className={cls}>
                        {pill}
                        {label}
                    </button>
                );
            })}
        </div>
    );
}
