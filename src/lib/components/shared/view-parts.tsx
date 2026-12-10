"use client";

import { asRoute } from "@/src/lib/routes";
import { cn } from "@/src/lib/utils";
import { addToast, Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, Tooltip, useDisclosure } from "@/src/lib/heroui";
import { ArrowLeft, MoreVertical, Pencil, Share2, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { ConfirmDeleteModal } from "../ui/confirm-delete-modal";
import { useDeleteContent } from "../ui/delete-button";
import { PageShell } from "../ui/page-shell";

const LIST_LABELS: Record<string, string> = {
    "/videos": "Videos",
    "/pictures": "Pictures",
    "/quotes": "Quotes",
};

/**
 * Page wrapper shared by all three detail views: slim back row, then a split layout.
 * Mobile order: stage, panel, below. Desktop: stage + below on the left, sticky panel on the right.
 * Esc goes back to the list.
 */
export const ViewPage = ({
    backHref,
    title,
    stage,
    panel,
    below,
    children,
}: {
    backHref: string;
    title: string;
    stage: React.ReactNode;
    panel: React.ReactNode;
    below?: React.ReactNode;
    /** Modals and other out-of-flow elements. */
    children?: React.ReactNode;
}) => {
    const router = useRouter();
    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape" || e.defaultPrevented) return;
            const el = e.target as HTMLElement | null;
            if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
            // Let open dialogs / menus handle Esc themselves.
            if (document.querySelector('[role="dialog"], [role="menu"], [role="listbox"]')) return;
            router.push(asRoute(backHref));
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [router, backHref]);

    const listLabel = LIST_LABELS[backHref] ?? "Back";

    return (
        <PageShell variant="scroll">
            <div className="w-full px-4 pb-8 pt-4 md:px-8">
                <div className="mx-auto max-w-450">
                    <div className="mb-4 flex h-10 items-center gap-3">
                        <Tooltip content="Back">
                            <Link
                                href={asRoute(backHref)}
                                aria-label={`Back to ${listLabel}`}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 outline-theme-accent"
                            >
                                <ArrowLeft size={16} />
                            </Link>
                        </Tooltip>
                        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                            <Link href={asRoute(backHref)} className="shrink-0 transition-colors hover:text-foreground">
                                {listLabel}
                            </Link>
                            <span aria-hidden>/</span>
                            <span className="truncate text-foreground">{title}</span>
                        </nav>
                        <kbd className="ml-auto hidden rounded border border-border px-1.5 py-0.5 text-[11px] text-faint md:inline">Esc</kbd>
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
            "group relative w-full overflow-hidden rounded-2xl border border-border bg-card",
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
}: {
    type: "video" | "picture" | "quote";
    id: string;
    ownerId: string;
    title: string;
    onRate: () => void;
    className?: string;
}) => {
    const handleShare = async () => {
        await navigator.clipboard.writeText(window.location.href);
        addToast({ title: "Link copied", color: "success" });
    };
    const plural = `${type}s`;
    const label = type.charAt(0).toUpperCase() + type.slice(1);
    const deleteModal = useDisclosure();
    const { allowed: canRemove, isDeleting, remove } = useDeleteContent({ id, type, ownerId, redirectUrl: `/${plural}` });

    const buttonClass = "h-9 rounded-lg border border-border bg-transparent px-3 font-medium text-foreground hover:bg-muted";

    return (
        <div className={cn("flex items-center gap-2", className)}>
            <Button
                size="sm"
                variant="bordered"
                className={cn(buttonClass, "flex-1")}
                startContent={<Star size={16} className="text-gold" />}
                onPress={onRate}
            >
                Rate
            </Button>
            <Button
                size="sm"
                variant="bordered"
                className={cn(buttonClass, "flex-1")}
                startContent={<Share2 size={16} />}
                onPress={handleShare}
            >
                Share
            </Button>
            <Dropdown placement="bottom-end">
                <DropdownTrigger>
                    <Button isIconOnly size="sm" variant="bordered" className={cn(buttonClass, "w-9 min-w-9 px-0 text-muted-foreground")} aria-label="More actions">
                        <MoreVertical size={16} />
                    </Button>
                </DropdownTrigger>
                <DropdownMenu
                    aria-label="Actions"
                    className="p-2"
                    onAction={(key) => {
                        if (key === "delete") deleteModal.onOpen();
                    }}
                >
                    {[
                        <DropdownItem key="edit" href={asRoute(`/${plural}/${id}/edit`)} as={Link} startContent={<Pencil size={14} />}>
                            Edit {label}
                        </DropdownItem>,
                        ...(canRemove
                            ? [
                                <DropdownItem key="delete" color="danger" className="text-danger" startContent={<Trash2 size={14} />}>
                                    Delete {label}
                                </DropdownItem>,
                            ]
                            : []),
                    ]}
                </DropdownMenu>
            </Dropdown>
            {/* Rendered outside the Dropdown so it survives the menu closing */}
            <ConfirmDeleteModal
                isOpen={deleteModal.isOpen}
                onOpenChange={deleteModal.onOpenChange}
                title={`Delete ${type}?`}
                description={`Delete "${title}"? This removes it for everyone and cannot be undone.`}
                onConfirm={remove}
                isLoading={isDeleting}
            />
        </div>
    );
};
