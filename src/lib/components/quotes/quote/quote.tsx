'use client'

import { computeBubbleLayout } from "../bubble-layout";
import { cn } from '@/src/lib/utils';
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import Link from 'next/link';
import { QuoteListItem } from '../../../types/types';
import { Rating } from '../../shared/rating';
import { MediaCard, Views } from '../../ui/media-card';
import { formatDate, relativeDate } from "@/src/lib/utils/format";

const MAX_PREVIEW = 4;

export default function QuoteComponent({ quote }: { quote: QuoteListItem }) {
  const displayMessages = quote.messages.slice(0, MAX_PREVIEW);
  const remaining = Math.max(0, quote.messages.length - MAX_PREVIEW);

  const layout = computeBubbleLayout(displayMessages.map((m) => (m.isContext ? null : m.user.id)));

  return (
    <Link href={`/quotes/${quote.id}`} className="mb-3 block md:mb-4 h-full rounded-lg focus-visible:outline-2 outline-theme-accent">
      <MediaCard isNew={quote.isSeen === false} className="flex break-inside-avoid flex-col">
        <div className="flex-1 space-y-3 bg-surface px-5 pb-4 pt-5">
          {displayMessages.map((msg, idx) => {
            if (msg.isContext) {
              return (
                <div key={msg.id} className="flex w-full justify-center px-2">
                  <div className="max-w-[90%] rounded-full border border-border bg-default px-4 py-1.5 text-center text-caption italic text-muted-foreground">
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
                    'max-w-[85%] whitespace-pre-wrap wrap-break-word rounded-lg border border-border p-3 text-sm leading-relaxed',
                    idx === 0 && 'text-base',
                    isRight ? 'rounded-tr-none bg-default' : 'rounded-tl-none bg-card'
                  )}
                >
                  {!sameAsPrev && (
                    <span className="mb-1 block text-caption font-medium text-muted-foreground">{msg.user.username}</span>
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
    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-divider bg-card px-4 py-3">
      <UploaderBlock user={quote.uploadedBy} />
      <div className="flex shrink-0 flex-col items-end gap-1">
        <div className="flex items-center gap-3">
          {remaining > 0 && (
            <span className="rounded-full bg-default px-2 py-0.5 text-caption font-medium text-muted-foreground">
              +{remaining}
            </span>
          )}
          <Views count={quote.views} />
          <Rating value={quote.averageRating} />
        </div>
        <span className="text-xs text-muted-foreground" title={formatDate(quote.createdAt)}>
          {relativeDate(quote.createdAt)}
        </span>
      </div>
    </div>
  );
}

function UploaderBlock({ user }: { user: QuoteListItem["uploadedBy"] }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <UserAvatar
        src={user?.profilePicture || undefined}
        name={user?.username?.[0]?.toUpperCase() || "?"}
        className="h-9 w-9 shrink-0 text-sm"
      />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-caption text-muted-foreground">Uploaded by</span>
        <span className="truncate text-sm font-medium text-foreground">{user?.username || "Unknown"}</span>
      </span>
    </span>
  );
}
