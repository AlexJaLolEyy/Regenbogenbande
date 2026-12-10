import ContentAdminView from "./content-admin-view";
import { getPublishedContent } from "./actions";

export default async function ContentAdminPage() {
  const initialPublished = await getPublishedContent("video", 1);
  return <ContentAdminView initialPublished={initialPublished} />;
}