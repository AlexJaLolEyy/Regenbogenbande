import { cn } from "@/src/lib/utils";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import React from "react";

interface StatTileProps {
    label: string;
    value: React.ReactNode;
    /** Small secondary line, e.g. "12 videos · 3 pictures". */
    hint?: React.ReactNode;
    /** Percentage change versus the previous period. null/undefined hides it. */
    delta?: number | null;
    /** CSS color for the value (token, e.g. "var(--chart-2)"). */
    color?: string;
    /** Icon shown in an accent-tinted chip. */
    icon?: LucideIcon;
    className?: string;
}

export const StatTile = ({ label, value, hint, delta, color, className }: StatTileProps) => (
    <div className={cn("flex flex-col rounded-lg border border-border bg-card p-5", className)}>
        <p className="mb-1 text-meta text-muted-foreground">{label}</p>
        <p className="text-h1 font-semibold tabular-nums" style={color ? { color } : undefined}>
            {value}
        </p>
        <div className="mt-1 flex items-center gap-2 text-meta text-muted-foreground">
            {delta != null && (
                <span
                    className={cn(
                        "inline-flex items-center gap-0.5 font-medium",
                        delta >= 0 ? "text-success" : "text-danger"
                    )}
                >
                    {delta >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {Math.abs(delta).toFixed(0)}%
                </span>
            )}
            {hint && <span>{hint}</span>}
        </div>
    </div>
);
