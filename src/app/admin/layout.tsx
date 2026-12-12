import { getSession } from "@/src/lib/auth-utils";
import { getEffectiveRole } from "@/src/lib/auth-utils-shared";
import { redirect } from "next/navigation";
import { Suspense } from "react";

/**
 * Reads the session and redirects non-admin members. Lives inside a Suspense
 * boundary so the layout shell can be prerendered (Cache Components).
 */
async function AdminGate({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const role = getEffectiveRole(session);
  if (role !== "admin" && role !== "owner") {
    redirect("/");
  }
  return <>{children}</>;
}

/**
 * Shared chrome for all admin pages.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full w-full overflow-x-hidden text-foreground">
      <Suspense fallback={null}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </div>
  );
}
