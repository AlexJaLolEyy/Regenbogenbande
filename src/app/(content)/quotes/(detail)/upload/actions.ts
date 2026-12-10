"use server"

import { checkUploadPermission } from '@/src/lib/auth-utils';
import { addQuote } from '@/src/lib/db/mutations/quotes';
import { QuoteUploadForm } from '@/src/lib/types/types';
import { parseQuoteActionToBackend } from '@/src/lib/utils/quote-utils';
import { asRoute } from '@/src/lib/routes';
import { redirect } from 'next/navigation';

/**
 * Creates a quote in the database
 */
export async function createQuote(data: QuoteUploadForm) {
  const session = await checkUploadPermission();

  // Always attribute to the signed-in user (client-supplied uploadedBy is ignored)
  data.uploadedBy = {
    id: session.user.id,
    username: session.user.name,
    profilePicture: session.user.image || null,
    status: 'ACTIVE'
  };

  // Parse and convert using extracted utility
  const quoteData = await parseQuoteActionToBackend(data);

  // Add to database
  const createdQuote = await addQuote(quoteData);

  // Redirect to the quote detail page
  redirect(asRoute(`/quotes/${createdQuote.id}/`));
}
