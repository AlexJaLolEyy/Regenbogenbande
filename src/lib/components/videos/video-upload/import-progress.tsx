import { Check } from "lucide-react";

const STEPS = ["Fetching clip", "Reading metadata", "Ready"];

/** Small stepped progress ring for the Medal import. `step` is 0-based; step === STEPS.length means done. */
export function ImportProgress({ step }: { step: number }) {
  const total = STEPS.length;
  const fraction = Math.min(step, total) / total;
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const done = step >= total;

  return (
    <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
      <div className="relative h-14 w-14">
        <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90">
          <circle cx="24" cy="24" r={radius} fill="none" strokeWidth="3" className="stroke-default" />
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - Math.max(fraction, 0.08))}
            className={`stroke-theme-accent transition-[stroke-dashoffset] duration-200 ${done ? "" : "animate-pulse"}`}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-foreground">
          {done ? <Check size={18} /> : `${Math.min(step + 1, total)}/${total}`}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{STEPS[Math.min(step, total - 1)]}</p>
    </div>
  );
}
