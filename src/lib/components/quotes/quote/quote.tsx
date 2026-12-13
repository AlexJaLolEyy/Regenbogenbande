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
      <MediaCard className="flex break-inside-avoid flex-col">
        <div className="flex-1 space-y-3 p-4">
          {displayMessages.map((msg, idx) => {
            if (msg.isContext) {
              return (
                <div key={msg.id} className="flex w-full justify-center px-2">
                  <div className="max-w-[90%] text-center text-meta italic text-muted-foreground">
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
                    'max-w-[85%] whitespace-pre-wrap wrap-break-word rounded-lg bg-default p-3 text-body-lg leading-relaxed',
                    isRight ? 'rounded-br-sm' : 'rounded-bl-sm'
                  )}
                >
                  {!sameAsPrev && (
                    <span className="mb-0.5 block text-caption font-medium text-muted-foreground">{msg.user.username}</span>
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
    <div className="mx-4 flex shrink-0 items-center justify-between gap-3 border-t border-divider py-3">
      <p className="flex min-w-0 items-center gap-1.5 truncate text-meta tabular-nums text-muted-foreground" title={formatDate(quote.createdAt)}>
        {quote.isSeen === false && (
          <span className="size-1.5 shrink-0 rounded-full bg-theme-accent">
            <span className="sr-only">New</span>
          </span>
        )}
        <span className="truncate">
          {quote.uploadedBy?.username || "Unknown"} · {relativeDate(quote.createdAt)}
        </span>
      </p>
      <div className="flex shrink-0 items-center gap-3">
        {remaining > 0 && <span className="text-caption font-medium text-muted-foreground">+{remaining}</span>}
        <Views count={quote.views} />
        <Rating value={quote.averageRating} />
      </div>
    </div>
  );
}
