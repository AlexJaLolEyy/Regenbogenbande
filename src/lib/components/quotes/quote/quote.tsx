'use client'

import { computeBubbleLayout } from "../bubble-layout";
import { cn } from '@/src/lib/utils';
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import Link from 'next/link';
import { QuoteListItem } from '../../../types/types';
import { Rating } from '../../shared/rating';
import { MediaCard, ParticipantStack, Views } from '../../ui/media-card';
import { formatDate, relativeDate } from "@/src/lib/utils/format";

const MAX_PREVIEW = 4;

export default function QuoteComponent({ quote }: { quote: QuoteListItem }) {
  const displayMessages = quote.messages.slice(0, MAX_PREVIEW);
  const remaining = Math.max(0, quote.messages.length - MAX_PREVIEW);

  const layout = computeBubbleLayout(displayMessages.map((m) => (m.isContext ? null : m.user.id)));

  return (
    <Link href={`/quotes/${quote.id}`} className="mb-6 block h-full rounded-2xl focus-visible:outline-2 outline-theme-accent">
      <MediaCard isNew={quote.isSeen === false} className="flex break-inside-avoid flex-col">
        <div className="flex-1 space-y-3 bg-surface px-5 pb-4 pt-5">
          {displayMessages.map((msg, idx) => {
            if (msg.isContext) {
              return (
                <div key={msg.id} className="flex w-full justify-center px-2">
                  <div className="max-w-[90%] rounded-full border border-border bg-default px-4 py-1.5 text-center text-[11px] italic text-muted-foreground">
                    {msg.message}
                  </div>
                </div>
              );
            }

            const { isRight, sameAsPrev } = layout[idx];

            return (
              <div key={msg.id} className={cn('flex gap-3', isRight && 'flex-row-reverse', sameAsPrev && '-mt-1.5')}>
                <UserAvatar
                  src={msg.user.profilePicture || undefined}
                  name={msg.user.username?.[0]?.toUpperCase()}
                  size="sm"
                  className={cn('mt-1 h-6 w-6 shrink-0', sameAsPrev && 'invisible')}
                />
                <div
                  className={cn(
                    'max-w-[85%] whitespace-pre-wrap wrap-break-word rounded-2xl border border-border p-3 text-sm leading-relaxed',
                    idx === 0 && 'text-base',
                    isRight ? 'rounded-tr-none bg-default' : 'rounded-tl-none bg-card'
                  )}
                >
                  {!sameAsPrev && (
                    <span className="mb-1 block text-[11px] font-medium text-muted-foreground">{msg.user.username}</span>
                  )}
                  {msg.message}
                </div>
              </div>
            );
          })}
        </div>

        <QuoteCardFooter quote={quote} remaining={remaining} />
      </MediaCard>
    </Link>
  );
}

function QuoteCardFooter({ quote, remaining }: { quote: QuoteListItem; remaining: number }) {
  return (
    <div className="shrink-0 space-y-2 border-t border-divider bg-card p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <UploaderLine user={quote.uploadedBy} />
          {quote.participants?.length > 0 && (
            <div className="mt-1.5 pl-0.5">
              <ParticipantStack
                participants={quote.participants}
                max={4}
                tone="card"
                avatarClassName="h-5 w-5 -ml-1.5 text-[10px] first:ml-0"
              />
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {remaining > 0 && (
            <span className="rounded-full bg-default px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              +{remaining} messages
            </span>
          )}
          <div className="flex items-center gap-3">
            <Views count={quote.views} />
            <Rating value={quote.averageRating} />
          </div>
        </div>
      </div>
      <div className="flex justify-end">
        <span className="text-xs text-muted-foreground" title={formatDate(quote.createdAt)}>
          {relativeDate(quote.createdAt)}
        </span>
      </div>
    </div>
  );
}

function UploaderLine({ user }: { user: QuoteListItem["uploadedBy"] }) {
  return (
    <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
      <UserAvatar
        src={user?.profilePicture || undefined}
        name={user?.username?.[0]?.toUpperCase() || "?"}
        className="h-6 w-6 shrink-0 text-[11px]"
      />
      <span className="truncate font-medium text-foreground">{user?.username || "Unknown"}</span>
    </span>
  );
}