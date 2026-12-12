"use client"

import { SearchInput, TextInputField } from "@/src/lib/components/ui/form-fields";
import { SegmentedControl } from "@/src/lib/components/ui/segmented-control";
import { useSession } from "@/src/lib/auth-client"
import type { EffectiveRole } from "@/src/lib/auth-utils-shared"
import { RolePill } from "@/src/lib/components/navigation/role-pill"
import { ModalHeading } from "@/src/lib/components/ui/modal-heading"
import { UserAvatar } from "@/src/lib/components/ui/user-avatar"
import { cn } from "@/src/lib/utils"
import { formatDate } from "@/src/lib/utils/format"
import { Button, Modal, Table, Tooltip, useOverlayState, type SortDescriptor } from "@heroui/react";
import { addToast } from "@/src/lib/heroui";
import { AnimatePresence, motion } from "motion/react"
import { ListPanel } from "@/src/lib/components/ui/media-card"
import { AdminUsersSkeleton } from "@/src/lib/components/ui/admin-skeletons"
import { PageHeader } from "@/src/lib/components/ui/page-header"
import { PageShell } from "@/src/lib/components/ui/page-shell"
import { Copy, Lock, Mail, RotateCcw, Search, ShieldMinus, ShieldPlus, Trash2, UserPlus, UsersRound } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { createInvite, deleteInvite, deleteUser, getInvites, getUsers, restoreUser, updateUserRole } from "./actions"

export type AdminUser = {
    id: string
    name: string
    email: string | null
    role: string | null
    image: string | null
    discordId: string | null
    status: string
    createdAt: Date
}

export type Invite = {
    id: string
    discordId: string
    discordName: string | null
    role: string
    usedAt: Date | null
    createdAt: Date
}

const roles = [
    { label: "Owner", value: "owner" },
    { label: "Admin", value: "admin" },
    { label: "Member", value: "member" },
]

const ROLE_CHOICES = [
    { label: "Member", value: "member", description: "Can browse, upload and comment." },
    { label: "Admin", value: "admin", description: "Can also manage users and content." },
]

const ROLE_FILTERS = [{ label: "All", value: "all" }, ...roles]

const tableHead = "bg-transparent py-4 text-[11px] font-medium text-muted-foreground"

const asRole = (role: string | null): EffectiveRole =>
    role === "owner" || role === "admin" ? role : "member"

/** Status as a colored dot + label: Active = success, Invited = warning, Disabled = faint. */
function StatusDot({ status }: { status: string }) {
    const tone =
        status === "ACTIVE" ? "bg-success" : status === "INVITED" ? "bg-warning" : "bg-faint"
    const label = status.charAt(0) + status.slice(1).toLowerCase()
    return (
        <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <span className={cn("h-2 w-2 rounded-full", tone)} />
            {label}
        </span>
    )
}

function Identity({ user }: { user: AdminUser }) {
    return (
        <div className="flex min-w-0 items-center gap-3">
            <UserAvatar src={user.image || undefined} name={user.name?.[0]} className="h-9 w-9 shrink-0" />
            <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
                <span className="truncate text-xs text-muted-foreground">{user.email || "No email linked"}</span>
            </div>
        </div>
    )
}

type UsersAdminInitial = {
    users: AdminUser[];
    anonymousCount: number;
    invites: Invite[];
};

export default function AdminUsersView({ initial }: { initial: UsersAdminInitial }) {
    const [users, setUsers] = useState<AdminUser[]>(initial.users)
    const [anonymousCount, setAnonymousCount] = useState(initial.anonymousCount)
    const [invites, setInvites] = useState<Invite[]>(initial.invites)
    const [isLoading, setIsLoading] = useState(false)
    const [activeTab, setActiveTab] = useState<"users" | "invites">("users")
    const [roleFilter, setRoleFilter] = useState("all")

    // Search with debounce
    const [filterValue, setFilterValue] = useState("")
    const [debouncedFilterValue, setDebouncedFilterValue] = useState("")

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedFilterValue(filterValue), 500)
        return () => clearTimeout(timer)
    }, [filterValue])

    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "createdAt",
        direction: "descending",
    })
    const { isOpen, open: onOpen, setOpen: onOpenChange } = useOverlayState()

    // Create invite form state
    const [newDiscordId, setNewDiscordId] = useState("")
    const [newDiscordName, setNewDiscordName] = useState("")
    const [newRole, setNewRole] = useState("member")
    const [createResult, setCreateResult] = useState<{ success: boolean; error?: string } | null>(null)
    const [isCreating, setIsCreating] = useState(false)

    // Delete user state
    const { isOpen: isDeleteOpen, open: onDeleteOpen, setOpen: onDeleteOpenChange } = useOverlayState()
    const [userToDelete, setUserToDelete] = useState<string | null>(null)

    // Delete invite state
    const { isOpen: isDeleteInviteOpen, open: onDeleteInviteOpen, setOpen: onDeleteInviteOpenChange } = useOverlayState()
    const [inviteToDelete, setInviteToDelete] = useState<string | null>(null)

    const showError = (title: string) => addToast({ title, color: "danger" })

    const { data: session } = useSession()

    const loadData = async () => {
        setIsLoading(true)
        try {
            const [usersResult, invitesData] = await Promise.all([getUsers(), getInvites()])
            const { realUsers, anonymousCount } = usersResult as { realUsers: AdminUser[]; anonymousCount: number }
            setUsers(realUsers)
            setAnonymousCount(anonymousCount)
            setInvites(invitesData as Invite[])
        } catch (error) {
            console.error("Failed to load data", error)
            showError("Could not load users")
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const roleCounts = useMemo(() => {
        const counts: Record<string, number> = { all: users.length, owner: 0, admin: 0, member: 0 }
        for (const u of users) counts[asRole(u.role)]++
        return counts
    }, [users])

    const sortedUsers = useMemo(() => {
        let filtered = [...users]
        if (roleFilter !== "all") filtered = filtered.filter((u) => asRole(u.role) === roleFilter)
        if (debouncedFilterValue) {
            const q = debouncedFilterValue.toLowerCase()
            filtered = filtered.filter(
                (user) =>
                    user.name.toLowerCase().includes(q) ||
                    user.email?.toLowerCase().includes(q) ||
                    user.discordId?.includes(debouncedFilterValue)
            )
        }

        return filtered.sort((a, b) => {
            const first = a[sortDescriptor.column as keyof AdminUser] ?? ""
            const second = b[sortDescriptor.column as keyof AdminUser] ?? ""
            const cmp = first < second ? -1 : first > second ? 1 : 0
            return sortDescriptor.direction === "descending" ? -cmp : cmp
        })
    }, [users, roleFilter, debouncedFilterValue, sortDescriptor])

    const handleCreateInvite = async () => {
        setIsCreating(true)
        setCreateResult(null)
        const res = await createInvite(newDiscordId, newDiscordName, newRole)
        if (res.success) {
            setCreateResult({ success: true })
            setNewDiscordId("")
            setNewDiscordName("")
            setNewRole("member")
            loadData()
        } else {
            setCreateResult(res)
        }
        setIsCreating(false)
    }

    const handleDeleteInvite = (inviteId: string) => {
        setInviteToDelete(inviteId)
        onDeleteInviteOpen()
    }

    const confirmDeleteInvite = async () => {
        if (!inviteToDelete) return
        setIsLoading(true)
        try {
            const res = await deleteInvite(inviteToDelete)
            if (res.success) {
                loadData()
                onDeleteInviteOpenChange(false)
            } else {
                showError(res.error || "Failed to delete invite")
            }
        } catch (error) {
            console.error("Failed to delete invite", error)
            showError("Failed to delete invite")
        } finally {
            setIsLoading(false)
            setInviteToDelete(null)
        }
    }

    const handleRoleChange = async (userId: string, nextRole: string) => {
        if (!nextRole) return
        if (session?.user?.id === userId && nextRole !== "admin") {
            showError("You cannot remove your own admin status. Ask another admin to do it.")
            return
        }
        await updateUserRole(userId, nextRole)
        loadData()
    }

    const handleDeleteUser = async (userId: string) => {
        if (session?.user?.id === userId) {
            showError("You cannot delete your own account.")
            return
        }
        setUserToDelete(userId)
        onDeleteOpen()
    }

    const confirmDeleteUser = async () => {
        if (!userToDelete) return

        setIsLoading(true)
        try {
            const res = await deleteUser(userToDelete)
            if (res.success) {
                loadData()
                onDeleteOpenChange(false)
            } else {
                showError(res.error || "Failed to delete user")
            }
        } catch (error) {
            console.error("Failed to delete user", error)
            showError("Failed to delete user")
        } finally {
            setIsLoading(false)
            setUserToDelete(null)
        }
    }


    const handleRestore = async (userId: string) => {
        const res = await restoreUser(userId)
        if (!res.success) showError(res.error || "Failed to restore user")
        loadData()
    }

    const copyDiscordId = async (discordId: string) => {
        try {
            await navigator.clipboard.writeText(discordId)
            addToast({ title: "Discord ID copied", color: "success" })
        } catch {
            showError("Could not copy the ID")
        }
    }

    const renderActions = (user: AdminUser) => {
        const copy = user.discordId ? (
            <Tooltip delay={0} closeDelay={0}>
                <Button isIconOnly size="sm" variant="ghost" aria-label="Copy Discord ID" className="rounded-xl text-muted-foreground hover:text-foreground" onPress={() => copyDiscordId(user.discordId!)}>
                    <Copy size={16} />
                </Button>
                <Tooltip.Content>Copy Discord ID</Tooltip.Content>
            </Tooltip>
        ) : null
        if (user.role === "owner") {
            return (
                <>
                    {copy}
                    <Tooltip delay={0} closeDelay={0}>
                        <span tabIndex={0} className="flex h-8 w-8 items-center justify-center text-faint"><Lock size={16} /></span>
                        <Tooltip.Content>The owner cannot be changed</Tooltip.Content>
                    </Tooltip>
                </>
            )
        }
        if (session?.user?.id === user.id) {
            return (
                <>
                    {copy}
                    <span className="rounded-full border border-border bg-default px-2 py-0.5 text-[11px] text-muted-foreground">You</span>
                </>
            )
        }
        const isAdmin = user.role === "admin"
        return (
            <>
                {copy}
                <Tooltip delay={0} closeDelay={0}>
                    <Button
                        isIconOnly
                        size="sm"
                        variant="ghost"
                        aria-label={isAdmin ? "Make member" : "Make admin"}
                        className="rounded-xl text-muted-foreground hover:text-foreground"
                        onPress={() => handleRoleChange(user.id, isAdmin ? "member" : "admin")}
                    >
                        {isAdmin ? <ShieldMinus size={18} /> : <ShieldPlus size={18} />}
                    </Button>
                    <Tooltip.Content>{isAdmin ? "Make member" : "Make admin"}</Tooltip.Content>
                </Tooltip>
                {user.status === "DISABLED" ? (
                    <Tooltip delay={0} closeDelay={0}>
                        <Button isIconOnly size="sm" variant="ghost" aria-label="Restore access" className="rounded-xl text-success hover:bg-success/10" onPress={() => handleRestore(user.id)}>
                            <RotateCcw size={18} />
                        </Button>
                        <Tooltip.Content>Restore access</Tooltip.Content>
                    </Tooltip>
                ) : (
                    <Tooltip delay={0} closeDelay={0}>
                        <Button isIconOnly size="sm" variant="ghost" aria-label="Remove access" className="rounded-xl text-danger hover:bg-danger/10" onPress={() => handleDeleteUser(user.id)}>
                            <Trash2 size={18} />
                        </Button>
                        <Tooltip.Content>Remove access</Tooltip.Content>
                    </Tooltip>
                )}
            </>
        )
    }
    return (
        <PageShell variant="default" className="mx-auto w-full max-w-350">
                <PageHeader
                    icon={UsersRound}
                    title="Users"
                    subtitle="Manage who has access and what they can do."
                    actions={
                        <Button
                            onPress={() => { setCreateResult(null); setNewRole("member"); onOpen(); }}
                            className="h-9 rounded-xl bg-foreground px-3.5 text-sm font-medium text-background hover:opacity-90"
                        >
                            <UserPlus size={16} />
                            New invite
                        </Button>
                    }
                />

                <div className="mb-6 mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <SegmentedControl
                        aria-label="User management"
                        value={activeTab}
                        onChange={(key) => setActiveTab(key as "users" | "invites")}
                        items={[
                            { key: "users", label: `Active · ${users.length}` },
                            { key: "invites", label: `Invites · ${invites.length}` },
                        ]}
                    />
                    <span className="text-xs text-muted-foreground">Guest sessions so far: <span className="font-medium text-foreground">{anonymousCount}</span></span>
                </div>

                <div className="flex min-h-0 flex-1 flex-col">
                <AnimatePresence mode="wait">
                    {activeTab === "users" ? (
                        <motion.div key="users" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex min-h-0 flex-1 flex-col gap-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                <SearchInput aria-label="Search users" placeholder="Search by name, email or ID..." value={filterValue} onChange={setFilterValue} className="w-full sm:max-w-sm" />
                                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by role">
                                    {ROLE_FILTERS.map((r) => (
                                        <button
                                            key={r.value}
                                            type="button"
                                            aria-pressed={roleFilter === r.value}
                                            onClick={() => setRoleFilter(r.value)}
                                            className={cn(
                                                "rounded-full border px-3 py-1 text-xs transition-colors focus-visible:outline-2 outline-theme-accent",
                                                roleFilter === r.value
                                                    ? "border-transparent bg-accent-soft font-medium text-theme-accent"
                                                    : "border-border text-muted-foreground hover:text-foreground"
                                            )}
                                        >
                                            {r.label} · {roleCounts[r.value] ?? 0}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex min-h-0 flex-1 flex-col">
                            <ListPanel edgeFade>
                            {isLoading ? (
                                <AdminUsersSkeleton />
                            ) : (
                            <>
                            <div className="space-y-3 md:hidden">
                                {sortedUsers.map((user) => (
                                    <div key={user.id} className="space-y-3 rounded-2xl border border-border bg-card/70 p-4">
                                        <div className="flex items-start justify-between gap-2">
                                            <Identity user={user} />
                                            <div className="flex shrink-0 items-center">{renderActions(user)}</div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <RolePill role={asRole(user.role)} />
                                            <StatusDot status={user.status} />
                                            <span className="text-xs text-faint">Joined {formatDate(user.createdAt)}</span>
                                        </div>
                                    </div>
                                ))}
                                {sortedUsers.length === 0 && (
                                    <p className="py-12 text-center text-sm text-muted-foreground">No users match your filters.</p>
                                )}
                            </div>

                            <div className="hidden md:block">
                                <Table className="bg-transparent">
                                    <Table.ScrollContainer>
                                        <Table.Content aria-label="Users" className="min-w-190" sortDescriptor={sortDescriptor} onSortChange={setSortDescriptor}>
                                            <Table.Header>
                                                <Table.Column id="name" isRowHeader allowsSorting className={cn(tableHead, "pl-6")}>
                                                    {({ sortDirection }) => <Table.SortableColumnHeader sortDirection={sortDirection}>User</Table.SortableColumnHeader>}
                                                </Table.Column>
                                                <Table.Column id="discordId" className={tableHead}>Discord ID</Table.Column>
                                                <Table.Column id="role" allowsSorting className={tableHead}>
                                                    {({ sortDirection }) => <Table.SortableColumnHeader sortDirection={sortDirection}>Role</Table.SortableColumnHeader>}
                                                </Table.Column>
                                                <Table.Column id="status" allowsSorting className={tableHead}>
                                                    {({ sortDirection }) => <Table.SortableColumnHeader sortDirection={sortDirection}>Status</Table.SortableColumnHeader>}
                                                </Table.Column>
                                                <Table.Column id="createdAt" allowsSorting className={tableHead}>
                                                    {({ sortDirection }) => <Table.SortableColumnHeader sortDirection={sortDirection}>Joined</Table.SortableColumnHeader>}
                                                </Table.Column>
                                                <Table.Column id="actions" className={cn(tableHead, "pr-6 text-end")}>Actions</Table.Column>
                                            </Table.Header>
                                            <Table.Body
                                                items={sortedUsers}
                                                renderEmptyState={() => <div className="py-16 text-center text-sm text-muted-foreground">No users match your filters.</div>}
                                            >
                                                {(user) => (
                                                    <Table.Row id={user.id}>
                                                        <Table.Cell className="pl-6"><Identity user={user} /></Table.Cell>
                                                        <Table.Cell>
                                                            <code className="rounded-lg border border-border bg-default px-2 py-1 font-mono text-[11px] text-muted-foreground">{user.discordId || "N/A"}</code>
                                                        </Table.Cell>
                                                        <Table.Cell><RolePill role={asRole(user.role)} /></Table.Cell>
                                                        <Table.Cell><StatusDot status={user.status} /></Table.Cell>
                                                        <Table.Cell><span className="text-sm text-muted-foreground">{formatDate(user.createdAt)}</span></Table.Cell>
                                                        <Table.Cell className="pr-6"><div className="flex items-center justify-end gap-1">{renderActions(user)}</div></Table.Cell>
                                                    </Table.Row>
                                                )}
                                            </Table.Body>
                                        </Table.Content>
                                    </Table.ScrollContainer>
                                </Table>
                            </div>
                            </>
                            )}
                            </ListPanel>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div key="invites" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex min-h-0 flex-1 flex-col">
                            <div className="flex min-h-0 flex-1 flex-col">
                            <ListPanel edgeFade>
                                {isLoading ? (
                                    <AdminUsersSkeleton />
                                ) : (
                                <Table className="bg-transparent">
                                    <Table.ScrollContainer>
                                        <Table.Content aria-label="Invites" className="min-w-160">
                                            <Table.Header>
                                                <Table.Column id="person" isRowHeader className={cn(tableHead, "pl-6")}>Person</Table.Column>
                                                <Table.Column id="role" className={tableHead}>Role</Table.Column>
                                                <Table.Column id="status" className={tableHead}>Status</Table.Column>
                                                <Table.Column id="createdAt" className={tableHead}>Created</Table.Column>
                                                <Table.Column id="actions" className={cn(tableHead, "pr-6 text-end")}>Actions</Table.Column>
                                            </Table.Header>
                                            <Table.Body
                                                items={invites}
                                                renderEmptyState={() => <div className="py-16 text-center text-sm text-muted-foreground">No pending invites.</div>}
                                            >
                                                {(invite) => (
                                                    <Table.Row id={invite.id}>
                                                        <Table.Cell className="pl-6">
                                                            <div className="flex items-center gap-3">
                                                                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-default text-muted-foreground">
                                                                    <Mail size={16} />
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <span className="text-sm font-medium text-foreground">{invite.discordName || "Unnamed"}</span>
                                                                    <code className="font-mono text-[11px] text-muted-foreground">{invite.discordId}</code>
                                                                </div>
                                                            </div>
                                                        </Table.Cell>
                                                        <Table.Cell><RolePill role={asRole(invite.role)} /></Table.Cell>
                                                        <Table.Cell><StatusDot status="INVITED" /></Table.Cell>
                                                        <Table.Cell><span className="text-sm text-muted-foreground">{formatDate(invite.createdAt)}</span></Table.Cell>
                                                        <Table.Cell className="pr-6">
                                                            <div className="flex items-center justify-end">
                                                                <Button isIconOnly size="sm" variant="ghost" aria-label="Delete invite" className="rounded-xl text-danger hover:bg-danger/10" onPress={() => handleDeleteInvite(invite.id)}>
                                                                    <Trash2 size={18} />
                                                                </Button>
                                                            </div>
                                                        </Table.Cell>
                                                    </Table.Row>
                                                )}
                                            </Table.Body>
                                        </Table.Content>
                                    </Table.ScrollContainer>
                                </Table>
                                )}
                            </ListPanel>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                </div>

            {/* Create invite */}
            <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange} variant="blur">
<Modal.Container>
<Modal.Dialog>
                    {({ close: onClose }) => (
                        <>
                            <Modal.Header><ModalHeading icon={UserPlus} title="Create invite" description="Let someone sign in with Discord." /></Modal.Header>
                            <Modal.Body className="flex flex-col gap-4 py-6">
                                {createResult?.success ? (
                                    <div className="rounded-2xl border border-border bg-default p-8 text-center">
                                        <UserPlus size={28} className="mx-auto mb-3 text-theme-accent" />
                                        <p className="mb-1 text-lg font-semibold text-foreground">Invite created</p>
                                        <p className="text-sm text-muted-foreground">This person can now sign in with Discord.</p>
                                    </div>
                                ) : (
                                    <>
                                        {createResult?.error && (
                                            <div role="alert" className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-center text-xs font-medium text-danger">
                                                {createResult.error}
                                            </div>
                                        )}
                                        <TextInputField autoFocus label="Discord user ID" placeholder="e.g. 123456789012345678" value={newDiscordId} onChange={setNewDiscordId} description="Enable Developer Mode in Discord, right-click the user, then Copy ID." inputClassName="font-mono" />
                                        <TextInputField label="Name (optional)" placeholder="e.g. John" value={newDiscordName} onChange={setNewDiscordName} />
                                        <div role="radiogroup" aria-label="Role" className="grid grid-cols-2 gap-3">
                                            {ROLE_CHOICES.map((r) => {
                                                const active = newRole === r.value
                                                return (
                                                    <button
                                                        key={r.value}
                                                        type="button"
                                                        role="radio"
                                                        aria-checked={active}
                                                        onClick={() => setNewRole(r.value)}
                                                        className={cn(
                                                            "rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 outline-theme-accent",
                                                            active ? "border-theme-accent bg-accent-soft" : "border-border hover:border-foreground/30"
                                                        )}
                                                    >
                                                        <span className="block text-sm font-medium text-foreground">{r.label}</span>
                                                        <span className="mt-0.5 block text-xs text-muted-foreground">{r.description}</span>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                        <div className="rounded-xl border border-border bg-default/50 p-3">
                                            <p className="mb-2 text-xs text-faint">Preview</p>
                                            <div className="flex items-center gap-3">
                                                <UserAvatar name={(newDiscordName || "?")[0]?.toUpperCase()} className="h-9 w-9 shrink-0" />
                                                <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                                                    {newDiscordName || (newDiscordId ? `User ${newDiscordId.slice(-4)}` : "New member")}
                                                </span>
                                                <RolePill role={asRole(newRole)} />
                                                <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                                    <span className="h-2 w-2 rounded-full bg-warning" />
                                                    Invited
                                                </span>
                                            </div>
                                        </div>                                    </>
                                )}
                            </Modal.Body>
                            <Modal.Footer>
                                {createResult?.success ? (
                                    <Button fullWidth className="h-11 rounded-xl bg-primary font-medium text-primary-foreground" onPress={() => { setCreateResult(null); onClose(); }}>
                                        Done
                                    </Button>
                                ) : (
                                    <>
                                        <Button variant="ghost" className="h-11 rounded-xl" onPress={onClose}>Cancel</Button>
                                        <Button className="h-11 rounded-xl bg-primary px-6 font-medium text-primary-foreground" onPress={handleCreateInvite} isPending={isCreating}>
                                            Create invite
                                        </Button>
                                    </>
                                )}
                            </Modal.Footer>
                        </>
                    )}
                </Modal.Dialog>
</Modal.Container>
            </Modal.Backdrop>

            {/* Remove user */}
            <Modal.Backdrop isOpen={isDeleteOpen} onOpenChange={onDeleteOpenChange} variant="blur">
<Modal.Container>
<Modal.Dialog>
                    {({ close: onClose }) => (
                        <>
                            <Modal.Header><Modal.Heading>Remove user?</Modal.Heading></Modal.Header>
                            <Modal.Body className="py-6">
                                <p className="text-sm text-muted-foreground">This user will lose access immediately. This cannot be undone.</p>
                            </Modal.Body>
                            <Modal.Footer>
                                <Button variant="ghost" className="h-11 rounded-xl" onPress={onClose}>Cancel</Button>
                                <Button variant="danger" className="h-11 rounded-xl font-medium" onPress={confirmDeleteUser} isPending={isLoading}>Remove</Button>
                            </Modal.Footer>
                        </>
                    )}
                </Modal.Dialog>
</Modal.Container>
            </Modal.Backdrop>

            {/* Delete invite */}
            <Modal.Backdrop isOpen={isDeleteInviteOpen} onOpenChange={onDeleteInviteOpenChange} variant="blur">
<Modal.Container>
<Modal.Dialog>
                    {({ close: onClose }) => (
                        <>
                            <Modal.Header><Modal.Heading>Delete invite?</Modal.Heading></Modal.Header>
                            <Modal.Body className="py-6">
                                <p className="text-sm text-muted-foreground">This person will no longer be able to sign in with this invite.</p>
                            </Modal.Body>
                            <Modal.Footer>
                                <Button variant="ghost" className="h-11 rounded-xl" onPress={onClose}>Cancel</Button>
                                <Button variant="danger" className="h-11 rounded-xl font-medium" onPress={confirmDeleteInvite} isPending={isLoading}>Delete</Button>
                            </Modal.Footer>
                        </>
                    )}
                </Modal.Dialog>
</Modal.Container>
            </Modal.Backdrop>
        </PageShell>
    )
}
