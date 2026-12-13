import {
  ChartNoAxesColumn,
  Clapperboard,
  Crown,
  Globe,
  House,
  Images,
  MessageSquareQuote,
  Settings2,
  Shield,
  Tags,
  User,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { EffectiveRole } from "../../auth-utils-shared";

export interface NavEntry {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Roles allowed to see this entry. Omitted = everyone. */
  roles?: EffectiveRole[];
  /** Match exactly instead of by prefix. */
  exact?: boolean;
}

export interface NavSection {
  title: string;
  items: NavEntry[];
}

const MEMBERS: EffectiveRole[] = ["owner", "admin", "member"];
const ADMINS: EffectiveRole[] = ["owner", "admin"];

/** Single source of truth for the sidebar and the user menu. */
export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Browse",
    items: [
      { label: "Overview", href: "/", icon: House, exact: true },
      { label: "Videos", href: "/videos", icon: Clapperboard },
      { label: "Pictures", href: "/pictures", icon: Images },
      { label: "Quotes", href: "/quotes", icon: MessageSquareQuote },
      { label: "Statistics", href: "/analytics", icon: ChartNoAxesColumn, roles: MEMBERS },
    ],
  },
  {
    title: "Manage",
    items: [
      { label: "Categories", href: "/admin/categories", icon: Tags, roles: ADMINS },
      { label: "Users", href: "/admin/users", icon: UsersRound, roles: ADMINS },
      { label: "Publishing", href: "/admin/content", icon: Globe, roles: ["owner"] },
    ],
  },
  {
    title: "Settings",
    items: [{ label: "Settings", href: "/profile", icon: Settings2, roles: MEMBERS }],
  },
];

export const ROLE_META: Record<EffectiveRole, { label: string; icon: LucideIcon }> = {
  owner: { label: "Owner", icon: Crown },
  admin: { label: "Admin", icon: Shield },
  member: { label: "Member", icon: User },
  guest: { label: "Guest", icon: User },
};

export function visibleItems(section: NavSection, role: EffectiveRole): NavEntry[] {
  return section.items.filter((i) => !i.roles || i.roles.includes(role));
}

export function isNavActive(item: NavEntry, pathname: string): boolean {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href);
}