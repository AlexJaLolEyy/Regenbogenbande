"use client"

import { signIn } from "@/src/lib/auth-client"
import { DiscordIcon } from "@/src/lib/components/ui/discord-icon"
import { DURATION, EASE } from "@/src/lib/motion"
import { Button } from "@heroui/react"
import { motion } from "motion/react"
import { AlertCircle } from "lucide-react"
import NextImage from "next/image"
import { asRoute } from "@/src/lib/routes"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"

function LoginContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const callbackUrl = searchParams.get("callbackUrl") || "/"

    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    const handleDiscordLogin = async () => {
        setIsLoading(true)
        setError("")

        try {
            await signIn.social({
                provider: "discord",
                callbackURL: callbackUrl,
            })
        } catch (err) {
            if (err instanceof Error && err.message === "NOT_INVITED") {
                setError("You are not invited. Ask an admin for access.")
            } else {
                setError("An unexpected error occurred. Please try again.")
            }
            setIsLoading(false)
        }
    }

    const handleGuestAccess = async () => {
        setIsLoading(true)
        setError("")

        try {
            await signIn.anonymous()
            router.push(asRoute(callbackUrl))
            router.refresh()
        } catch {
            setError("Could not create guest session. Please try again.")
            setIsLoading(false)
        }
    }

    return (
        <div className="relative flex min-h-screen w-full items-center justify-center bg-background p-4">
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: DURATION.slow, ease: EASE }}
                className="relative z-10 w-full max-w-sm"
            >
                <div className="rounded-lg border border-border bg-card p-8">
                    <div className="mb-8 text-center">
                        <NextImage src="/rainbow.svg" alt="" width={40} height={40} className="mx-auto mb-4" />
                        <h1 className="mb-2 text-h1 font-semibold text-foreground">Welcome</h1>
                        <p className="text-body text-muted-foreground">Sign in to access the Regenbogenbande archive</p>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            role="alert"
                            className="mb-4 flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
                        >
                            <AlertCircle size={16} />
                            {error}
                        </motion.div>
                    )}

                    <div className="flex flex-col gap-4">
                        <Button
                            onPress={handleDiscordLogin}
                            size="lg"
                            className="h-12 rounded-md border-none bg-discord font-semibold text-white hover:opacity-90"
                            isPending={isLoading}
                           
                        >{!isLoading && <DiscordIcon size={20} />}
                            Continue with Discord
                        </Button>

                        <div className="flex items-center gap-4">
                            <div className="h-px flex-1 bg-border" />
                            <span className="text-sm text-faint">or</span>
                            <div className="h-px flex-1 bg-border" />
                        </div>

                        <Button
                            onPress={handleGuestAccess}
                            variant="outline"
                            size="lg"
                            className="h-12 rounded-md border-border font-semibold text-foreground hover:bg-default"
                            isDisabled={isLoading}
                        >
                            Continue as guest
                        </Button>
                    </div>

                    <p className="mt-6 text-center text-meta text-muted-foreground">
                        This is an invite-only platform. Ask an admin if you need access.
                    </p>
                </div>
            </motion.div>
        </div>
    )
}

export default function LoginPage() {
    return (
        <Suspense>
            <LoginContent />
        </Suspense>
    )
}
