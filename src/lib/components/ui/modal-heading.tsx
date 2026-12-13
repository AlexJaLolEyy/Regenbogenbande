import type { LucideIcon } from "lucide-react";

/** Header block for admin modals: accent icon chip, title, one-line description. */
export function ModalHeading({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
    return (
        <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent-soft text-theme-accent">
                <Icon size={18} />
            </span>
            <div className="min-w-0">
                <h2 className="text-base font-semibold leading-tight text-foreground">{title}</h2>
                <p className="text-xs font-normal text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}
