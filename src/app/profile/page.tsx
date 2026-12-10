import { getSession } from "@/src/lib/auth-utils";
import { redirect } from "next/navigation";
import ProfileClient from "./profile-client";

export const metadata = {
  title: "Profile",
  robots: { index: false },
};

export default async function ProfilePage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  return <ProfileClient />;
}