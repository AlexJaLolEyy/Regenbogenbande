import { getSession } from "@/src/lib/auth-utils";
import { getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { redirect } from "next/navigation";

/**
 * Shared chrome for all admin pages. Non-admin members are redirected at the layout.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const role = getEffectiveRole(session);
  if (role !== "admin" && role !== "owner") {
    redirect("/");
  }

  return <div className="h-full w-full overflow-x-hidden text-foreground">{children}</div>;
}