"use client";

import { Button } from "@heroui/react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { asRoute } from "@/src/lib/routes";
import { buttonVariants } from "@heroui/styles";
import { cn } from "@/src/lib/utils";

/** The one empty state for every list: icon, one line, optional action. */
export function EmptyState({
    icon: Icon,
    title,
    action,
}: {
    icon?: LucideIcon;
    title: string;
    action?: { label: string; onPress: () => void } | { label: string; href: string };
}) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
            {Icon && <Icon size={20} strokeWidth={1.75} className="text-faint" aria-hidden />}
            <p className="text-body text-muted-foreground">{title}</p>
            {action &&
                ("href" in action ? (
                    <Link href={asRoute(action.href)} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                        {action.label}
                    </Link>
                ) : (
                    <Button variant="outline" size="sm" onPress={action.onPress}>
                        {action.label}
                    </Button>
                ))}
        </div>
    );
}
