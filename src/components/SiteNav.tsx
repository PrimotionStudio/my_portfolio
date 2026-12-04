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

/** Public pages: shown as paths ("/projects") on desktop, icon + label on phones. */
const SITE_LINKS = NAV_ITEMS.map(({ href, label }) => ({
  href,
  label,
  path: href,
  icon: ICONS[href],
}));

/** What the owner sees once signed in. */
const ADMIN_LINKS = [
  { href: "/admin", label: "My posts", path: "/posts", icon: NotebookPen },
  { href: "/admin/posts/new", label: "Write", path: "/write", icon: PenLine },
  { href: "/blog", label: "View blog", path: "/blog", icon: BookOpen },
  {
    href: "/admin/account",
    label: "Account",
    path: "/account",
    icon: UserRound,
  },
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

/** Desktop: a column of square path buttons beside the content. */
export function PathNav() {
  const { pathname, links } = useNavLinks();

  return (
    <nav
      aria-label="Main"
      className="hidden border-l-2 border-foreground py-4 pl-8 lg:block"
    >
      <ul className="flex flex-col gap-4">
        {links.map(({ href, label, path }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                // A lone "/" reads as "slash", so it gets a spoken name; other paths speak for themselves.
                aria-label={path === "/" ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 w-full items-center px-3 text-body font-semibold transition-colors",
                  active
                    ? "bg-primary text-background hover:bg-primary-hover"
                    : "text-primary hover:bg-subtle",
                )}
              >
                {path}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Phones and tablets: a thumb-reach tab bar with an icon and label per page. */
export function BottomNav() {
  const { pathname, links } = useNavLinks();

  return (
    <nav
      aria-label="Main"
      className="shrink-0 border-t-2 border-foreground bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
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
                  "flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-center text-xs leading-tight font-semibold transition-colors",
                  active
                    ? "bg-primary text-background"
                    : "text-primary hover:bg-subtle",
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
