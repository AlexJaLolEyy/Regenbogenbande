"use client"

import { queryKeys } from "@/src/lib/queries/query-keys";
import { FIELD_INPUT } from "@/src/lib/components/ui/form-kit";
import { ModalHeading } from "@/src/lib/components/ui/modal-heading";
import { cn } from "@/src/lib/utils";
import { CategoryBadge } from "@/src/lib/components/ui/category-badge";
import { Dropdown, Label, Modal, useOverlayState } from "@heroui/react";
import { Button, Input } from "@/src/lib/heroui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ListPanel } from "@/src/lib/components/ui/media-card";
import { AdminCategoriesSkeleton } from "@/src/lib/components/ui/admin-skeletons";
import { PageHeader } from "@/src/lib/components/ui/page-header";
import { PageShell } from "@/src/lib/components/ui/page-shell";
import { ArrowUpRight, ChevronDown, Edit2, ImagePlus, MoreVertical, Plus, Search, Tags, Trash2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { CategoryWithCounts as Category } from "@/src/lib/db/selects/categories";
import { createCategory, editCategory, fetchCategories, removeCategory } from "./actions";

export default function CategoriesAdminView({ initialCategories }: { initialCategories: Category[] }) {
    const queryClient = useQueryClient();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { isOpen, open: onOpen, setOpen: onOpenChange } = useOverlayState();
    const { isOpen: isDeleteOpen, open: onDeleteOpen, setOpen: onDeleteOpenChange } = useOverlayState();

    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
    const [name, setName] = useState("");
    const [iconUrl, setIconUrl] = useState("");
    const [error, setError] = useState("");
    const [deleteError, setDeleteError] = useState("");

    // Search with Debounce
    const [filterValue, setFilterValue] = useState("");
    const [debouncedFilterValue, setDebouncedFilterValue] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedFilterValue(filterValue);
        }, 500);
        return () => clearTimeout(timer);
    }, [filterValue]);

    const { data: categories = [], isLoading } = useQuery({
        queryKey: queryKeys.categories.all,
        queryFn: fetchCategories,
        initialData: initialCategories,
    });

    const filteredCategories = useMemo(() => {
        if (!debouncedFilterValue) return categories;
        return categories.filter((cat) =>
            cat.name.toLowerCase().includes(debouncedFilterValue.toLowerCase()) ||
            cat.id.toLowerCase().includes(debouncedFilterValue.toLowerCase())
        );
    }, [categories, debouncedFilterValue]);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState("");

    const handleOpenAdd = () => {
        setEditingCategory(null);
        setName("");
        setIconUrl("");
        setSelectedFile(null);
        setPreviewUrl("");
        setShowUrl(false);
        setError("");
        onOpen();
    };

    const handleOpenEdit = (category: Category) => {
        setEditingCategory(category);
        setName(category.name);
        setIconUrl(category.iconUrl || "");
        setSelectedFile(null);
        setPreviewUrl(category.iconUrl || "");
        setShowUrl(false);
        setError("");
        onOpen();
    };

    const [isDragging, setIsDragging] = useState(false);
    const [showUrl, setShowUrl] = useState(false);

    const pickFile = (file: File) => {
        if (!file.type.startsWith("image/")) {
            setError("Please choose an image file");
            return;
        }
        setError("");
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) pickFile(file);
    };

    const handleSave = async (onClose: () => void) => {
        if (!name) {
            setError("Name is required");
            return;
        }

        setIsSubmitting(true);
        setError("");

        let finalIconUrl = iconUrl;

        // If a new file is selected, upload it first
        if (selectedFile) {
            const formData = new FormData();
            formData.append("icon", selectedFile);
            formData.append("name", name);

            try {
                const uploadRes = await fetch("/api/categories/upload", {
                    method: "POST",
                    body: formData,
                });
                const uploadData = await uploadRes.json();
                if (uploadData.url) {
                    finalIconUrl = uploadData.url;
                } else {
                    setError("Icon upload failed");
                    setIsSubmitting(false);
                    return;
                }
            } catch (err) {
                setError("Icon upload failed");
                setIsSubmitting(false);
                return;
            }
        }

        const res = editingCategory
            ? await editCategory(editingCategory.id, name, finalIconUrl)
            : await createCategory(name, finalIconUrl);

        if (res.success) {
            await queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
            onClose();
        } else {
            setError(res.error || "Something went wrong");
        }
        setIsSubmitting(false);
    };

    const handleDelete = async (onClose: () => void) => {
        if (!categoryToDelete) return;
        setIsSubmitting(true);
        const res = await removeCategory(categoryToDelete.id);
        if (res.success) {
            await queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
            onClose();
        } else {
            setDeleteError(res.error || "Failed to delete");
        }
        setIsSubmitting(false);
    };

    const openDelete = (category: Category) => {
        setCategoryToDelete(category);
        setDeleteError("");
        onDeleteOpen();
    };

    const blocked = !!categoryToDelete && (categoryToDelete.videoCount > 0 || categoryToDelete.pictureCount > 0);

    const usage = (c: Category) => {
        const parts = [
            `${c.videoCount} ${c.videoCount === 1 ? "video" : "videos"}`,
            `${c.pictureCount} ${c.pictureCount === 1 ? "picture" : "pictures"}`,
        ];
        return parts.join(" · ");
    };

    return (
        <PageShell variant="default" className="mx-auto w-full max-w-350">
                <PageHeader
                    icon={Tags}
                    title="Categories"
                    subtitle="Group videos and pictures. Quotes do not use categories."
                    actions={
                        <Button
                            className="h-9 rounded-xl bg-foreground px-3.5 text-sm font-medium text-background hover:opacity-90"
                            startContent={<Plus size={16} />}
                            onPress={handleOpenAdd}
                        >
                            Add category
                        </Button>
                    }
                />

                <div className="shrink-0">
                    <Input
                        isClearable
                        className="w-full sm:max-w-sm"
                        placeholder="Search categories..."
                        aria-label="Search categories"
                        startContent={<Search size={16} className="text-muted-foreground" />}
                        value={filterValue}
                        onClear={() => setFilterValue("")}
                        onValueChange={setFilterValue}
                        variant="bordered"
                        classNames={{ inputWrapper: "bg-default border-border hover:border-foreground/30 focus-within:border-theme-accent! rounded-xl" }}
                    />
                </div>

                <div className="flex min-h-0 flex-1 flex-col">
                <ListPanel edgeFade>
                {isLoading ? (
                    <AdminCategoriesSkeleton />
                ) : filteredCategories.length === 0 ? (
                    <p className="py-16 text-center text-sm text-muted-foreground">No categories found.</p>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.15 }}
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
                    >
                        {filteredCategories.map((category) => (
                            <div key={category.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card/70 p-4 shadow-sm backdrop-blur-md transition-colors hover:border-foreground/20">
                                <div className="flex items-start gap-4">
                                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-default text-lg font-semibold uppercase text-muted-foreground">
                                        {category.iconUrl ? (
                                            <Image src={category.iconUrl} alt="" fill className="object-cover" />
                                        ) : (
                                            category.name[0]
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-base font-semibold text-foreground">{category.name}</p>
                                        <p className="text-sm text-muted-foreground">{usage(category)}</p>
                                    </div>
                                    <Dropdown>
                                            <Button isIconOnly size="sm" variant="light" aria-label={`Actions for ${category.name}`} className="rounded-xl text-muted-foreground">
                                                <MoreVertical size={16} />
                                            </Button>
                                        <Dropdown.Popover placement="bottom end" className="min-w-36">
                                            <Dropdown.Menu
                                                aria-label="Category actions"
                                                onAction={(key) => {
                                                    if (key === "edit") handleOpenEdit(category);
                                                    if (key === "delete") openDelete(category);
                                                }}
                                            >
                                                <Dropdown.Item id="edit" textValue="Edit">
                                                    <Edit2 size={14} className="shrink-0 text-muted" />
                                                    <Label>Edit</Label>
                                                </Dropdown.Item>
                                                <Dropdown.Item id="delete" textValue="Delete" variant="danger">
                                                    <Trash2 size={14} className="shrink-0 text-danger" />
                                                    <Label>Delete</Label>
                                                </Dropdown.Item>
                                            </Dropdown.Menu>
                                        </Dropdown.Popover>
                                    </Dropdown>
                                </div>
                                <Link
                                    href={`/${category.videoCount === 0 && category.pictureCount > 0 ? "pictures" : "videos"}?category=${category.id}`}
                                    className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-theme-accent focus-visible:outline-2 outline-theme-accent"
                                >
                                    View items
                                    <ArrowUpRight size={14} />
                                </Link>
                            </div>
                        ))}
                    </motion.div>
                )}
                </ListPanel>
                </div>

            {/* Add/Edit */}
            <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange} variant="blur">
<Modal.Container>
<Modal.Dialog>
                    {({ close: onClose }) => (
                        <>
                            <Modal.Header>
                                <ModalHeading
                                    icon={Tags}
                                    title={editingCategory ? "Edit category" : "New category"}
                                    description="Shown as a badge on videos and pictures."
                                />
                            </Modal.Header>
                            <Modal.Body className="gap-5 py-6">
                                <div className="flex flex-col gap-2">
                                    <span className="text-sm font-medium text-muted-foreground">Icon</span>
                                    <div
                                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                        onDragLeave={() => setIsDragging(false)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setIsDragging(false);
                                            const file = e.dataTransfer.files?.[0];
                                            if (file) pickFile(file);
                                        }}
                                        className={cn(
                                            "flex items-center gap-4 rounded-xl border-2 border-dashed p-3 transition-colors",
                                            isDragging ? "border-theme-accent bg-accent-soft" : "border-border bg-default/50"
                                        )}
                                    >
                                        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-default text-muted-foreground">
                                            {previewUrl ? (
                                                <Image src={previewUrl} alt="Icon preview" fill unoptimized className="object-cover" />
                                            ) : (
                                                <ImagePlus size={22} />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm text-foreground">Drop an image here</p>
                                            <p className="text-xs text-muted-foreground">Square images work best.</p>
                                            {selectedFile && <p className="mt-1 truncate text-xs text-muted-foreground">{selectedFile.name}</p>}
                                        </div>
                                        <Button size="sm" variant="bordered" className="rounded-lg border-border" onPress={() => document.getElementById("category-icon-upload")?.click()}>
                                            Browse
                                        </Button>
                                    </div>
                                    <input id="category-icon-upload" type="file" className="hidden" accept="image/*" onChange={handleFileSelect} />
                                    <button
                                        type="button"
                                        onClick={() => setShowUrl((v) => !v)}
                                        aria-expanded={showUrl}
                                        className="inline-flex items-center gap-1 self-start text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 outline-theme-accent"
                                    >
                                        <ChevronDown size={14} className={cn("transition-transform", showUrl && "rotate-180")} />
                                        Use URL instead
                                    </button>
                                    {showUrl && (
                                        <Input
                                            aria-label="Icon URL"
                                            placeholder="/categories/minecraft.png"
                                            variant="bordered"
                                            value={iconUrl}
                                            onValueChange={(v) => { setIconUrl(v); setSelectedFile(null); setPreviewUrl(v); }}
                                            classNames={FIELD_INPUT}
                                        />
                                    )}
                                </div>
                                <Input
                                    label="Name"
                                    labelPlacement="outside"
                                    placeholder="e.g. Minecraft, Just Chatting"
                                    variant="bordered"
                                    value={name}
                                    onValueChange={setName}
                                    isRequired
                                    classNames={FIELD_INPUT}
                                />
                                <div className="flex flex-col gap-2">
                                    <span className="text-xs text-faint">Preview</span>
                                    <div className="relative aspect-video w-48 overflow-hidden rounded-xl border border-border bg-default">
                                        <div className="absolute inset-0 bg-linear-to-br from-default to-border" />
                                        <CategoryBadge
                                            overlay
                                            className="absolute left-2 top-2"
                                            category={{ name: name || "Category name", iconUrl: previewUrl || null }}
                                        />
                                    </div>
                                </div>
                                {error && <p role="alert" className="rounded-lg border border-danger/20 bg-danger/10 p-2 text-center text-xs font-medium text-danger">{error}</p>}
                            </Modal.Body>                            <Modal.Footer>
                                <Button variant="light" className="h-11 rounded-xl" onPress={onClose}>Cancel</Button>
                                <Button className="h-11 rounded-xl bg-primary px-6 font-medium text-primary-foreground" onPress={() => handleSave(onClose)} isLoading={isSubmitting}>
                                    {editingCategory ? "Save changes" : "Create category"}
                                </Button>
                            </Modal.Footer>
                        </>
                    )}
                </Modal.Dialog>
</Modal.Container>
            </Modal.Backdrop>

            {/* Delete */}
            <Modal.Backdrop isOpen={isDeleteOpen} onOpenChange={onDeleteOpenChange} variant="blur">
<Modal.Container>
<Modal.Dialog>
                    {({ close: onClose }) => (
                        <>
                            <Modal.Header><Modal.Heading>Delete category?</Modal.Heading></Modal.Header>
                            <Modal.Body className="gap-3 py-6">
                                {categoryToDelete && <CategoryBadge category={categoryToDelete} className="self-start" />}
                                {blocked ? (
                                    <p className="text-sm text-muted-foreground">
                                        This category is used by <strong className="text-foreground">{usage(categoryToDelete!)}</strong>. Move or delete those items first, then you can delete the category.
                                    </p>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No items use this category. Deleting it cannot be undone.
                                    </p>
                                )}
                                {deleteError && <p role="alert" className="rounded-lg border border-danger/20 bg-danger/10 p-2 text-center text-sm text-danger">{deleteError}</p>}
                            </Modal.Body>
                            <Modal.Footer>
                                <Button variant="light" className="h-11 rounded-xl" onPress={onClose}>Cancel</Button>
                                <Button color="danger" className="h-11 rounded-xl font-medium" isDisabled={blocked} onPress={() => handleDelete(onClose)} isLoading={isSubmitting}>
                                    Delete
                                </Button>
                            </Modal.Footer>
                        </>
                    )}
                </Modal.Dialog>
</Modal.Container>
            </Modal.Backdrop>
        </PageShell>
    );
}
