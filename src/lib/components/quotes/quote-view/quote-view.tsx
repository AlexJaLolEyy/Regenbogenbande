"use client";

import { computeBubbleLayout } from "../bubble-layout";
import { incrementView } from '@/src/lib/actions/views';
import { queryKeys } from '@/src/lib/queries/query-keys';
import { useQueryClient } from '@tanstack/react-query';
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import { cn } from '@/src/lib/utils';
import { Comment, Quote } from '@/src/lib/types/types';
import { Button } from '@/src/lib/heroui';
import { ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CommentsSection } from '../../shared/comments-section';
import { InfoPanel } from '../../shared/info-panel';
import { RatingModal } from '../../shared/rating-modal';
import { ActionBar, Stage, ViewPage } from '../../shared/view-parts';

export default function QuoteView({ quote, initialComments = [] }: { quote: Quote, initialComments?: Comment[] }) {
    const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [fade, setFade] = useState({ top: false, bottom: false, overflowing: false });
    const wellRef = useRef<HTMLDivElement>(null);

    const viewIncrementedRef = useRef(false);

    const queryClient = useQueryClient();
    useEffect(() => {
        if (!viewIncrementedRef.current) {
            viewIncrementedRef.current = true;
            incrementView('quote', quote.id).then(() => {
                // lists show a "New" badge, refresh them so it disappears
                queryClient.invalidateQueries({ queryKey: queryKeys.quotes.lists() });
            });
        }
    }, [quote.id, queryClient]);

    // Fade masks only show while there is more content in that direction.
    const updateFade = useCallback(() => {
        const el = wellRef.current;
        if (!el) return;
        const overflowing = el.scrollHeight > el.clientHeight + 1;
        setFade({
            overflowing,
            top: overflowing && el.scrollTop > 4,
            bottom: overflowing && el.scrollTop + el.clientHeight < el.scrollHeight - 4,
        });
    }, []);

    useEffect(() => {
        updateFade();
        const el = wellRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(updateFade);
        observer.observe(el);
        return () => observer.disconnect();
    }, [updateFade, expanded, quote.messages.length]);

    // Bubble side flips only when the speaker changes, so consecutive
    // messages from the same user stay on the same side.
    const layout = computeBubbleLayout(quote.messages.map((m) => (m.isContext ? null : m.user.id)), true);
    const title = `Quote by ${quote.uploadedBy.username}`;

    return (
        <ViewPage
            backHref="/quotes"
            title={title}
            stage={
                <div className="space-y-2">
                    <Stage className="flex flex-col">
                        <div className="relative">
                            <div
                                ref={wellRef}
                                onScroll={updateFade}
                                className={cn(
                                    'space-y-2 overflow-y-auto p-6 custom-scrollbar md:p-10',
                                    !expanded && 'max-h-[min(60svh,640px)]'
                                )}
                            >
                                {quote.messages.length === 0 && (
                                    <p className="py-16 text-center text-sm text-muted-foreground">This quote has no messages yet.</p>
                                )}
                                {quote.messages.map((msg, idx) => {
                                    if (msg.isContext) {
                                        return (
                                            <div key={msg.id ?? idx} className="flex w-full justify-center py-3">
                                                <div className="max-w-[85%] rounded-xl border border-border bg-muted px-5 py-2 text-center text-xs text-muted-foreground">
                                                    {msg.message}
                                                </div>
                                            </div>
                                        );
                                    }

                                    const { isRight, sameAsPrev } = layout[idx];

                                    return (
                                        <motion.div
                                            key={msg.id ?? idx}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={cn('flex gap-4', isRight && 'flex-row-reverse', !sameAsPrev && idx > 0 && 'pt-4')}
                                        >
                                            <UserAvatar
                                                src={msg.user.profilePicture || undefined}
                                                name={msg.user.username?.[0]?.toUpperCase()}
                                                size="sm"
                                                className={cn('mt-1 shrink-0 border border-border', sameAsPrev && 'invisible')}
                                            />
                                            <div className={cn('flex max-w-[80%] flex-col gap-1 md:max-w-[70%]', isRight && 'items-end')}>
                                                {!sameAsPrev && (
                                                    <span className="text-xs font-medium text-muted-foreground">{msg.user.username}</span>
                                                )}
                                                <div
                                                    className={cn(
                                                        'rounded-2xl border border-border p-4 text-sm leading-relaxed md:text-base',
                                                        isRight ? 'rounded-tr-sm bg-muted' : 'rounded-tl-sm bg-surface'
                                                    )}
                                                >
                                                    {msg.message}
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                            <div
                                aria-hidden
                                className={cn(
                                    'pointer-events-none absolute inset-x-0 top-0 h-10 bg-linear-to-b from-card to-transparent transition-opacity',
                                    fade.top ? 'opacity-100' : 'opacity-0'
                                )}
                            />
                            <div
                                aria-hidden
                                className={cn(
                                    'pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-card to-transparent transition-opacity',
                                    fade.bottom ? 'opacity-100' : 'opacity-0'
                                )}
                            />
                        </div>
                    </Stage>
                    {(fade.overflowing || expanded) && (
                        <Button
                            size="sm"
                            variant="light"
                            className="h-8 rounded-lg text-muted-foreground"
                            startContent={expanded ? <ChevronsDownUp size={14} /> : <ChevronsUpDown size={14} />}
                            onPress={() => setExpanded((v) => !v)}
                        >
                            {expanded ? 'Collapse conversation' : 'Expand conversation'}
                        </Button>
                    )}
                </div>
            }
            panel={
                <InfoPanel
                    title={title}
                    actions={
                        <ActionBar
                            type="quote"
                            id={quote.id}
                            ownerId={quote.uploadedBy.id}
                            title={title}
                            onRate={() => setIsRatingModalOpen(true)}
                        />
                    }
                    uploader={quote.uploadedBy}
                    date={quote.createdAt}
                    uploadedAt={quote.uploadedAt}
                    views={quote.views}
                    rating={quote.averageRating}
                    participants={quote.participants}
                    details={[{ label: 'Messages', value: String(quote.messages.length) }]}
                    isPublic={quote.isPublic}
                />
            }
            below={<CommentsSection contentType="quote" contentId={quote.id} initialComments={initialComments} />}
        >
            <RatingModal
                contentType="quote"
                contentId={quote.id}
                isOpen={isRatingModalOpen}
                onOpenChange={setIsRatingModalOpen}
            />
        </ViewPage>
    );
}
