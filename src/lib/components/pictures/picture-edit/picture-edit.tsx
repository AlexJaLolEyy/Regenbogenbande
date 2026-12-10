"use client";
import { Calendar, Eye, FileImage, Globe, Images, Info, Lock, Monitor, Star } from "lucide-react";

import { updatePictureElement } from "@/src/app/(content)/pictures/(detail)/[id]/edit/actions";
import { useSession } from "@/src/lib/auth-client";
import { getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { EditSaveBar, useUnsavedChangesWarning } from "@/src/lib/components/shared/edit-save-bar";
import { MediaPillRow, type MediaPillItem } from "@/src/lib/components/shared/media-pill-row";
import { UploadMetaFields, useMetaOptions } from "@/src/lib/components/shared/upload-meta-fields";
import { PageHeader } from "@/src/lib/components/ui/page-header";
import { PageShell } from "@/src/lib/components/ui/page-shell";
import { queryKeys } from "@/src/lib/queries/query-keys";
import { formatDate } from "@/src/lib/utils/format";
import { PictureActionInput } from "@/src/lib/utils/picture-utils";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import NextImage from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { Picture } from "../../../types/types";

export default function PictureEdit({ picture }: { picture: Picture }) {
    const { data: session, isPending: isSessionPending } = useSession();
    const router = useRouter();
    const queryClient = useQueryClient();

    const {
        handleSubmit,
        control,
        formState: { errors, isDirty },
    } = useForm<PictureActionInput>({
        defaultValues: {
            title: picture.title,
            description: picture.description || "",
            id: picture.id,
            createdAt: picture.createdAt,
            uploadedAt: picture.uploadedAt,
            uploadedBy: picture.uploadedBy,
            participants: picture.participants,
            categoryId: picture.category.id,
        }
    });

    const { participants: users, categories } = useMetaOptions({ allUsers: true });
    const [size, setSize] = useState<{ width: number; height: number } | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useUnsavedChangesWarning(isDirty && !isSaving);

    // Permission checks
    const role = getEffectiveRole(session);
    const isOwner = session?.user?.id === picture.uploadedBy.id;
    const canEdit = role === 'owner' || role === 'admin' || isOwner;

    useEffect(() => {
        if (!isSessionPending && !session?.user) {
            router.push('/login');
        }
    }, [session, isSessionPending, router]);

    const onSubmit: SubmitHandler<PictureActionInput> = async (data) => {
        setIsSaving(true);
        setError(null);
        try {
            await updatePictureElement(data);
            queryClient.invalidateQueries({ queryKey: queryKeys.pictures.all });
        } catch (err) {
            if (err && typeof err === 'object' && 'digest' in err && typeof err.digest === 'string' && err.digest.startsWith('NEXT_REDIRECT')) {
                return;
            }
            console.error('Error saving picture:', err);
            setError('Could not save changes');
            setIsSaving(false);
        }
    };

    const format = picture.imageUrl.split('?')[0].split('.').pop()?.toUpperCase();
    const pills: MediaPillItem[] = [];
    if (size) pills.push({ key: 'dims', icon: Monitor, label: `${size.width} × ${size.height}`, title: 'Dimensions' });
    if (format && format.length <= 5) pills.push({ key: 'format', icon: FileImage, label: format, title: 'Format' });
    pills.push({ key: 'uploaded', icon: Calendar, label: formatDate(picture.uploadedAt), title: 'Uploaded' });
    pills.push({ key: 'views', icon: Eye, label: `${picture.views.toLocaleString()} views` });
    if (picture.averageRating) pills.push({ key: 'rating', icon: Star, label: picture.averageRating.toFixed(1), title: 'Average rating' });
    pills.push({ key: 'vis', icon: picture.isPublic ? Globe : Lock, label: picture.isPublic ? 'Public' : 'Private' });

    return (
        <PageShell variant="scroll">
            <PageHeader
                icon={Images}
                title="Edit picture"
                crumbs={[
                    { icon: Images, label: "Pictures", href: "/pictures" },
                    { label: picture.title, href: `/pictures/${picture.id}` },
                    { label: "Edit" },
                ]}
            />
            <div className="mx-auto w-full max-w-400 pb-12 pt-4">
                <div className="flex flex-col gap-8 xl:flex-row xl:items-start">
                    {/* Preview: same stage as the detail page */}
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="w-full xl:sticky xl:top-20 xl:w-[55%]"
                    >
                        <div className="rounded-2xl border border-border bg-card p-5 md:p-6">
                            <div className="relative h-[min(calc(100svh-14rem),720px)] min-h-72 w-full overflow-hidden rounded-xl border border-border bg-black">
                                <NextImage
                                    src={picture.imageUrl}
                                    fill
                                    sizes="(min-width:1280px) 50vw, 100vw"
                                    className="scale-110 object-cover opacity-30 blur-2xl"
                                    alt=""
                                    aria-hidden="true"
                                />
                                <NextImage
                                    src={picture.imageUrl}
                                    alt={picture.title}
                                    fill
                                    sizes="(min-width:1280px) 50vw, 100vw"
                                    priority
                                    onLoad={(e) => setSize({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
                                    className="object-contain"
                                />
                            </div>
                            <MediaPillRow items={pills} className="mt-5" />
                        </div>
                    </motion.div>

                    {/* Form */}
                    <motion.div
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="w-full xl:w-[45%]"
                    >
                        <form
                            onSubmit={(e) => { e.preventDefault(); void handleSubmit(onSubmit)(); }}
                            className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-5 md:p-8"
                        >
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Edit picture</h1>

                            {!isSessionPending && !canEdit && (
                                <div className="flex items-center gap-3 rounded-xl border border-danger/30 bg-danger/10 p-4 text-danger">
                                    <Info size={16} />
                                    <p className="text-sm">You do not have permission to edit this picture.</p>
                                </div>
                            )}

                            <UploadMetaFields
                                control={control}
                                errors={errors}
                                session={{ user: { name: picture.uploadedBy.username, image: picture.uploadedBy.profilePicture } }}
                                categories={categories}
                                participants={users}
                                titlePlaceholder="Name this picture"
                                descriptionPlaceholder="Tell the story behind this image..."
                                participantsPlaceholder="Who is in this picture?"
                                dateVerb="Date taken"
                                dateSource=""
                                autoDate={picture.createdAt}
                            />

                            <EditSaveBar
                                isDirty={isDirty}
                                isSaving={isSaving}
                                canSave={canEdit && !isSessionPending}
                                cancelHref={`/pictures/${picture.id}`}
                                error={error}
                                onSave={() => void handleSubmit(onSubmit)()}
                            />
                        </form>
                    </motion.div>
                </div>
            </div>
        </PageShell>
    );
}
