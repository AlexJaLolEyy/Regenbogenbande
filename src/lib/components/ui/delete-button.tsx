'use client';

import { deletePicture, deleteQuote, deleteVideo } from '@/src/lib/actions/delete-actions';
import { useSession } from '@/src/lib/auth-client';
import { useOverlayState } from "@heroui/react";
import { addToast } from "@/src/lib/heroui";
import { useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { asRoute } from '@/src/lib/routes';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { canDelete, getEffectiveRole } from '../../auth-utils-shared';
import { queryKeys } from '../../queries/query-keys';
import { ConfirmDeleteModal } from './confirm-delete-modal';

type ContentType = 'video' | 'picture' | 'quote';

interface DeleteContentOptions {
    id: string;
    type: ContentType;
    ownerId: string;
    redirectUrl: string;
}

/** Delete action, query invalidation and redirect for one content item. */
export function useDeleteContent({ id, type, ownerId, redirectUrl }: DeleteContentOptions) {
    const { data: session } = useSession();
    const router = useRouter();
    const queryClient = useQueryClient();
    const [isDeleting, setIsDeleting] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // Avoids an SSR/client mismatch: the session is only known on the client.
        setMounted(true);
    }, []);

    // Same rule as the server (owner/admin anything, members only their own)
    const allowed = mounted && canDelete(getEffectiveRole(session), session?.user?.id === ownerId);

    const remove = useCallback(async () => {
        setIsDeleting(true);
        try {
            if (type === 'video') {
                await deleteVideo(id);
                queryClient.invalidateQueries({ queryKey: queryKeys.videos.all });
            }
            if (type === 'picture') {
                await deletePicture(id);
                queryClient.invalidateQueries({ queryKey: queryKeys.pictures.all });
            }
            if (type === 'quote') {
                await deleteQuote(id);
                queryClient.invalidateQueries({ queryKey: queryKeys.quotes.all });
            }
            router.push(asRoute(redirectUrl));
            router.refresh();
        } catch (error) {
            console.error('Delete failed:', error);
            addToast({ title: 'Could not delete', description: 'Please try again.', color: 'danger' });
        } finally {
            setIsDeleting(false);
        }
    }, [id, queryClient, redirectUrl, router, type]);

    return { allowed, isDeleting, remove };
}

interface DeleteButtonProps extends DeleteContentOptions {
    title?: string;
}

/** Thin icon-button wrapper around the shared hook and modal. */
export function DeleteButton({ title, ...options }: DeleteButtonProps) {
    const { isOpen, open: onOpen, setOpen: onOpenChange } = useOverlayState();
    const { allowed, isDeleting, remove } = useDeleteContent(options);

    if (!allowed) return null;

    return (
        <>
            <button
                onClick={onOpen}
                disabled={isDeleting}
                className="rounded-lg p-2 text-danger transition-colors hover:bg-danger/10 disabled:opacity-50"
                title={`Delete ${options.type}`}
                aria-label={`Delete ${options.type}`}
            >
                <Trash2 size={16} />
            </button>
            <ConfirmDeleteModal
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                title={`Delete ${options.type}?`}
                description={`Delete "${title ?? `this ${options.type}`}"? This removes it for everyone and cannot be undone.`}
                onConfirm={remove}
                isLoading={isDeleting}
            />
        </>
    );
}
