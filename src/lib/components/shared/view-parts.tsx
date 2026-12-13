"use client";

import { toast } from "@heroui/react";
import { asRoute } from "@/src/lib/routes";
import { cn } from "@/src/lib/utils";
import { Button } from "@/src/lib/heroui";
import { Dropdown, Label, useOverlayState } from "@heroui/react";
import { MoreHorizontal, Pencil, Share2, Star, Trash2, type LucideIcon } from "lucide-react";
import type { PageCrumb } from "../ui/page-header";
import { useRouter } from "next/navigation";
import React from "react";
import { ConfirmDeleteModal } from "../ui/confirm-delete-modal";
import { useDeleteContent } from "../ui/delete-button";
import { PageHeader } from "../ui/page-header";
import { PageShell } from "../ui/page-shell";

/** Esc returns to the list unless a dialog or text field has focus. */
export function useDetailEscape(backHref: string) {
    const router = useRouter();
    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape" || e.defaultPrevented) return;
            const el = e.target as HTMLElement | null;
            if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
            if (document.querySelector('[role="dialog"], [role="menu"], [role="listbox"]')) return;
            router.push(asRoute(backHref));
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [router, backHref]);
}

/**
 * Page wrapper shared by picture and quote detail views: header, then a split layout.
 * Mobile order: stage, panel, below. Desktop: stage + below on the left, sticky panel on the right.
 */
export const ViewPage = ({
    backHref,
    title,
    icon,
    subtitle,
    crumbs,
    stage,
    panel,
    below,
    children,
}: {
    backHref: string;
    title: string;
    icon: LucideIcon;
    subtitle?: string;
    crumbs?: PageCrumb[];
    stage: React.ReactNode;
    panel: React.ReactNode;
    below?: React.ReactNode;
    /** Modals and other out-of-flow elements. */
    children?: React.ReactNode;
}) => {
    useDetailEscape(backHref);

    return (
        <PageShell variant="scroll">
            <div className="w-full pb-8">
                <div className="mx-auto max-w-450">
                    <div className="mb-6 flex items-start gap-3">
                        <PageHeader backHref={backHref} icon={icon} title={title} subtitle={subtitle} crumbs={crumbs} className="min-w-0 flex-1" />
                        <kbd className="mt-2 hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-caption text-faint md:inline">Esc</kbd>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">
                        <div className="min-w-0 lg:col-start-1 lg:row-start-1">{stage}</div>
                        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">{panel}</div>
                        <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">{below}</div>
                    </div>
                </div>
            </div>
            {children}
        </PageShell>
    );
};

/** Media/stage surface (player, image, chat). */
export const Stage = ({ className, children }: { className?: string; children: React.ReactNode }) => (
    <div
        className={cn(
            "group relative w-full overflow-hidden rounded-lg border border-border bg-card",
            className
        )}
    >
        {children}
    </div>
);

/** Rate / Share / overflow (Edit, Delete). All controls share one size. */
export const ActionBar = ({
    type,
    id,
    ownerId,
    title,
    onRate,
    className,
    compact,
}: {
    type: "video" | "picture" | "quote";
    id: string;
    ownerId: string;
    title: string;
    onRate: () => void;
    className?: string;
    /** Tighter action row for the video detail title bar. */
    compact?: boolean;
}) => {
    const handleShare = async () => {
        await navigator.clipboard.writeText(window.location.href);
        toast("Link copied", { variant: "success" });
    };
    const plural = `${type}s`;
    const label = type.charAt(0).toUpperCase() + type.slice(1);
    const router = useRouter();
    const deleteModal = useOverlayState();
    const { allowed: canRemove, isDeleting, remove } = useDeleteContent({ id, type, ownerId, redirectUrl: `/${plural}` });

    const buttonClass = "h-9 rounded-lg border border-border bg-transparent px-3 font-medium text-foreground hover:bg-default";

    return (
        <div className={cn("flex items-center gap-2", className)}>
            <Button
                size="sm"
                variant="bordered"
                className={cn(buttonClass, !compact && "flex-1")}
                startContent={<Star size={16} className="text-gold" />}
                onPress={onRate}
            >
                Rate
            </Button>
            <Button
                size="sm"
                variant="bordered"
                className={cn(buttonClass, !compact && "flex-1")}
                startContent={<Share2 size={16} />}
                onPress={handleShare}
            >
                Share
            </Button>
            <Dropdown>
                    <Button isIconOnly size="sm" variant="bordered" className={cn(buttonClass, "w-9 min-w-9 px-0 text-muted-foreground")} aria-label="More actions">
                        <MoreHorizontal size={16} />
                    </Button>
                <Dropdown.Popover placement="bottom end" className="min-w-44">
                    <Dropdown.Menu
                        aria-label="Actions"
                        onAction={(key) => {
                            if (key === "edit") router.push(asRoute(`/${plural}/${id}/edit`));
                            if (key === "delete") deleteModal.open();
                        }}
                    >
                        <Dropdown.Item id="edit" textValue={`Edit ${label}`}>
                            <Pencil size={14} className="shrink-0 text-muted" />
                            <Label>Edit {label}</Label>
                        </Dropdown.Item>
                        {canRemove ? (
                            <Dropdown.Item id="delete" textValue={`Delete ${label}`} variant="danger">
                                <Trash2 size={14} className="shrink-0 text-danger" />
                                <Label>Delete {label}</Label>
                            </Dropdown.Item>
                        ) : null}
                    </Dropdown.Menu>
                </Dropdown.Popover>
            </Dropdown>
            {/* Rendered outside the Dropdown so it survives the menu closing */}
            <ConfirmDeleteModal
                isOpen={deleteModal.isOpen}
                onOpenChange={deleteModal.setOpen}
                title={`Delete ${type}?`}
                description={`Delete "${title}"? This removes it for everyone and cannot be undone.`}
                onConfirm={remove}
                isLoading={isDeleting}
            />
        </div>
    );
};
