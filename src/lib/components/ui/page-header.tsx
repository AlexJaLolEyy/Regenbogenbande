"use client";

import { asRoute } from "@/src/lib/routes";
import { cn } from "@/src/lib/utils";
import { ArrowLeft, Plus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

export type PageCrumb = {
  label: string;
  href?: string;
  icon?: LucideIcon;
};

const ICON_STROKE = 1.75;

export function PageHeader({
  icon: Icon,
  title,
  subtitle,
  crumbs,
  actions,
  backHref,
  className,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  crumbs?: PageCrumb[];
  actions?: React.ReactNode;
  backHref?: string;
  className?: string;
}) {
  const showCrumbs = crumbs && crumbs.length >= 3;

  return (
    <header className={cn("shrink-0 space-y-2", className)}>
      {showCrumbs && (
        <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {crumbs!.map((crumb, i) => {
            const CrumbIcon = crumb.icon;
            const body = (
              <>
                {CrumbIcon && <CrumbIcon size={14} strokeWidth={ICON_STROKE} className="shrink-0" />}
                <span className="truncate">{crumb.label}</span>
              </>
            );
            return (
              <span key={`${crumb.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
                {i > 0 && <span className="text-faint">/</span>}
                {crumb.href ? (
                  <Link href={asRoute(crumb.href)} className="flex min-w-0 items-center gap-1 transition-colors hover:text-foreground">
                    {body}
                  </Link>
                ) : (
                  <span className="flex min-w-0 items-center gap-1 text-foreground">{body}</span>
                )}
              </span>
            );
          })}
        </nav>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {backHref && (
            <Link
              href={asRoute(backHref)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 outline-theme-accent md:hidden"
              aria-label="Back"
            >
              <ArrowLeft size={16} strokeWidth={ICON_STROKE} />
            </Link>
          )}
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-foreground">
            <Icon size={18} strokeWidth={ICON_STROKE} />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight text-foreground">{title}</h1>
            {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/** Primary upload CTA for list page headers (members only). */
export function ListUploadButton({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={asRoute(href)}
      className="inline-flex h-9 items-center gap-2 rounded-xl bg-foreground px-3.5 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 outline-theme-accent"
    >
      <Plus size={16} strokeWidth={ICON_STROKE} />
      <span>{label}</span>
    </Link>
  );
}