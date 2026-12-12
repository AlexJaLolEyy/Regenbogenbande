"use client";
import { ChevronDown, ChevronUp, Reply, Trash2 } from "lucide-react";

import { addComment, deleteComment, voteComment } from '@/src/lib/actions/comments';
import { canDelete, getEffectiveRole } from '@/src/lib/auth-utils-shared';
import { ConfirmDeleteModal } from '@/src/lib/components/ui/confirm-delete-modal';
import { SegmentedControl } from '@/src/lib/components/ui/segmented-control';
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import { useSession } from '@/src/lib/auth-client';
import { Comment } from '@/src/lib/types/types';
import { addToast, Button, Textarea } from "@/src/lib/heroui";
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';

type Session = ReturnType<typeof useSession>['data'];

const PAGE_SIZE = 10;

/** Auto-growing composer on a solid surface. Ctrl/Cmd+Enter submits. */
const Composer = ({
  avatar,
  placeholder,
  submitLabel,
  compact = false,
  isSubmitting,
  onSubmit,
  onCancel,
}: {
  avatar?: string | null;
  placeholder: string;
  submitLabel: string;
  compact?: boolean;
  isSubmitting: boolean;
  onSubmit: (content: string) => Promise<void>;
  onCancel?: () => void;
}) => {
  const [value, setValue] = useState('');
  const empty = !value.trim();

  const submit = async () => {
    if (empty || isSubmitting) return;
    await onSubmit(value);
    setValue('');
  };

  return (
    <div className="flex gap-3">
      <UserAvatar src={avatar || ""} size={compact ? "sm" : "md"} className={compact ? "h-6 w-6" : undefined} />
      <div className="min-w-0 flex-1 rounded-xl border border-border bg-surface p-2 focus-within:border-theme-accent">
        <Textarea
          aria-label={placeholder}
          placeholder={placeholder}
          minRows={compact ? 1 : 2}
          maxRows={6}
          variant="flat"
          value={value}
          onValueChange={setValue}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              void submit();
            }
          }}
          classNames={{
            inputWrapper: "bg-transparent shadow-none px-2 data-[hover=true]:bg-transparent group-data-[focus=true]:bg-transparent",
            input: "text-sm text-foreground placeholder:text-faint",
          }}
        />
        <div className="flex justify-end gap-2 pt-1">
          {onCancel && (
            <Button size="sm" variant="light" className="h-8 rounded-lg" onPress={onCancel}>Cancel</Button>
          )}
          <Button
            size="sm"
            className="h-8 rounded-lg bg-primary px-4 font-medium text-primary-foreground hover:opacity-90"
            isDisabled={empty}
            isLoading={isSubmitting}
            onPress={() => void submit()}
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

interface CommentItemProps {
  comment: Comment;
  isReply?: boolean;
  session: Session;
  mounted: boolean;
  onDelete: (id: string) => void;
  onVote: (id: string, value: number, currentVote?: number) => Promise<void>;
  onReply: (parentId: string, content: string) => Promise<void>;
}

const CommentItem = ({ comment, isReply = false, session, mounted, onDelete, onVote, onReply }: CommentItemProps) => {
  const [replying, setReplying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAuthor = session?.user.id === comment.user.id;
  const canRemove = mounted && !!session && canDelete(getEffectiveRole(session), isAuthor);

  const handleReply = async (content: string) => {
    setIsSubmitting(true);
    try {
      await onReply(comment.id, content);
      setReplying(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="group flex gap-3 rounded-xl p-3 transition-colors hover:bg-default/40">
        <UserAvatar
          src={comment.user.profilePicture || ""}
          size={isReply ? "sm" : "md"}
          className={isReply ? "h-6 w-6" : undefined}
        />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-medium text-foreground">{comment.user.username}</span>
              <span className="text-xs text-faint">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
            </div>
            {canRemove && (
              <button
                onClick={() => onDelete(comment.id)}
                aria-label="Delete comment"
                className="rounded-md p-1 text-faint opacity-0 transition hover:text-danger focus-visible:opacity-100 focus-visible:outline-2 outline-theme-accent group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
          <p className="whitespace-pre-wrap wrap-break-word text-sm text-muted-foreground">{comment.content}</p>

          <div className="flex items-center gap-3 pt-1">
            <div className="flex items-center gap-1 rounded-full bg-default px-2 py-1">
              <button
                onClick={() => onVote(comment.id, 1, comment.userVote)}
                aria-label="Upvote"
                className={`text-xs transition ${comment.userVote === 1 ? 'text-theme-accent' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <ChevronUp size={14} />
              </button>
              <span className="min-w-3 text-center text-xs font-medium text-muted-foreground">
                {comment.upvotes - comment.downvotes}
              </span>
              <button
                onClick={() => onVote(comment.id, -1, comment.userVote)}
                aria-label="Downvote"
                className={`text-xs transition ${comment.userVote === -1 ? 'text-danger' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <ChevronDown size={14} />
              </button>
            </div>

            {!isReply && mounted && session && (
              <button
                onClick={() => setReplying((v) => !v)}
                className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                <Reply size={14} /> Reply
              </button>
            )}
          </div>
        </div>
      </div>

      {(replying || (comment.replies && comment.replies.length > 0)) && (
        <div className="ml-5 space-y-1 border-l border-border pl-5">
          {comment.replies?.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              isReply
              session={session}
              mounted={mounted}
              onDelete={onDelete}
              onVote={onVote}
              onReply={onReply}
            />
          ))}
          {replying && (
            <div className="py-2">
              <Composer
                compact
                avatar={session?.user.image}
                placeholder="Write a reply..."
                submitLabel="Reply"
                isSubmitting={isSubmitting}
                onSubmit={handleReply}
                onCancel={() => setReplying(false)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface CommentsSectionProps {
  contentType: 'video' | 'picture' | 'quote';
  contentId: string;
  initialComments: Comment[];
}

export const CommentsSection = ({ contentType, contentId, initialComments }: CommentsSectionProps) => {
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [sort, setSort] = useState<'newest' | 'top'>('newest');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  React.useEffect(() => {
    // The session is only known on the client; avoids an SSR mismatch.
    setMounted(true);
  }, []);

  const total = useMemo(
    () => initialComments.reduce((sum, c) => sum + 1 + (c.replies?.length ?? 0), 0),
    [initialComments]
  );

  const sorted = useMemo(() => {
    const list = [...initialComments];
    if (sort === 'top') {
      // Score = upvotes - downvotes; newest first as the tie-breaker.
      list.sort(
        (a, b) =>
          b.upvotes - b.downvotes - (a.upvotes - a.downvotes) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [initialComments, sort]);

  const addTopLevel = async (content: string) => {
    setIsSubmitting(true);
    try {
      await addComment(contentType, contentId, content);
    } catch (error) {
      console.error("Failed to add comment:", error);
      addToast({ title: "Could not post comment", color: "danger" });
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const addReply = async (parentId: string, content: string) => {
    try {
      await addComment(contentType, contentId, content, parentId);
    } catch (error) {
      console.error("Failed to add reply:", error);
      addToast({ title: "Could not post reply", color: "danger" });
      throw error;
    }
  };

  const handleVote = async (commentId: string, value: number, currentVote?: number) => {
    if (!session) return;
    const newValue = currentVote === value ? 0 : value;
    try {
      await voteComment(commentId, newValue, contentType, contentId);
    } catch (error) {
      console.error("Failed to vote:", error);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    setIsDeleting(true);
    try {
      await deleteComment(pendingDeleteId, contentType, contentId);
      setPendingDeleteId(null);
    } catch (error) {
      console.error("Failed to delete comment:", error);
      addToast({ title: "Could not delete comment", color: "danger" });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="border-t border-divider pt-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Comments <span className="font-normal text-muted-foreground">({total})</span>
        </h2>
        {initialComments.length > 1 && (
          <SegmentedControl
            aria-label="Sort comments"
            value={sort}
            onChange={(key) => setSort(key as 'newest' | 'top')}
            items={[
              { key: 'newest', label: 'Newest' },
              { key: 'top', label: 'Top' },
            ]}
          />
        )}
      </div>

      <div className="mb-6">
        {!mounted ? (
          <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
        ) : session ? (
          <Composer
            avatar={session.user.image}
            placeholder="Add a comment..."
            submitLabel="Comment"
            isSubmitting={isSubmitting}
            onSubmit={addTopLevel}
          />
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-surface p-4 text-center">
            <p className="text-sm text-muted-foreground">
              <Link href="/login" className="font-medium text-foreground underline underline-offset-2 hover:text-theme-accent">Sign in</Link> to leave a comment
            </p>
          </div>
        )}
      </div>

      <div className="space-y-2">
        {sorted.slice(0, visibleCount).map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            session={session}
            mounted={mounted}
            onDelete={setPendingDeleteId}
            onVote={handleVote}
            onReply={addReply}
          />
        ))}
        {initialComments.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">No comments yet. Be the first to share your thoughts.</p>
        )}
      </div>

      {sorted.length > visibleCount && (
        <Button
          size="sm"
          variant="bordered"
          className="mt-4 h-9 rounded-lg border-border font-medium text-foreground"
          onPress={() => setVisibleCount((n) => n + PAGE_SIZE)}
        >
          Show more comments
        </Button>
      )}

      <ConfirmDeleteModal
        isOpen={pendingDeleteId !== null}
        onOpenChange={(open) => { if (!open) setPendingDeleteId(null); }}
        title="Delete comment?"
        description="This also removes its replies and cannot be undone."
        onConfirm={confirmDelete}
        isLoading={isDeleting}
      />
    </section>
  );
};
