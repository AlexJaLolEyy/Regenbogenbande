"use client";
import { cn } from "@/src/lib/utils";
import { asRoute } from "@/src/lib/routes";
import { buttonVariants } from "@heroui/styles";
import { ProgressBar } from "@heroui/react";
import { PRIMARY_CTA, SECONDARY_CTA } from "@/src/lib/components/ui/form-kit";
import { MessageSquareQuote, Save } from "lucide-react";

import { createQuote } from "@/src/app/(content)/quotes/(detail)/upload/actions";
import { getAllSelectableParticipants } from "@/src/lib/actions/data-fetching";
import { useSession } from "@/src/lib/auth-client";
import { MetaDateField, UploadedByField } from "@/src/lib/components/shared/upload-meta-fields";
import { queryKeys } from "@/src/lib/queries/query-keys";
import { Button } from "@heroui/react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, SubmitHandler, useForm, useWatch } from "react-hook-form";
import type { QuoteUploadForm, User } from "../../../types/types";
import { PageHeader } from "../../ui/page-header";
import { PageShell } from "../../ui/page-shell";
import { MessageListEditor } from "../message-list-editor";
import { QuoteLivePreview } from "../quote-live-preview";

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
    },
  });

  const watchedMessages = useWatch({ control, name: "messages" });
  const messages = useMemo(() => watchedMessages ?? [], [watchedMessages]);

  const [uploadStatus, setUploadStatus] = useState<{
    stage: "idle" | "saving" | "done" | "error";
    progress?: number;
    message: string;
  }>({ stage: "idle", message: "" });

  useEffect(() => {
    if (!isSessionPending && !session?.user) {
      router.push("/login");
    }
  }, [session, isSessionPending, router]);

  useEffect(() => {
    if (session?.user) {
      const currentUser: User = {
        id: session.user.id,
        username: session.user.name,
        profilePicture: session.user.image || null,
        status: "ACTIVE",
      };
      setValue("uploadedBy", currentUser);
    }
  }, [session, setValue]);

  const sessionUserId = session?.user?.id;
  const firstMessageEmpty = messages.length === 1 && !messages[0].userId;
  useEffect(() => {
    if (sessionUserId && firstMessageEmpty) {
      setValue("messages", [{ ...messages[0], userId: sessionUserId }]);
    }
  }, [sessionUserId, firstMessageEmpty, messages, setValue]);

  useEffect(() => {
    getAllSelectableParticipants().then(setParticipants);
  }, []);

  const onSubmit: SubmitHandler<QuoteUploadForm> = async (data) => {
    const validMessages = data.messages.filter((msg) => (msg.isContext || msg.userId) && msg.message.trim());

    if (validMessages.length === 0) {
      return;
    }

    try {
      setUploadStatus({ stage: "saving", message: "Saving quote...", progress: 40 });

      const uniqueAuthorIds = Array.from(new Set(data.messages.map((m) => m.userId)));
      const selectedParticipants = participants.filter((p) => uniqueAuthorIds.includes(p.id));

      const quoteData: QuoteUploadForm = {
        ...data,
        messages: validMessages.map((m) => ({
          id: m.id,
          userId: m.userId,
          message: m.message,
          isContext: m.isContext,
        })),
        participants: selectedParticipants,
      };

      await createQuote(quoteData);

      queryClient.invalidateQueries({ queryKey: queryKeys.quotes.all });
      setUploadStatus({ stage: "done", message: "Quote saved!", progress: 100 });
    } catch (error: unknown) {
      if (
        error &&
        typeof error === "object" &&
        "digest" in error &&
        typeof error.digest === "string" &&
        error.digest.startsWith("NEXT_REDIRECT")
      ) {
        return;
      }
      setUploadStatus({ stage: "error", message: "Error saving quote" });
    }
  };

  return (
    <PageShell variant="default">
      <PageHeader icon={MessageSquareQuote} title="Add quote" subtitle="Capture a conversation worth remembering" />

      <div className="grid min-h-0 flex-1 gap-6 xl:grid-cols-2">
        <div className="flex min-h-[420px] flex-col rounded-lg border border-border bg-card p-5 md:p-6 xl:min-h-0">
          <h2 className="mb-4 shrink-0 text-lg font-semibold tracking-tight text-foreground">Live preview</h2>
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <QuoteLivePreview messages={messages} participants={participants} className="h-full min-h-[360px] w-full max-h-full" />
          </div>
        </div>

        <div className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-card">
          <div className="min-h-0 flex-1 overflow-y-auto p-5 md:p-6 custom-scrollbar">
            <h1 className="mb-5 text-2xl font-semibold tracking-tight text-foreground">New quote</h1>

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

            <div className="mt-6">
              <MessageListEditor
                messages={messages}
                participants={participants}
                onChange={(next) => setValue("messages", next)}
                defaultSpeakerId={session?.user?.id}
              />
            </div>
          </div>

          <div className="shrink-0 space-y-4 border-t border-divider p-4 md:p-5">
            {uploadStatus.stage !== "idle" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 rounded-lg border border-border bg-default p-4">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-foreground">{uploadStatus.message}</span>
                  {uploadStatus.progress !== undefined && <span className="text-foreground">{uploadStatus.progress}%</span>}
                </div>
                <ProgressBar
                  aria-label="Save progress"
                  value={uploadStatus.progress}
                  isIndeterminate={uploadStatus.progress === undefined}
                  className="h-1.5"
                >
                  <ProgressBar.Track>
                    <ProgressBar.Fill className="bg-theme-accent" />
                  </ProgressBar.Track>
                </ProgressBar>
              </motion.div>
            )}

            <div className="flex gap-4">
              <Button
                size="lg"
                className={PRIMARY_CTA}
                onPress={() => handleSubmit(onSubmit)()}
                isPending={uploadStatus.stage === "saving"}
              >{<Save size={16} />}
                Publish quote
              </Button>
              <Link href={asRoute("/quotes")} className={cn(buttonVariants({ variant: "outline", size: "lg" }), SECONDARY_CTA)}>
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}