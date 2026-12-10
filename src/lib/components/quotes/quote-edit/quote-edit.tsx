"use client";
import { Info, MessageSquareQuote } from "lucide-react";

import { updateQuoteElement } from "@/src/app/(content)/quotes/(detail)/[id]/edit/actions";
import { getAllUsers } from "@/src/lib/actions/data-fetching";
import { useSession } from "@/src/lib/auth-client";
import { getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { EditSaveBar, useUnsavedChangesWarning } from "@/src/lib/components/shared/edit-save-bar";
import { MetaDateField, UploadedByField } from "@/src/lib/components/shared/upload-meta-fields";
import { PageHeader } from "@/src/lib/components/ui/page-header";
import { PageShell } from "@/src/lib/components/ui/page-shell";
import { queryKeys } from "@/src/lib/queries/query-keys";
import { QuoteActionInput } from "@/src/lib/utils/quote-utils";
import { addToast } from "@/src/lib/heroui";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, SubmitHandler, useForm, useWatch } from "react-hook-form";
import type { Quote, User } from "../../../types/types";
import { MessageListEditor } from "../message-list-editor";
import { QuoteLivePreview } from "../quote-live-preview";

export default function QuoteEdit({ quote }: { quote: Quote }) {
    const { data: session, isPending: isSessionPending } = useSession();
    const router = useRouter();
    const queryClient = useQueryClient();

    const [users, setUsers] = useState<User[]>([]);

    const {
        handleSubmit,
        control,
        setValue,
        formState: { errors, isDirty },
    } = useForm<QuoteActionInput>({
        defaultValues: {
            uploadedBy: quote.uploadedBy,
            uploadedAt: new Date(quote.uploadedAt),
            createdAt: new Date(quote.createdAt),
            messages: quote.messages.map((m) => ({
                id: m.id || crypto.randomUUID(),
                userId: m.user.id,
                message: m.message,
                isContext: m.isContext,
            })),
            participants: quote.participants,
        }
    });

    const watchedMessages = useWatch({ control, name: "messages" });
    const messages = useMemo(() => watchedMessages ?? [], [watchedMessages]);

    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useUnsavedChangesWarning(isDirty && !isSaving);

    // Permission checks
    const role = getEffectiveRole(session);
    const isOwner = session?.user?.id === quote.uploadedBy.id;
    const canEdit = role === 'owner' || role === 'admin' || isOwner;

    useEffect(() => {
        if (!isSessionPending && !session?.user) {
            router.push('/login');
        }
    }, [session, isSessionPending, router]);

    useEffect(() => {
        getAllUsers().then(setUsers);
    }, []);

    const onSubmit: SubmitHandler<QuoteActionInput> = async (data) => {
        const validMessages = data.messages.filter(msg => (msg.isContext || msg.userId) && msg.message.trim());

        if (validMessages.length === 0) {
            addToast({ title: "Add at least one valid message", color: "warning" });
            return;
        }

        setIsSaving(true);
        setError(null);
        try {
            // Participants follow the message authors, like on upload.
            const authorIds = new Set(validMessages.filter(m => !m.isContext).map(m => m.userId));
            const fromAuthors = users.filter(u => authorIds.has(u.id));

            await updateQuoteElement(quote.id, {
                ...data,
                participants: fromAuthors.length > 0 ? fromAuthors : data.participants,
                messages: validMessages.map(m => ({
                    id: m.id,
                    userId: m.userId,
                    message: m.message,
                    isContext: m.isContext
                })),
            });
            queryClient.invalidateQueries({ queryKey: queryKeys.quotes.all });
        } catch (err: unknown) {
            if (err && typeof err === 'object' && 'digest' in err &&
                typeof err.digest === 'string' && err.digest.startsWith('NEXT_REDIRECT')) {
                return;
            }
            console.error('Error updating quote:', err);
            setError('Could not save changes');
            setIsSaving(false);
        }
    };

    return (
        <PageShell variant="scroll">
            <PageHeader
                icon={MessageSquareQuote}
                title="Edit quote"
                crumbs={[
                    { icon: MessageSquareQuote, label: "Quotes", href: "/quotes" },
                    { label: `Quote by ${quote.uploadedBy.username}`, href: `/quotes/${quote.id}` },
                    { label: "Edit" },
                ]}
            />
            <div className="mx-auto w-full max-w-400 pb-12 pt-4">
                <div className="flex flex-col gap-8 xl:flex-row xl:items-start">

                    {/* Preview, same height as the message well */}
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="w-full xl:sticky xl:top-20 xl:w-[45%]"
                    >
                        <div className="rounded-2xl border border-border bg-card p-5 md:p-6">
                            <h2 className="mb-4 text-lg font-semibold tracking-tight text-foreground">Preview</h2>
                            <QuoteLivePreview messages={messages} participants={users} />
                        </div>
                    </motion.div>

                    {/* Builder */}
                    <motion.div
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="w-full xl:w-[55%]"
                    >
                        <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-5 md:p-8">
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Edit quote</h1>

                            {!isSessionPending && !canEdit && (
                                <div className="flex items-center gap-3 rounded-xl border border-danger/30 bg-danger/10 p-4 text-danger">
                                    <Info size={16} />
                                    <p className="text-sm">You do not have permission to edit this quote.</p>
                                </div>
                            )}

                            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2">
                                <UploadedByField
                                    session={{ user: { name: quote.uploadedBy.username, image: quote.uploadedBy.profilePicture } }}
                                />
                                <div className="pb-3">
                                    <Controller
                                        name="createdAt"
                                        control={control}
                                        rules={{ required: true }}
                                        render={({ field }) => (
                                            <MetaDateField
                                                value={field.value ? new Date(field.value) : undefined}
                                                onChange={field.onChange}
                                                verb="Date"
                                                autoDate={new Date(quote.createdAt)}
                                                source=""
                                                isInvalid={!!errors.createdAt}
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            <MessageListEditor
                                messages={messages}
                                participants={users}
                                onChange={(next) => setValue("messages", next, { shouldDirty: true })}
                                defaultSpeakerId={quote.uploadedBy.id}
                            />

                            <EditSaveBar
                                isDirty={isDirty}
                                isSaving={isSaving}
                                canSave={canEdit && !isSessionPending}
                                cancelHref={`/quotes/${quote.id}`}
                                error={error}
                                onSave={() => void handleSubmit(onSubmit)()}
                            />
                        </div>
                    </motion.div>
                </div>
            </div>
        </PageShell>
    );
}
