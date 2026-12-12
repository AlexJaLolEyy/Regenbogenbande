"use client";

import { FIELD_TEXTAREA } from "@/src/lib/components/ui/form-kit";
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import type { User } from "@/src/lib/types/types";
import { Button, Chip, Select, SelectItem, Textarea } from "@/src/lib/heroui";
import { AnimatePresence, Reorder, useDragControls } from "motion/react";
import { GripVertical, Info, MessageCircleMore, Plus, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";

export interface EditorMessage {
  id: string;
  userId: string;
  message: string;
  isContext?: boolean;
}

interface MessageListEditorProps {
  messages: EditorMessage[];
  participants: User[];
  onChange: (messages: EditorMessage[]) => void;
  /** Default speaker for the very first new message (usually the uploader). */
  defaultSpeakerId?: string;
  /** Height classes of the scrolling well, e.g. `h-[min(70svh,760px)]`. */
  wellClassName?: string;
}

/** Picks the next speaker: rotate between speakers already in the chat, else the next participant. */
export function nextSpeakerId(messages: EditorMessage[], participants: User[], fallback?: string): string {
  const spoken = messages.filter((m) => !m.isContext && m.userId);
  if (spoken.length === 0) return fallback ?? participants[0]?.id ?? "";

  const used = Array.from(new Set(spoken.map((m) => m.userId)));
  const last = spoken[spoken.length - 1].userId;

  if (used.length >= 2) {
    return used[(used.indexOf(last) + 1) % used.length];
  }
  const index = participants.findIndex((p) => p.id === last);
  const other = participants.find((p, i) => i > index && p.id !== last) ?? participants.find((p) => p.id !== last);
  return other?.id ?? last;
}

export function MessageListEditor({
  messages,
  participants,
  onChange,
  defaultSpeakerId,
  wellClassName = "h-[min(70svh,760px)]",
}: MessageListEditorProps) {
  const [focusId, setFocusId] = useState<string | null>(null);

  const update = useCallback(
    (id: string, patch: Partial<EditorMessage>) => {
      onChange(messages.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    },
    [messages, onChange]
  );

  const add = useCallback(
    (isContext = false) => {
      const id = crypto.randomUUID();
      const userId = isContext ? defaultSpeakerId ?? "" : nextSpeakerId(messages, participants, defaultSpeakerId);
      onChange([...messages, { id, userId, message: "", isContext }]);
      setFocusId(id);
    },
    [defaultSpeakerId, messages, onChange, participants]
  );

  const remove = useCallback(
    (id: string) => {
      if (messages.length > 1) onChange(messages.filter((m) => m.id !== id));
    },
    [messages, onChange]
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h3 className="text-sm font-medium text-foreground">Messages</h3>
          <span className="text-xs text-muted-foreground">Drag the grip to reorder. Ctrl+Enter adds a message.</span>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="flat"
            className="h-8 rounded-lg border border-border bg-default px-3 font-medium text-foreground"
            startContent={<Plus size={14} />}
            onPress={() => add(false)}
          >
            Message
          </Button>
          <Button
            size="sm"
            variant="flat"
            className="h-8 rounded-lg border border-border bg-default px-3 font-medium text-muted-foreground"
            startContent={<Info size={14} />}
            onPress={() => add(true)}
          >
            Note
          </Button>
        </div>
      </div>

      <div className={`relative overflow-hidden rounded-xl border border-border bg-surface ${wellClassName}`}>
        <div className="custom-scrollbar absolute inset-0 overflow-y-auto p-3">
          <Reorder.Group axis="y" values={messages} onReorder={onChange} className="space-y-3 pb-2">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <MessageRow
                  key={msg.id}
                  msg={msg}
                  participants={participants}
                  autoFocus={focusId === msg.id}
                  onChange={(patch) => update(msg.id, patch)}
                  onRemove={() => remove(msg.id)}
                  onAdd={() => add(false)}
                />
              ))}
            </AnimatePresence>
          </Reorder.Group>
        </div>
      </div>
    </div>
  );
}

function MessageRow({
  msg,
  participants,
  autoFocus,
  onChange,
  onRemove,
  onAdd,
}: {
  msg: EditorMessage;
  participants: User[];
  autoFocus: boolean;
  onChange: (patch: Partial<EditorMessage>) => void;
  onRemove: () => void;
  onAdd: () => void;
}) {
  // Only the grip starts a drag, so the Select and Textarea keep their own gestures.
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={msg}
      dragListener={false}
      dragControls={controls}
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileDrag={{ scale: 1.01, boxShadow: "0 8px 24px rgba(0,0,0,0.18)", zIndex: 10 }}
      className={`relative flex items-start gap-2 rounded-xl border bg-card p-3 ${
        msg.isContext ? "border-dashed border-border" : "border-border"
      }`}
    >
      <div
        onPointerDown={(e) => {
          e.preventDefault();
          controls.start(e);
        }}
        aria-label="Drag to reorder"
        role="button"
        className="flex h-10 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-faint transition-colors hover:bg-default hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical size={16} />
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            {!msg.isContext ? (
              <Select
                placeholder="Select speaker"
                size="sm"
                variant="bordered"
                aria-label="Speaker"
                classNames={{
                  trigger: "h-10 min-h-10 max-w-[240px] rounded-lg border-border bg-default text-foreground",
                  value: "text-sm font-medium",
                }}
                selectedKeys={msg.userId ? [msg.userId] : []}
                onChange={(e) => onChange({ userId: e.target.value })}
                items={participants}
                renderValue={() => {
                  const participant = participants.find((p) => p.id === msg.userId);
                  if (!participant) return null;
                  return (
                    <div className="flex items-center gap-2">
                      <UserAvatar src={participant.profilePicture || undefined} size="sm" className="h-5 w-5 border border-border" />
                      <span className="truncate">{participant.username}</span>
                    </div>
                  );
                }}
              >
                {(p) => (
                  <SelectItem
                    key={p.id}
                    textValue={p.username}
                    startContent={<UserAvatar src={p.profilePicture || undefined} size="sm" className="h-5 w-5 border border-border" />}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm">{p.username}</span>
                      {p.status === "INVITED" && (
                        <Chip size="sm" variant="flat" color="warning" className="h-5 text-[11px] font-medium">Pending</Chip>
                      )}
                    </div>
                  </SelectItem>
                )}
              </Select>
            ) : (
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Info size={14} />
                Note
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              isIconOnly
              size="sm"
              variant="flat"
              className="h-9 w-9 min-w-9 rounded-lg border border-border bg-default text-muted-foreground hover:text-foreground"
              onPress={() => onChange({ isContext: !msg.isContext })}
              aria-label={msg.isContext ? "Switch to message" : "Switch to note"}
              title={msg.isContext ? "Switch to message" : "Switch to note"}
            >
              {msg.isContext ? <MessageCircleMore size={16} /> : <Info size={16} />}
            </Button>
            <Button
              isIconOnly
              size="sm"
              variant="light"
              color="danger"
              onPress={onRemove}
              aria-label="Remove message"
              className="h-9 w-9 min-w-9 rounded-lg text-faint hover:bg-danger/10 hover:text-danger"
            >
              <Trash2 size={16} />
            </Button>
          </div>
        </div>

        <Textarea
          placeholder={msg.isContext ? "Describe the scene..." : "What was said?"}
          aria-label={msg.isContext ? "Note" : "Message"}
          minRows={1}
          maxRows={5}
          variant="bordered"
          autoFocus={autoFocus}
          classNames={FIELD_TEXTAREA}
          value={msg.message}
          onValueChange={(message) => onChange({ message })}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              onAdd();
            }
          }}
        />
      </div>
    </Reorder.Item>
  );
}
