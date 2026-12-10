import AdminUsersView, { type AdminUser, type Invite } from "./users-admin-view";
import { getInvites, getUsers } from "./actions";

export default async function AdminUsersPage() {
  const [usersResult, invitesData] = await Promise.all([getUsers(), getInvites()]);
  const { realUsers, anonymousCount } = usersResult as { realUsers: AdminUser[]; anonymousCount: number };

  return (
    <AdminUsersView
      initial={{
        users: realUsers,
        anonymousCount,
        invites: invitesData as Invite[],
      }}
    />
  );
}