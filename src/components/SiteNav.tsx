"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  FolderOpen,
  House,
  Mail,
  NotebookPen,
  PenLine,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { NAV_ITEMS } from "@/lib/site";

const ICONS: Record<(typeof NAV_ITEMS)[number]["href"], LucideIcon> = {
  "/": House,
  "/projects": FolderOpen,
  "/experience": Briefcase,
  "/blog": BookOpen,
  "/contact": Mail,
};

const SITE_LINKS = NAV_ITEMS.map((item) => ({
  ...item,
  icon: ICONS[item.href],
}));

/** What the owner sees once signed in. */
const ADMIN_LINKS = [
  { href: "/admin", label: "My posts", icon: NotebookPen },
  { href: "/admin/posts/new", label: "Write", icon: PenLine },
  { href: "/blog", label: "View blog", icon: BookOpen },
  { href: "/admin/account", label: "Account", icon: UserRound },
] as const;

/** Admin links everywhere under /admin except the login page. */
function useNavLinks() {
  const pathname = usePathname();
  const admin = pathname.startsWith("/admin") && pathname !== "/admin/login";
  return { pathname, links: admin ? ADMIN_LINKS : SITE_LINKS };
}

/** True when the link is the current page (or a page under it). */
function isActive(pathname: string, href: string) {
  if (href === "/" || href === "/admin") return pathname === href;
  return pathname.startsWith(href);
}

/** Handwritten links across the top of the sheet (tablets and up). */
export function TopNav() {
  const { pathname, links } = useNavLinks();

  return (
    <nav aria-label="Main" className="hidden sm:block">
      <ul className="flex flex-wrap gap-x-1 gap-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-1 font-hand text-2xl leading-8 text-ink-soft transition-colors hover:bg-pen-soft hover:text-pen",
                  active && "marker text-ink",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Thumb-reach tab bar for phones. */
export function BottomNav() {
  const { pathname, links } = useNavLinks();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
    >
      <ul
        className={cn(
          "grid",
          links.length === 4 ? "grid-cols-4" : "grid-cols-5",
        )}
      >
        {links.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-ink-soft",
                  active && "text-pen",
                )}
              >
                <Icon
                  className={cn("size-6", active && "stroke-[2.5]")}
                  aria-hidden
                />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
