"use client";
import { Calendar, Clapperboard, Clock, Eye, Globe, Info, Lock, Monitor, Star } from "lucide-react";

import { updateVideoElement } from "@/src/app/(content)/videos/(detail)/[id]/edit/actions";
import { useSession } from "@/src/lib/auth-client";
import { getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { EditSaveBar, useUnsavedChangesWarning } from "@/src/lib/components/shared/edit-save-bar";
import { MediaPillRow, type MediaPillItem } from "@/src/lib/components/shared/media-pill-row";
import { UploadMetaFields, useMetaOptions } from "@/src/lib/components/shared/upload-meta-fields";
import { PageHeader } from "@/src/lib/components/ui/page-header";
import { PageShell } from "@/src/lib/components/ui/page-shell";
import { queryKeys } from "@/src/lib/queries/query-keys";
import { formatDate, formatDuration } from "@/src/lib/utils/format";
import { VideoActionInput } from "@/src/lib/utils/video-utils";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { Video } from "../../../types/types";
import { VideoPlayer, type VideoMeta } from "../video-player";

export default function VideoEdit({ video }: { video: Video }) {
    const { data: session, isPending: isSessionPending } = useSession();
    const router = useRouter();
    const queryClient = useQueryClient();

    const {
        handleSubmit,
        control,
        formState: { errors, isDirty },
    } = useForm<VideoActionInput>({
        defaultValues: {
            title: video.title,
            description: video.description || "",
            id: video.id,
            createdAt: video.createdAt,
            uploadedAt: video.uploadedAt,
            uploadedBy: video.uploadedBy,
            participants: video.participants,
            categoryId: video.category.id,
        }
    });

    const { participants: users, categories } = useMetaOptions({ allUsers: true });
    const [meta, setMeta] = useState<VideoMeta | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useUnsavedChangesWarning(isDirty && !isSaving);

    // Permission checks
    const role = getEffectiveRole(session);
    const isOwner = session?.user?.id === video.uploadedBy.id;
    const canEdit = role === 'owner' || role === 'admin' || isOwner;

    useEffect(() => {
        if (!isSessionPending && !session?.user) {
            router.push('/login');
        }
    }, [session, isSessionPending, router]);

    const onSubmit: SubmitHandler<VideoActionInput> = async (data) => {
        setIsSaving(true);
        setError(null);
        try {
            await updateVideoElement(data);
            queryClient.invalidateQueries({ queryKey: queryKeys.videos.all });
        } catch (err) {
            if (err && typeof err === 'object' && 'digest' in err && typeof err.digest === 'string' && err.digest.startsWith('NEXT_REDIRECT')) {
                return;
            }
            console.error('Error saving video:', err);
            setError('Could not save changes');
            setIsSaving(false);
        }
    };

    const pills: MediaPillItem[] = [];
    if (meta?.duration) pills.push({ key: 'duration', icon: Clock, label: formatDuration(meta.duration), title: 'Duration' });
    if (meta?.width && meta?.height) pills.push({ key: 'res', icon: Monitor, label: `${meta.width} × ${meta.height}`, title: 'Resolution' });
    pills.push({ key: 'uploaded', icon: Calendar, label: formatDate(video.uploadedAt), title: 'Uploaded' });
    pills.push({ key: 'views', icon: Eye, label: `${video.views.toLocaleString()} views` });
    if (video.averageRating) pills.push({ key: 'rating', icon: Star, label: video.averageRating.toFixed(1), title: 'Average rating' });
    pills.push({ key: 'vis', icon: video.isPublic ? Globe : Lock, label: video.isPublic ? 'Public' : 'Private' });

    return (
        <PageShell variant="scroll">
            <PageHeader
                icon={Clapperboard}
                title="Edit clip"
                crumbs={[
                    { icon: Clapperboard, label: "Videos", href: "/videos" },
                    { label: video.title, href: `/videos/${video.id}` },
                    { label: "Edit" },
                ]}
            />
            <div className="mx-auto w-full max-w-400 pb-12 pt-4">
                <div className="flex flex-col gap-8 xl:flex-row xl:items-start">
                    {/* Preview */}
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="w-full xl:sticky xl:top-20 xl:w-[55%]"
                    >
                        <div className="rounded-2xl border border-border bg-card p-5 md:p-6">
                            <div className="aspect-video max-h-[calc(100svh-14rem)] w-full overflow-hidden rounded-xl border border-border bg-black">
                                <VideoPlayer src={video.videoUrl} poster={video.thumbnailUrl} title={video.title} onMetadata={setMeta} />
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
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Edit video</h1>

                            {!isSessionPending && !canEdit && (
                                <div className="flex items-center gap-3 rounded-xl border border-danger/30 bg-danger/10 p-4 text-danger">
                                    <Info size={16} />
                                    <p className="text-sm">You do not have permission to edit this video.</p>
                                </div>
                            )}

                            <UploadMetaFields
                                control={control}
                                errors={errors}
                                session={{ user: { name: video.uploadedBy.username, image: video.uploadedBy.profilePicture } }}
                                categories={categories}
                                participants={users}
                                titlePlaceholder="Name this clip"
                                descriptionPlaceholder="Tell the story behind this clip..."
                                participantsPlaceholder="Who is in this clip?"
                                dateVerb="Recorded"
                                dateSource=""
                                autoDate={video.createdAt}
                            />

                            <EditSaveBar
                                isDirty={isDirty}
                                isSaving={isSaving}
                                canSave={canEdit && !isSessionPending}
                                cancelHref={`/videos/${video.id}`}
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
