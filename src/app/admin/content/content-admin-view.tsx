"use client"

import { SegmentedControl } from "@/src/lib/components/ui/segmented-control";
import { MODAL_CLASSNAMES } from "@/src/lib/components/ui/form-kit";
import { queryKeys } from "@/src/lib/queries/query-keys";
import { formatDate } from "@/src/lib/utils/format";
import { Picture, PictureListItem, Quote, QuoteListItem, QuoteMessage, Video, VideoListItem } from "@/src/lib/types/types";
import {
    Button,
    Input,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    Pagination,
    useDisclosure
} from "@/src/lib/heroui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Eye, EyeOff, Search } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { getContentById, getPublishedContent, toggleVisibility } from "./actions";

type ContentType = 'video' | 'picture' | 'quote';

type PublishedPage = Awaited<ReturnType<typeof getPublishedContent>>;

export default function ContentAdminView({ initialPublished }: { initialPublished: PublishedPage }) {
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState<ContentType>("video");
    const [page, setPage] = useState(1);

    // Search/Publish by ID state
    const [searchId, setSearchId] = useState("");
    const [previewItem, setPreviewItem] = useState<Video | Picture | Quote | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [titleFilter, setTitleFilter] = useState("");

    const { data, isLoading } = useQuery({
        queryKey: queryKeys.admin.content(activeTab, page),
        queryFn: () => getPublishedContent(activeTab, page),
        initialData: activeTab === "video" && page === 1 ? initialPublished : undefined,
    });

    const allItems = data?.items || [];
    const total = data?.total || 0;

    const { isOpen: isUnpublishOpen, onOpen: onUnpublishOpen, onOpenChange: onUnpublishOpenChange } = useDisclosure();
    const [itemToUnpublish, setItemToUnpublish] = useState<{ id: string, status: boolean } | null>(null);

    const handleToggle = async (id: string, currentStatus: boolean | undefined) => {
        // If currentStatus is true, we are UNPUBLISHING. Show confirmation.
        if (currentStatus === true) {
            setItemToUnpublish({ id, status: currentStatus });
            onUnpublishOpen();
            return;
        }

        // If currentStatus is false (or undefined), we are PUBLISHING. Proceed immediately.
        await executeToggle(id, currentStatus || false);
    };

    const executeToggle = async (id: string, currentStatus: boolean) => {
        setIsPublishing(true);
        const res = await toggleVisibility(activeTab, id, !currentStatus);
        if (res.success) {
            queryClient.invalidateQueries({ queryKey: queryKeys.admin.content(activeTab, page) });
            if (previewItem?.id === id) {
                setPreviewItem({ ...previewItem, isPublic: !currentStatus });
            }
        }
        setIsPublishing(false);
    };

    const confirmUnpublish = async (onClose: () => void) => {
        if (!itemToUnpublish) return;
        await executeToggle(itemToUnpublish.id, true);
        onClose();
    };

    const handleSearch = async () => {
        if (!searchId) return;
        setIsSearching(true);
        setPreviewItem(null);
        setNotFound(false);
        try {
            const item = await getContentById(activeTab, searchId.trim());
            setPreviewItem(item);
            setNotFound(!item);
        } catch (error) {
            console.error("Search failed", error);
            setNotFound(true);
        } finally {
            setIsSearching(false);
        }
    };

    const renderQuotePreview = (quote: { messages?: QuoteMessage[] }) => {
        if (!quote.messages || quote.messages.length === 0) return "Empty Quote";
        return quote.messages.map((m) => m.message).join(" | ").substring(0, 50) + "...";
    };

    // Quotes have no title; everything else does
    const titleOf = (item: Video | Picture | Quote | VideoListItem | PictureListItem | QuoteListItem) =>
        'title' in item ? item.title : renderQuotePreview(item);

    const items = titleFilter
        ? allItems.filter((item) => titleOf(item).toLowerCase().includes(titleFilter.toLowerCase()))
        : allItems;

    return (
        <div className="w-full">
            <div className="relative z-10 px-4 pt-6 md:px-8">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="mb-1 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Publishing</h1>
                    <p className="text-sm text-muted-foreground">Choose which items are visible to guests. Everything else stays members-only.</p>
                </motion.div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Left: published list */}
                    <div className="space-y-4 lg:col-span-2">
                        <SegmentedControl
                            aria-label="Content type"
                            value={activeTab}
                            onChange={(key) => {
                                setActiveTab(key as ContentType);
                                setPage(1);
                                setPreviewItem(null);
                                setNotFound(false);
                            }}
                            items={[
                                { key: "video", label: "Videos" },
                                { key: "picture", label: "Pictures" },
                                { key: "quote", label: "Quotes" },
                            ]}
                        />

                        <div className="overflow-hidden rounded-2xl border border-border bg-card">
                            <div className="flex flex-col gap-3 border-b border-divider px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <h2 className="text-base font-semibold text-foreground">Public {activeTab}s <span className="font-normal text-muted-foreground">({total})</span></h2>
                                <Input
                                    isClearable
                                    aria-label="Filter by title"
                                    placeholder="Filter this page by title..."
                                    startContent={<Search size={16} className="text-muted-foreground" />}
                                    value={titleFilter}
                                    onValueChange={setTitleFilter}
                                    onClear={() => setTitleFilter("")}
                                    variant="bordered"
                                    className="sm:max-w-64"
                                    classNames={{ inputWrapper: "bg-muted border-border h-10 rounded-lg focus-within:border-theme-accent!" }}
                                />
                            </div>

                            {isLoading ? (
                                <div className="divide-y divide-divider">
                                    {[1, 2, 3].map((i) => <div key={i} className="h-[72px] animate-pulse bg-muted/50" />)}
                                </div>
                            ) : items.length > 0 ? (
                                <ul className="divide-y divide-divider">
                                    {items.map((item) => (
                                        <li key={item.id} className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-muted/50">
                                            <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                                                {activeTab === "quote" ? (
                                                    <div className="flex h-full items-center justify-center text-[11px] font-medium text-muted-foreground">Quote</div>
                                                ) : (
                                                    <Image src={(item as VideoListItem | PictureListItem).thumbnailUrl} alt="" fill className="object-cover" />
                                                )}
                                            </div>
                                            <div className="min-w-0 grow">
                                                <p className="truncate text-sm font-medium text-foreground">{titleOf(item)}</p>
                                                <p className="text-xs text-muted-foreground">by {item.uploadedBy?.username} · {item.publishedAt ? formatDate(item.publishedAt) : "N/A"}</p>
                                            </div>
                                            <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-medium text-success">Public</span>
                                            <Button
                                                size="sm"
                                                color="danger"
                                                variant="flat"
                                                className="rounded-lg font-medium"
                                                startContent={<EyeOff size={14} />}
                                                onPress={() => handleToggle(item.id, true)}
                                            >
                                                Unpublish
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="py-16 text-center">
                                    <p className="text-sm text-muted-foreground">{titleFilter ? "No items on this page match your filter." : "Nothing is public yet."}</p>
                                </div>
                            )}

                            {total > 20 && (
                                <div className="flex justify-center border-t border-divider p-4">
                                    <Pagination
                                        total={Math.ceil(total / 20)}
                                        page={page}
                                        onChange={setPage}
                                        color="primary"
                                        variant="flat"
                                        classNames={{
                                            cursor: "bg-accent-soft rounded-xl shadow-none",
                                            item: "rounded-xl font-medium data-[active=true]:text-theme-accent",
                                            prev: "rounded-xl",
                                            next: "rounded-xl",
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: publish by ID */}
                    <div className="lg:pt-[52px]">
                        <div className="overflow-hidden rounded-2xl border border-border bg-card">
                            <div className="border-b border-divider px-5 py-4">
                                <h2 className="text-base font-semibold text-foreground">Publish by ID</h2>
                                <p className="text-xs text-muted-foreground">Find a {activeTab} by its ID and change its visibility.</p>
                            </div>
                            <div className="space-y-4 p-5">
                                <form
                                    className="flex"
                                    onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
                                >
                                    <div className="relative min-w-0 flex-1">
                                        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
                                        <input
                                            aria-label="Item ID"
                                            placeholder="Paste an ID"
                                            value={searchId}
                                            onChange={(e) => setSearchId(e.target.value)}
                                            className="h-11 w-full rounded-l-lg border border-r-0 border-border bg-muted pl-9 pr-3 font-mono text-sm text-foreground placeholder:font-sans placeholder:text-faint focus:border-theme-accent focus:outline-none"
                                        />
                                    </div>
                                    <Button type="submit" isLoading={isSearching} isDisabled={!searchId.trim()} className="h-11 rounded-l-none rounded-r-lg bg-primary px-5 font-medium text-primary-foreground">
                                        Find
                                    </Button>
                                </form>

                                {!previewItem && !notFound && (
                                    <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                                        The result shows up here. Copy an ID from the address bar of an item page.
                                    </p>
                                )}

                                {notFound && (
                                    <p role="alert" className="rounded-xl border border-border bg-muted p-4 text-center text-sm text-muted-foreground">
                                        No {activeTab} found with that ID. Check the ID and the selected tab.
                                    </p>
                                )}

                                {previewItem && (
                                    <div className="overflow-hidden rounded-xl border border-border">
                                        <div className="relative aspect-video bg-muted">
                                            {(activeTab === "video" || activeTab === "picture") && (
                                                <Image src={(previewItem as Video | Picture).thumbnailUrl} alt="" fill className="object-cover" />
                                            )}
                                            {activeTab === "quote" && (
                                                <div className="flex h-full items-center justify-center p-4 text-center text-xs italic text-muted-foreground">
                                                    &quot;{"messages" in previewItem ? renderQuotePreview(previewItem) : ""}&quot;
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-3 p-4">
                                            <div>
                                                <p className="flex items-center gap-2 truncate text-sm font-semibold text-foreground">
                                                    <span className="truncate">{"title" in previewItem ? previewItem.title : "Quote"}</span>
                                                    {previewItem.isPublic && <span className="shrink-0 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-medium text-success">Public</span>}
                                                </p>
                                                <p className="text-xs text-muted-foreground">Uploaded by {previewItem.uploadedBy?.username}</p>
                                            </div>
                                            <Button
                                                fullWidth
                                                className={`h-11 rounded-lg font-medium ${previewItem.isPublic ? "bg-danger/10 text-danger hover:bg-danger/20" : "bg-primary text-primary-foreground"}`}
                                                startContent={previewItem.isPublic ? <EyeOff size={18} /> : <Eye size={18} />}
                                                onPress={() => handleToggle(previewItem.id, previewItem.isPublic)}
                                                isLoading={isPublishing}
                                            >
                                                {previewItem.isPublic ? "Unpublish" : "Publish"}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                {/* Unpublish Confirmation Modal */}
                <Modal
                    isOpen={isUnpublishOpen}
                    onOpenChange={onUnpublishOpenChange}
                    backdrop="blur"
                    classNames={MODAL_CLASSNAMES}
                >
                    <ModalContent>
                        {(onClose) => (
                            <>
                                <ModalHeader>Unpublish this {activeTab}?</ModalHeader>
                                <ModalBody className="py-6">
                                    <p className="text-sm text-muted-foreground">Guests will no longer see it. Members keep access and nothing is deleted.</p>
                                </ModalBody>
                                <ModalFooter>
                                    <Button variant="light" className="h-11 rounded-xl" onPress={onClose}>Cancel</Button>
                                    <Button color="danger" className="h-11 rounded-xl font-medium" onPress={() => confirmUnpublish(onClose)}>Unpublish</Button>
                                </ModalFooter>
                            </>
                        )}
                    </ModalContent>
                </Modal>
            </div>
        </div>
    );
}
