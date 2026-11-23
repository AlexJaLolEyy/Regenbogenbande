"use client";
import { PROGRESS_CLASSNAMES, PRIMARY_CTA, SECONDARY_CTA } from "@/src/lib/components/ui/form-kit";
import { computeBubbleLayout } from "../bubble-layout";
import { Save } from "lucide-react";

import { createQuote } from "@/src/app/(content)/quotes/(detail)/upload/actions";
import { getAllSelectableParticipants } from "@/src/lib/actions/data-fetching";
import { useSession } from "@/src/lib/auth-client";
import { MetaDateField, UploadedByField } from "@/src/lib/components/shared/upload-meta-fields";
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import { queryKeys } from "@/src/lib/queries/query-keys";
import { Button, Progress } from "@heroui/react";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, SubmitHandler, useForm, useWatch } from "react-hook-form";
import type { QuoteUploadForm, User } from "../../../types/types";
import { PageShell } from "../../ui/page-shell";
import { MessageListEditor } from "../message-list-editor";

export default function QuoteUpload() {
  const { data: session, isPending: isSessionPending } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [participants, setParticipants] = useState<User[]>([]);

  const {
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<QuoteUploadForm>({
    defaultValues: {
      uploadedAt: new Date(),
      createdAt: new Date(),
      messages: [{ id: crypto.randomUUID(), userId: "", message: "", isContext: false }],
      participants: [],
    }
  });

  const watchedMessages = useWatch({ control, name: "messages" });
  const messages = useMemo(() => watchedMessages ?? [], [watchedMessages]);

  // Progress tracking
  const [uploadStatus, setUploadStatus] = useState<{
    stage: 'idle' | 'saving' | 'done' | 'error';
    progress?: number;
    message: string;
  }>({ stage: 'idle', message: '' });

  // Redirect if not authenticated
  useEffect(() => {
    if (!isSessionPending && !session?.user) {
      router.push('/login');
    }
  }, [session, isSessionPending, router]);

  // Auto-populate uploadedBy when session is available
  useEffect(() => {
    if (session?.user) {
      const currentUser: User = {
        id: session.user.id,
        username: session.user.name,
        profilePicture: session.user.image || null,
        status: 'ACTIVE',
      };
      setValue('uploadedBy', currentUser);
    }
  }, [session, setValue]);

  // The first message defaults to the uploader as speaker.
  const sessionUserId = session?.user?.id;
  const firstMessageEmpty = messages.length === 1 && !messages[0].userId;
  useEffect(() => {
    if (sessionUserId && firstMessageEmpty) {
      setValue('messages', [{ ...messages[0], userId: sessionUserId }]);
    }
  }, [sessionUserId, firstMessageEmpty, messages, setValue]);

  useEffect(() => {
    getAllSelectableParticipants().then(setParticipants);
  }, []);

  const onSubmit: SubmitHandler<QuoteUploadForm> = async (data) => {
    const validMessages = data.messages.filter(msg => (msg.isContext || msg.userId) && msg.message.trim());

    if (validMessages.length === 0) {
      return;
    }

    try {
      setUploadStatus({ stage: 'saving', message: 'Saving quote...', progress: 40 });

      // Automatically determine participants from message authors
      const uniqueAuthorIds = Array.from(new Set(data.messages.map(m => m.userId)));
      const selectedParticipants = participants.filter(p => uniqueAuthorIds.includes(p.id));

      const quoteData: QuoteUploadForm = {
        ...data,
        messages: validMessages.map(m => ({
          id: m.id,
          userId: m.userId,
          message: m.message,
          isContext: m.isContext
        })),
        participants: selectedParticipants,
      };

      await createQuote(quoteData);

      queryClient.invalidateQueries({ queryKey: queryKeys.quotes.all });
      setUploadStatus({ stage: 'done', message: 'Quote saved!', progress: 100 });
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'digest' in error &&
        typeof error.digest === 'string' && error.digest.startsWith('NEXT_REDIRECT')) {
        return;
      }
      setUploadStatus({ stage: 'error', message: 'Error saving quote' });
    }
  };

  const getParticipant = (id: string) => participants.find(p => p.id === id);
  const layout = computeBubbleLayout(messages.map((m) => (m.isContext ? null : m.userId)));

  return (
    <PageShell variant="scroll">
      <div className="mx-auto w-full max-w-400 px-4 pb-8 pt-8 md:px-8">
        <div className="flex flex-col gap-8 xl:flex-row xl:items-start">

          {/* Left: live preview, sticky on desktop */}
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="w-full xl:sticky xl:top-20 xl:w-[45%]"
          >
            <div className="flex flex-col rounded-2xl border border-border bg-card p-5 md:p-6">
              <h2 className="mb-4 text-lg font-semibold tracking-tight text-foreground">Live preview</h2>

              <div className="relative h-[min(70svh,760px)] overflow-hidden rounded-xl border border-border bg-surface">
                <div className="custom-scrollbar absolute inset-0 space-y-5 overflow-y-auto p-6">
                  <AnimatePresence initial={false}>
                    {messages.map((msg, idx) => {
                      const participant = getParticipant(msg.userId);

                      if (msg.isContext) {
                        return (
                          <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex justify-center"
                          >
                            <div className="max-w-[90%] rounded-xl border border-border bg-muted px-5 py-2 text-center text-xs italic leading-relaxed text-muted-foreground">
                              {msg.message || "Scene description..."}
                            </div>
                          </motion.div>
                        );
                      }

                      // Side flips only when the speaker changes, so consecutive messages from one user stay together.
                      const { isRight } = layout[idx];
                      const displayName = participant ? participant.username : "Select a speaker";

                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, x: !isRight ? -16 : 16 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0 }}
                          className={`flex gap-3 ${isRight ? 'flex-row-reverse' : ''}`}
                        >
                          <UserAvatar
                            src={participant?.profilePicture || undefined}
                            className={`h-9 w-9 shrink-0 rounded-full border border-border ${participant?.status === 'INVITED' ? 'border-warning/50' : ''}`}
                            showFallback
                          />
                          <div className={`flex max-w-[85%] flex-col ${isRight ? 'items-end' : 'items-start'}`}>
                            <div className="mb-1 flex items-center gap-1 px-1 text-xs font-medium text-muted-foreground">
                              {displayName}
                              {participant?.status === 'INVITED' && <span className="text-[11px] italic text-warning">(Pending)</span>}
                            </div>
                            <div className={`rounded-2xl border border-border p-3.5 text-sm leading-relaxed text-foreground ${isRight
                              ? 'rounded-tr-none bg-muted'
                              : 'rounded-tl-none bg-card'
                              }`}>
                              <p className="whitespace-pre-wrap wrap-break-word">
                                {msg.message || <span className="italic text-faint">Type something...</span>}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: builder */}
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="w-full xl:w-[55%]"
          >
            <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-5 md:p-8">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">New quote</h1>

              <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2">
                <UploadedByField session={session} isPending={isSessionPending} />
                <div className="pb-3">
                  <Controller
                    name="createdAt"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <MetaDateField
                        value={field.value}
                        onChange={field.onChange}
                        verb="Said on"
                        autoDate={null}
                        isInvalid={!!errors.createdAt}
                      />
                    )}
                  />
                </div>
              </div>

              <MessageListEditor
                messages={messages}
                participants={participants}
                onChange={(next) => setValue("messages", next)}
                defaultSpeakerId={session?.user?.id}
              />

              <div className="space-y-5 border-t border-divider pt-6">
                {uploadStatus.stage !== 'idle' && (
                  <div className="space-y-3 rounded-xl border border-border bg-muted p-4">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-foreground">{uploadStatus.message}</span>
                      {uploadStatus.progress !== undefined && <span className="text-foreground">{uploadStatus.progress}%</span>}
                    </div>
                    <Progress
                      aria-label="Save progress"
                      value={uploadStatus.progress}
                      isIndeterminate={uploadStatus.progress === undefined}
                      classNames={PROGRESS_CLASSNAMES}
                    />
                  </div>
                )}

                <div className="flex gap-4">
                  <Button
                    size="lg"
                    className={PRIMARY_CTA}
                    startContent={<Save size={16} />}
                    onPress={() => handleSubmit(onSubmit)()}
                    isLoading={uploadStatus.stage === 'saving'}
                  >
                    Publish quote
                  </Button>
                  <Button
                    as={Link}
                    href="/quotes"
                    variant="bordered"
                    size="lg"
                    className={SECONDARY_CTA}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </PageShell>
  );
}
