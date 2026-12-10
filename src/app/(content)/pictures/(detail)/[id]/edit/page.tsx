import { getSession } from "@/src/lib/auth-utils";
import PictureEdit from "@/src/lib/components/pictures/picture-edit/picture-edit";
import { getPictureById } from "@/src/lib/db/selects/pictures";
import { Picture } from "@/src/lib/types/types";
import { notFound } from "next/navigation";


export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const session = await getSession();
  const selectedPicture = await getPictureById(id, session);
  if (!selectedPicture) notFound();

  return (
      <PictureEdit picture={selectedPicture as Picture}></PictureEdit>
  )
}
