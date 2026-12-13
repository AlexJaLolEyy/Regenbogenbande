"use client"

import { TextInputField } from "@/src/lib/components/ui/form-fields";
import { signOut, useSession } from "@/src/lib/auth-client"
import { getEffectiveRole } from "@/src/lib/auth-utils-shared"
import { ACCENT_OPTIONS } from "@/src/lib/accents"
import { RolePill } from "@/src/lib/components/navigation/role-pill"
import { PRIMARY_CTA } from "@/src/lib/components/ui/form-kit"
import { UserAvatar } from "@/src/lib/components/ui/user-avatar"
import { useAccent } from "@/src/lib/hooks/use-accent"
import { useDisplayPref } from "@/src/lib/hooks/use-display-pref"
import { cn } from "@/src/lib/utils"
import { Modal } from "@heroui/react";
import { addToast, Button } from "@/src/lib/heroui";
import { Skeleton } from "@heroui/react";
import dynamic from "next/dynamic"
import { motion } from "motion/react"
import { PageHeader } from "@/src/lib/components/ui/page-header"
import { PageShell } from "@/src/lib/components/ui/page-shell"
import { Camera, Check, LogOut, Settings2 } from "lucide-react"
import { useTheme } from "next-themes"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { updateDisplayName, updateProfilePicture } from "./actions"

const ImageCropper = dynamic(
    () => import("@/src/lib/components/pictures/picture-upload/image-cropper").then((m) => ({ default: m.ImageCropper })),
    { ssr: false, loading: () => <div className="h-[60dvh] animate-pulse rounded-lg bg-default" /> }
)

function PrefGroup({ label, hint, value, onChange, options, mounted }: { label: string; hint: string; value: string; onChange: (v: string) => void; options: { id: string; label: string }[]; mounted: boolean }) {
    return (
        <div>
            <p className="text-sm font-medium">{label}</p>
            <p className="mb-3 text-xs text-muted-foreground">{hint}</p>
            <div className="inline-flex gap-1 rounded-lg bg-default p-1" role="radiogroup" aria-label={label}>
                {options.map((o) => {
                    const active = mounted && value === o.id
                    return (
                        <button
                            key={o.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => onChange(o.id)}
                            className={cn("rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:outline-2 outline-theme-accent", active ? "bg-card font-medium text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
                        >
                            {o.label}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

const THEME_OPTIONS = [
    { id: "light", label: "Light" },
    { id: "dark", label: "Dark" },
    { id: "system", label: "System" },
] as const

/** Fixed preview colors, independent of the active theme (same values as globals.css). */
const PREVIEW_PALETTE = {
    light: { bg: "#F2F0ED", surface: "#FDFCFA", line: "#E6E4E0", ink: "#18181A" },
    dark: { bg: "#0D0D0D", surface: "#1C1C1C", line: "#2E2E2E", ink: "#EDEDED" },
} as const

/** Tiny window mock: sidebar + content lines, in fixed preview colors. */
function WindowMock({ mode }: { mode: "light" | "dark" }) {
    const c = PREVIEW_PALETTE[mode]
    const box = { background: c.surface, border: `1px solid ${c.line}` }
    return (
        <div className="flex h-full w-full gap-1.5 p-2" style={{ background: c.bg }}>
            <div className="w-1/4 rounded-sm" style={box} />
            <div className="flex flex-1 flex-col gap-1.5">
                <div className="h-2 w-2/3 rounded-sm" style={{ background: c.ink, opacity: 0.7 }} />
                <div className="flex flex-1 gap-1.5">
                    <div className="flex-1 rounded-sm" style={box} />
                    <div className="flex-1 rounded-sm" style={box} />
                </div>
            </div>
        </div>
    )
}
function ThemePreview({ id }: { id: (typeof THEME_OPTIONS)[number]["id"] }) {
    if (id === "system") {
        return (
            <div className="relative h-full w-full">
                <div className="absolute inset-0"><WindowMock mode="light" /></div>
                <div className="absolute inset-0" style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}><WindowMock mode="dark" /></div>
            </div>
        )
    }
    return <WindowMock mode={id} />
}

const Section = ({ title, description, children }: { title: string; description: string; children: React.ReactNode }) => (
    <section className="grid gap-6 border-b border-divider py-8 first:pt-0 last:border-b-0 md:grid-cols-3">
        <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="md:col-span-2">{children}</div>
    </section>
)

export default function ProfileClient() {
    const { data: session, isPending: isSessionPending } = useSession()
    const router = useRouter()
    const { theme, setTheme } = useTheme()
    const { accent: activeAccent, setAccent } = useAccent()
    const { value: surface, setValue: setSurface } = useDisplayPref("surface")
    const { value: radius, setValue: setRadius } = useDisplayPref("radius")
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [avatarDraft, setAvatarDraft] = useState<File | null>(null)
    const [isCropOpen, setIsCropOpen] = useState(false)
    const [mounted, setMounted] = useState(false)
    const role = getEffectiveRole(session)

    // null = not edited yet, fall back to the session name
    const [localDisplayName, setLocalDisplayName] = useState<string | null>(null)
    const displayName = localDisplayName ?? session?.user?.name ?? ""

    useEffect(() => {
        setMounted(true)
    }, [])
    useEffect(() => {
        if (!isSessionPending && !session?.user) router.push("/login")
    }, [session, isSessionPending, router])

    const handleUpdateDisplayName = async () => {
        setIsLoading(true)
        const res = await updateDisplayName(displayName)
        if (res.success) {
            addToast({ title: "Display name updated", color: "success" })
            setLocalDisplayName(null)
        } else {
            addToast({ title: res.error || "Failed to update display name", color: "danger" })
        }
        setIsLoading(false)
    }

    const handleAvatarSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        e.target.value = ""
        if (!file) return
        setAvatarDraft(file)
        setIsCropOpen(true)
    }

    const uploadAvatarFile = async (file: File) => {
        setIsUploading(true)
        try {
            const formData = new FormData()
            formData.append("avatar", file)
            const uploadRes = await fetch("/api/profile/avatar", { method: "POST", body: formData })
            const uploadData = await uploadRes.json()
            if (!uploadRes.ok || !uploadData.url) throw new Error(uploadData.error || "Upload failed")
            const res = await updateProfilePicture(uploadData.url)
            if (!res.success) throw new Error(res.error)
            addToast({ title: "Profile picture updated", color: "success" })
            router.refresh()
        } catch (err) {
            addToast({ title: err instanceof Error ? err.message : "Failed to update profile picture", color: "danger" })
        } finally {
            setIsUploading(false)
        }
    }

    const handleAvatarCropApply = async (croppedFile: File) => {
        setIsCropOpen(false)
        setAvatarDraft(null)
        await uploadAvatarFile(croppedFile)
    }

    const handleLogout = async () => {
        await signOut({
            fetchOptions: {
                onSuccess: () => {
                    router.push("/login")
                    router.refresh()
                },
            },
        })
    }

    if (isSessionPending) {
        return (
            <PageShell variant="scroll" className="mx-auto w-full max-w-4xl">
                <Skeleton className="mb-2 h-9 w-40 rounded-lg" />
                <Skeleton className="mb-10 h-4 w-64 rounded" />
                <Skeleton className="h-72 rounded-lg" />
            </PageShell>
        )
    }

    const accentLabel = ACCENT_OPTIONS.find((a) => a.id === activeAccent)?.label ?? "Default"

    return (
        <PageShell variant="scroll" className="mx-auto w-full max-w-4xl">
                <Modal.Backdrop isOpen={isCropOpen} onOpenChange={(open) => {
                        setIsCropOpen(open)
                        if (!open) setAvatarDraft(null)
                    }} variant="blur">
<Modal.Container>
<Modal.Dialog className="max-w-[min(1000px,94vw)]">
                        {() => (
                            <>
                                <Modal.Header><Modal.Heading>Crop profile photo</Modal.Heading></Modal.Header>
                                <Modal.Body className="p-4">
                                    {avatarDraft && (
                                        <ImageCropper
                                            imageFile={avatarDraft}
                                            shape="circle"
                                            fixedAspect={1}
                                            showAspectTabs={false}
                                            outputSize={{ width: 512, height: 512 }}
                                            outputMimeType="image/webp"
                                            onApply={handleAvatarCropApply}
                                            onCancel={() => {
                                                setIsCropOpen(false)
                                                setAvatarDraft(null)
                                            }}
                                        />
                                    )}
                                </Modal.Body>
                            </>
                        )}
                    </Modal.Dialog>
</Modal.Container>
                </Modal.Backdrop>

                <PageHeader
                    icon={Settings2}
                    title="Settings"
                    subtitle="Manage your profile, appearance and account"
                />

                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8 rounded-lg border border-border bg-card px-6 py-8 md:px-8">
                    <Section title="Profile" description="Your avatar and the name other people see.">
                        <div className="flex flex-col gap-6">
                            <div className="flex items-center gap-5">
                                <div className="relative">
                                    <UserAvatar
                                        src={session?.user?.image || undefined}
                                        className="h-20 w-20 text-2xl ring-2 ring-border"
                                        name={session?.user?.name?.[0]}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploading || role === "guest"}
                                        aria-label="Change profile picture"
                                        className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-lg border-2 border-card bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 outline-theme-accent disabled:opacity-50"
                                    >
                                        {isUploading ? (
                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                                        ) : (
                                            <Camera size={14} />
                                        )}
                                    </button>
                                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleAvatarSelected} />
                                </div>
                                <div>
                                    <p className="text-lg font-semibold tracking-tight">{session?.user?.name}</p>
                                    <div className="mt-1"><RolePill role={role} /></div>
                                </div>
                            </div>
                            <TextInputField label="Display name" placeholder="Enter your name" value={displayName} onChange={setLocalDisplayName} />
                            <div className="flex justify-end">
                                <Button className={cn(PRIMARY_CTA, "flex-none px-8")} onPress={handleUpdateDisplayName} isLoading={isLoading}>
                                    Save changes
                                </Button>
                            </div>
                        </div>
                    </Section>

                    <Section title="Appearance" description="Theme, light surface, corners and accent color. The accent is used sparingly for focus, active items and charts.">
                        <p className="mb-3 text-sm font-medium">Theme</p>
                        <div className="mb-8 grid grid-cols-3 gap-3" role="radiogroup" aria-label="Theme">
                            {THEME_OPTIONS.map(({ id, label }) => {
                                const active = mounted && theme === id
                                return (
                                    <button
                                        key={id}
                                        type="button"
                                        role="radio"
                                        aria-checked={active}
                                        onClick={() => setTheme(id)}
                                        className={cn(
                                            "group flex flex-col gap-2 rounded-lg border p-2 text-left transition-colors focus-visible:outline-2 outline-theme-accent",
                                            active ? "border-theme-accent bg-accent-soft" : "border-border hover:border-foreground/30"
                                        )}
                                    >
                                        <div className="aspect-video overflow-hidden rounded-lg border border-border">
                                            <ThemePreview id={id} />
                                        </div>
                                        <span className="flex items-center justify-between px-1 text-sm">
                                            {label}
                                            {active && <Check size={14} className="text-theme-accent" />}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>

                        <div className="mb-8 grid gap-6 sm:grid-cols-2">
                            <PrefGroup label="Light surface" hint="Only affects the light theme." value={surface} onChange={setSurface} mounted={mounted} options={[{ id: "warm", label: "Warm" }, { id: "cool", label: "Cool" }, { id: "stone", label: "Stone" }]} />
                            <PrefGroup label="Corners" hint="Rounding of buttons, fields and cards." value={radius} onChange={setRadius} mounted={mounted} options={[{ id: "standard", label: "Standard" }, { id: "soft", label: "Soft" }]} />
                        </div>

                        <p className="mb-3 text-sm font-medium">Accent color</p>
                        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Accent color">
                            {ACCENT_OPTIONS.map((a) => {
                                const active = mounted && activeAccent === a.id
                                return (
                                    <button
                                        key={a.id}
                                        data-swatch={a.id}
                                        type="button"
                                        role="radio"
                                        aria-checked={active}
                                        onClick={() => setAccent(a.id)}
                                        className={cn(
                                            "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors focus-visible:outline-2 outline-theme-accent",
                                            active
                                                ? "border-(--swatch) bg-[color-mix(in_srgb,var(--swatch)_10%,transparent)] font-medium text-foreground ring-1 ring-(--swatch)"
                                                : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                                        )}
                                    >
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-(--swatch) text-white">
                                            {active && <Check size={12} className={a.id === "neutral" ? "text-background" : ""} />}
                                        </span>
                                        {a.label}
                                    </button>
                                )
                            })}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-default/50 px-3 py-2">
                            <span className="text-xs text-faint">Preview · {accentLabel}</span>
                            <span className="inline-flex items-center gap-2 rounded-lg bg-default px-3 py-1.5 text-sm">
                                <span className="h-4 w-0.5 rounded-full bg-theme-accent" />
                                <span className="text-theme-accent">Active item</span>
                            </span>
                            <span className="rounded-lg border-2 border-theme-accent px-3 py-1 text-sm">Focus ring</span>
                        </div>
                    </Section>

                    <Section title="Account" description="Sign-in details for this account.">
                        <div className="flex flex-col gap-6">
                            <TextInputField isReadOnly label="Email" value={session?.user?.email || ""} description={<span className="text-xs text-faint">Linked to your Discord account</span>} inputClassName="opacity-60" />
                            <div>
                                <Button
                                    variant="bordered"
                                    className="h-11 rounded-md border-danger/40 px-6 font-medium text-danger hover:bg-danger/10"
                                    startContent={<LogOut size={18} />}
                                    onPress={handleLogout}
                                >
                                    Sign out
                                </Button>
                            </div>
                        </div>
                    </Section>
                </motion.div>
        </PageShell>
    )
}
