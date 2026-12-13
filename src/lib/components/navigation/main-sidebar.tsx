"use client";

import { useSession } from "@/src/lib/auth-client";
import { DURATION, EASE } from "@/src/lib/motion";
import { asRoute } from "@/src/lib/routes";
import { cn } from "@/src/lib/utils";
import { Skeleton, Tooltip } from "@heroui/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronsUpDown, LogIn, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import NextImage from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { getEffectiveRole } from "../../auth-utils-shared";
import { ROLE_META } from "./nav-config";
import { UserAvatar } from "../ui/user-avatar";
import { isNavActive, NAV_SECTIONS, visibleItems } from "./nav-config";
import { useSidebar } from "./sidebar-context";
import { UserMenu } from "./user-menu";

const STROKE = 1.75;

/** Label that fades in/out instead of popping when the sidebar collapses. */
function FadeLabel({ show, children, className }: { show: boolean; children: React.ReactNode; className?: string }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DURATION.fast }}
          className={cn("overflow-hidden whitespace-nowrap", className)}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function CollapsedTooltip({ label, enabled, children }: { label: string; enabled: boolean; children: React.ReactElement }) {
  if (!enabled) return children;
  return (
    <Tooltip delay={300} closeDelay={0}>
      <Tooltip.Trigger>{children}</Tooltip.Trigger>
      <Tooltip.Content placement="right" showArrow>
        <Tooltip.Arrow />
        {label}
      </Tooltip.Content>
    </Tooltip>
  );
}

function NavSectionBlock({
  section,
  collapsed,
  indicatorId,
  pathname,
  onNavigate,
  className,
}: {
  section: (typeof NAV_SECTIONS)[number];
  collapsed: boolean;
  indicatorId: string;
  pathname: string;
  onNavigate?: () => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const { data: session } = useSession();
  const role = getEffectiveRole(session);
  const items = visibleItems(section, role);
  if (items.length === 0) return null;

  return (
    <div className={className}>
      {!collapsed ? (
        section.title !== "Settings" && (
          <p id={`nav-${section.title}`} className="px-3 pb-1 pt-4 text-caption text-faint">
            {section.title}
          </p>
        )
      ) : (
        section.title !== "Settings" && <div className="mx-3 mb-2 mt-2 h-px bg-divider" />
      )}
      <ul aria-labelledby={section.title !== "Settings" ? `nav-${section.title}` : undefined} className="space-y-1 px-3">
        {items.map((item) => {
          const active = isNavActive(item, pathname);
          const Icon = item.icon;
          return (
            <li key={item.label}>
              <CollapsedTooltip label={item.label} enabled={collapsed}>
                <Link
                  href={asRoute(item.href)}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex h-8 items-center gap-3 rounded-md px-3 text-body transition-colors duration-150",
                    "outline-theme-accent focus-visible:outline-2",
                    collapsed && "mx-auto size-9 justify-center px-0",
                    active ? "font-medium text-foreground" : "text-muted-foreground hover:bg-default/50 hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={indicatorId}
                      transition={reduce ? { duration: 0 } : { type: "spring", damping: 30, stiffness: 400 }}
                      className="absolute inset-0 rounded-md border border-border-strong/60 bg-card shadow-[0_1px_2px_rgb(0_0_0/0.06)] dark:border-transparent dark:shadow-none"
                    />
                  )}
                  <Icon size={16} strokeWidth={STROKE} className="relative shrink-0 text-current" />
                  <FadeLabel show={!collapsed} className="relative">
                    {item.label}
                  </FadeLabel>
                </Link>
              </CollapsedTooltip>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SidebarContent({
  collapsed,
  indicatorId,
  onNavigate,
  onClose,
}: {
  collapsed: boolean;
  indicatorId: string;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const role = getEffectiveRole(session);
  const { toggleCollapsed } = useSidebar();
  const browse = NAV_SECTIONS.find((s) => s.title === "Browse")!;
  const manage = NAV_SECTIONS.find((s) => s.title === "Manage")!;
  const settings = NAV_SECTIONS.find((s) => s.title === "Settings")!;

  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 shrink-0 items-center gap-2 px-4", collapsed && "h-auto flex-col justify-center gap-2 px-0 py-3")}>
        <Link href="/" onClick={onNavigate} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg outline-theme-accent focus-visible:outline-2">
          <NextImage src="/rainbow.svg" alt="Regenbogenbande" width={28} height={28} className="shrink-0" />
          <FadeLabel show={!collapsed} className="text-title-sm font-semibold tracking-tight text-foreground">
            Regenbogenbande
          </FadeLabel>
        </Link>
        {onClose ? (
          <button type="button" onClick={onClose} aria-label="Close menu" className="ml-auto rounded-lg p-2 text-muted-foreground hover:bg-foreground/[0.05]">
            <X size={18} strokeWidth={STROKE} />
          </button>
        ) : (
          <CollapsedTooltip label="Expand sidebar ([)" enabled={collapsed}>
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-keyshortcuts="["
              title={collapsed ? undefined : "Collapse sidebar ([)"}
              className={cn(
                "hidden rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-2 outline-theme-accent md:block",
                !collapsed && "ml-auto shrink-0"
              )}
            >
              {collapsed ? <PanelLeftOpen size={18} strokeWidth={STROKE} /> : <PanelLeftClose size={18} strokeWidth={STROKE} />}
            </button>
          </CollapsedTooltip>
        )}
      </div>

      <nav className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
        <NavSectionBlock section={browse} collapsed={collapsed} indicatorId={indicatorId} pathname={pathname} onNavigate={onNavigate} />
        <NavSectionBlock section={manage} collapsed={collapsed} indicatorId={indicatorId} pathname={pathname} onNavigate={onNavigate} />
      </nav>

      <nav className="shrink-0 pb-1">
        <NavSectionBlock section={settings} collapsed={collapsed} indicatorId={indicatorId} pathname={pathname} onNavigate={onNavigate} />
      </nav>

      <div className="shrink-0 p-3">

        {isPending ? (
          <Skeleton className="h-11 rounded-md" />
        ) : session?.user && role !== "guest" ? (
          <UserMenu
            placement="top-start"
            triggerLabel="Open account menu"
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-default/50",
              collapsed && "justify-center px-0"
            )}
          >
            <>
              <UserAvatar
                src={session.user.image || undefined}
                name={session.user.name?.[0]?.toUpperCase() || "U"}
                className="h-8 w-8 shrink-0"
              />
              {!collapsed && (
                <>
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                    <span className="max-w-full truncate text-body font-medium text-foreground">{session.user.name}</span>
                    <span className="text-caption text-muted-foreground">{ROLE_META[role].label}</span>
                  </span>
                  <ChevronsUpDown size={16} strokeWidth={STROKE} className="shrink-0 text-muted-foreground" />
                </>
              )}
            </>
          </UserMenu>
        ) : (
          <CollapsedTooltip label="Sign in" enabled={collapsed}>
            <Link
              href="/login"
              onClick={onNavigate}
              className={cn(
                "flex h-9 items-center gap-3 rounded-md bg-primary px-3 text-body font-medium text-primary-foreground transition-opacity hover:opacity-90",
                collapsed && "justify-center px-0"
              )}
            >
              <LogIn size={18} strokeWidth={STROKE} />
              <FadeLabel show={!collapsed}>Sign in</FadeLabel>
            </Link>
          </CollapsedTooltip>
        )}
      </div>
    </div>
  );
}

export function MainSidebar() {
  const { collapsed, toggleCollapsed, mobileOpen, setMobileOpen } = useSidebar();
  const pathname = usePathname();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "[" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      toggleCollapsed();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleCollapsed]);

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden bg-transparent md:block",
          "transition-[width] duration-200 ease-out",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <SidebarContent collapsed={collapsed} indicatorId="nav-active" />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DURATION.base, ease: EASE }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/50 md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-border bg-elevated md:hidden"
            >
              <SidebarContent
                collapsed={false}
                indicatorId="nav-active-mobile"
                onNavigate={() => setMobileOpen(false)}
                onClose={() => setMobileOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}