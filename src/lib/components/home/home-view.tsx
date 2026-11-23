"use client";

import { cn } from "@/src/lib/utils";
import { UserMenu } from "@/src/lib/components/navigation/user-menu";
import { AccentAura } from "@/src/lib/components/backgrounds/accent-aura";
import { Marquee } from "@/src/lib/components/home/infinite-marquee";
import { VideoCompactCard } from "@/src/lib/components/videos/video-compact-card";
import { AnimatedGridItem } from "@/src/lib/components/motion/animated-grid-item";
import { DURATION, EASE, staggerDelay } from "@/src/lib/motion";
import type { HomeClip, HomeStats } from "@/src/lib/home/stats";
import { animate, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Bomb, Crown, Diamond, Flame, Frown, Heart, HeartCrack, Mic, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import NextImage from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
const KEYWORDS = [
    { text: "Wieso hat der ne lilane RPG?", icon: Bomb },
    { text: "dAs IsT RaGeBaIt", icon: Flame },
    { text: "Das war kein voicecrack", icon: Mic },
    { text: "FF15", icon: HeartCrack },
    { text: "Nur noch eine Ark-Season?", icon: Frown },
    { text: "eig bin ich gold", icon: Diamond },
    { text: "Bin kein OTP", icon: Crown },
    { text: "NUR LIEBE", icon: Heart },
];

function Logo({ className }: { className?: string }) {
    return (
        <Link href="/" className={cn("flex items-center gap-2.5 rounded-lg focus-visible:outline-2 outline-theme-accent", className)}>
            <NextImage src="/rainbow.svg" alt="" width={28} height={28} />
            <span className="text-base font-semibold tracking-tight">Regenbogenbande</span>
        </Link>
    );
}

function ThemeIconButton() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true);
    }, []);
    const isDark = mounted ? resolvedTheme === "dark" : true;
    return (
        <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 outline-theme-accent"
        >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
    );
}

function TopBar() {
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    return (
        <header
            className={cn(
                "sticky top-0 z-30 flex h-14 items-center justify-between border-b px-4 transition-colors duration-200 md:px-8",
                scrolled ? "border-border bg-background/70 backdrop-blur-md" : "border-transparent bg-transparent"
            )}
        >
            <Logo />
            <div className="flex items-center gap-2">
                <ThemeIconButton />
                <UserMenu />
            </div>
        </header>
    );
}

export interface HomeViewProps {
    stats: HomeStats;
    latest: HomeClip[];
    isGuest: boolean;
}

function CountUp({ value }: { value: number }) {
    const reduce = useReducedMotion();
    const ref = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
        if (reduce) {
            el.textContent = fmt(value);
            return;
        }
        const controls = animate(0, value, {
            duration: 1.2,
            ease: "easeOut",
            onUpdate: (n) => {
                el.textContent = fmt(n);
            },
        });
        return () => controls.stop();
    }, [value, reduce]);
    return <span ref={ref}>{value.toLocaleString("en-US")}</span>;
}

function StatsRow({ stats }: { stats: HomeStats }) {
    const items = [
        { label: "Clips & more", value: stats.media },
        { label: "Views", value: stats.views },
        { label: "Members", value: stats.members },
        { label: "Ratings", value: stats.ratings },
    ];
    return (
        <dl className="mt-14 grid w-full max-w-3xl grid-cols-2 gap-y-6 sm:grid-cols-4 sm:divide-x sm:divide-border">
            {items.map((s) => (
                <div key={s.label} className="px-4 text-center">
                    <dd className="text-3xl font-semibold tracking-tight tabular-nums">
                        <CountUp value={s.value} />
                    </dd>
                    <dt className="mt-1 text-xs text-muted-foreground">{s.label}</dt>
                </div>
            ))}
        </dl>
    );
}

function LatestClips({ latest }: { latest: HomeClip[] }) {
    if (latest.length === 0) return null;
    return (
        <section className="mx-auto w-full max-w-6xl px-6 py-16">
            <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                    <h2 className="text-lg font-semibold">Latest clips</h2>
                    <p className="text-sm text-muted-foreground">The newest public additions.</p>
                </div>
                <Link href="/videos" className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-theme-accent">
                    View all
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {latest.map((c, i) => (
                    <AnimatedGridItem key={c.id} delay={staggerDelay(i)}>
                        <VideoCompactCard id={c.id} title={c.title} thumbnailUrl={c.thumbnailUrl} createdAt={c.createdAt} />
                    </AnimatedGridItem>
                ))}
            </div>
        </section>
    );
}

function Footer({ isGuest }: { isGuest: boolean }) {
    const linkCls = "text-sm text-muted-foreground transition-colors hover:text-theme-accent";
    return (
        <footer className="border-t border-border bg-surface">
            <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-3">
                <div className="space-y-3">
                    <Logo />
                    <p className="max-w-xs text-sm text-muted-foreground">The archive of our best moments.</p>
                    <p className="text-xs text-faint">Private archive. Public items are curated.</p>
                </div>
                <div>
                    <h3 className="mb-3 text-xs font-medium text-faint">Browse</h3>
                    <ul className="space-y-2">
                        <li><Link href="/videos" className={linkCls}>Videos</Link></li>
                        <li><Link href="/pictures" className={linkCls}>Pictures</Link></li>
                        <li><Link href="/quotes" className={linkCls}>Quotes</Link></li>
                    </ul>
                </div>
                <div>
                    <h3 className="mb-3 text-xs font-medium text-faint">Account</h3>
                    <ul className="space-y-2">
                        {isGuest ? (
                            <li><Link href="/login" className={linkCls}>Sign in</Link></li>
                        ) : (
                            <>
                                <li><Link href="/profile" className={linkCls}>Profile</Link></li>
                                <li><Link href="/profile" className={linkCls}>Settings</Link></li>
                            </>
                        )}
                    </ul>
                </div>
            </div>
            <div className="border-t border-border">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-faint sm:flex-row">
                    <span>© 2026 Regenbogenbande</span>
                    <Link href="/impressum" className="transition-colors hover:text-foreground">Impressum</Link>
                </div>
            </div>
        </footer>
    );
}

const BTN = "inline-flex h-11 items-center justify-center rounded-xl px-6 text-sm font-medium transition-colors focus-visible:outline-2 outline-theme-accent";

export function HomeView({ stats, latest, isGuest }: HomeViewProps) {
    const reduce = useReducedMotion();
    const enter = (delay: number) =>
        reduce
            ? {}
            : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: DURATION.slow, delay, ease: EASE } };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <div className="relative isolate flex min-h-[88svh] flex-col">
                <AccentAura className="z-0" />
                <div className="relative z-10 flex flex-1 flex-col">
                    <TopBar />
                    <section className="flex flex-1 flex-col items-center justify-center px-4 pb-16 pt-8 text-center">
                        <motion.div {...enter(0)} className="space-y-5">
                            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1">
                                <span className="h-2 w-2 rounded-full bg-success" />
                                <span className="text-xs font-medium text-muted-foreground">Beta</span>
                            </div>
                            <h1 className="text-5xl font-semibold tracking-tight text-foreground md:text-7xl">Regenbogenbande</h1>
                            <p className="mx-auto max-w-2xl text-lg text-muted-foreground md:text-xl">The archive of our best moments.</p>
                            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                                <Link href="/videos" className={cn(BTN, "bg-foreground text-background hover:bg-foreground/90")}>Browse clips</Link>
                                <Link
                                    href={isGuest ? "/login" : "/videos/upload"}
                                    className={cn(BTN, "border border-border bg-card/70 text-foreground hover:bg-muted")}
                                >
                                    {isGuest ? "Sign in" : "Upload"}
                                </Link>
                            </div>
                        </motion.div>
                        <motion.div {...enter(0.1)} className="flex w-full justify-center">
                            <StatsRow stats={stats} />
                        </motion.div>
                    </section>
                </div>
            </div>

            <section className="relative overflow-hidden border-y border-border bg-surface py-8">
                <div className="absolute inset-y-0 left-0 z-10 w-24 bg-linear-to-r from-surface to-transparent" />
                <div className="absolute inset-y-0 right-0 z-10 w-24 bg-linear-to-l from-surface to-transparent" />
                <Marquee pauseOnHover duration={40} className="py-2">
                    {KEYWORDS.map((item, i) => (
                        <div key={i} className="flex cursor-default items-center gap-3 font-mono text-base text-faint transition-colors hover:text-foreground">
                            <item.icon size={14} />
                            {item.text}
                        </div>
                    ))}
                </Marquee>
            </section>

            <LatestClips latest={latest} />
            <Footer isGuest={isGuest} />
        </div>
    );
}