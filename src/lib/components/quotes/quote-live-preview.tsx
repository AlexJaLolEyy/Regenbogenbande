"use client";

import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import type { User } from "@/src/lib/types/types";
import { AnimatePresence, motion } from "motion/react";
import { computeBubbleLayout } from "./bubble-layout";
import type { EditorMessage } from "./message-list-editor";

/** Chat-style preview of a quote while it is being written (upload and edit). */
export function QuoteLivePreview({
  messages,
  participants,
  className = "h-[min(70svh,760px)]",
}: {
  messages: EditorMessage[];
  participants: User[];
  className?: string;
}) {
  const layout = computeBubbleLayout(messages.map((m) => (m.isContext ? null : m.userId)));
  const getParticipant = (id: string) => participants.find((p) => p.id === id);

  return (
    <div className={`relative overflow-hidden rounded-xl border border-border bg-surface ${className}`}>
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
                  <div className="max-w-[90%] rounded-xl border border-border bg-default px-5 py-2 text-center text-xs italic leading-relaxed text-muted-foreground">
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
                className={`flex gap-3 ${isRight ? "flex-row-reverse" : ""}`}
              >
                <UserAvatar
                  src={participant?.profilePicture || undefined}
                  className={`h-9 w-9 shrink-0 rounded-full border border-border ${participant?.status === "INVITED" ? "border-warning/50" : ""}`}
                  showFallback
                />
                <div className={`flex max-w-[85%] flex-col ${isRight ? "items-end" : "items-start"}`}>
                  <div className="mb-1 flex items-center gap-1 px-1 text-xs font-medium text-muted-foreground">
                    {displayName}
                    {participant?.status === "INVITED" && <span className="text-[11px] italic text-warning">(Pending)</span>}
                  </div>
                  <div
                    className={`rounded-2xl border border-border p-3.5 text-sm leading-relaxed text-foreground ${
                      isRight ? "rounded-tr-none bg-default" : "rounded-tl-none bg-card"
                    }`}
                  >
                    <p className="whitespace-pre-wrap wrap-break-word">
                      {msg.message || <span className="italic text-faint">Type something...</span>}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {messages.length === 0 && (
          <p className="py-16 text-center text-sm italic text-faint">Start the conversation...</p>
        )}
      </div>
    </div>
  );
}
