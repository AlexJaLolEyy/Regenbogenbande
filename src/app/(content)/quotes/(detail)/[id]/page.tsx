import { getComments } from "@/src/lib/actions/comments";
import { incrementView } from "@/src/lib/actions/views";
import { getSession } from "@/src/lib/auth-utils";
import QuoteView from "@/src/lib/components/quotes/quote-view/quote-view";
import { DetailPageFallback } from "@/src/lib/components/ui/detail-page-fallback";
import { getQuoteById } from "@/src/lib/db/selects/quotes";
import { Quote } from "@/src/lib/types/types";
import { after } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type PageProps = { params: Promise<{ id: string }> };

async function QuoteDetail({ params }: PageProps) {
  const { id } = await params;
  const session = await getSession();
  const selectedQuote = await getQuoteById(id, session);
  if (!selectedQuote) notFound();

  after(() => incrementView("quote", id));

  const initialComments = await getComments("quote", id);

  return <QuoteView quote={selectedQuote as Quote} initialComments={initialComments} />;
}

export default function Page(props: PageProps) {
  return (
    <>
      <Suspense fallback={<DetailPageFallback />}>
        <QuoteDetail params={props.params} />
      </Suspense>
    </>
  );
}