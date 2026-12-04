"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { NAV_ITEMS } from "@/lib/site";

/** Public pages, shown as their paths: "/", "/projects", ... */
const SITE_LINKS = NAV_ITEMS.map(({ href, label }) => ({
  href,
  label,
  path: href,
}));

/** What the owner sees once signed in. */
const ADMIN_LINKS = [
  { href: "/admin", label: "My posts", path: "/posts" },
  { href: "/admin/posts/new", label: "Write", path: "/write" },
  { href: "/blog", label: "View blog", path: "/blog" },
  { href: "/admin/account", label: "Account", path: "/account" },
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

/** Square path buttons: a column beside the content on desktop, a row under it on phones. */
export function SiteNav() {
  const { pathname, links } = useNavLinks();

  return (
    <nav
      aria-label="Main"
      className="py-4 lg:border-l-2 lg:border-foreground lg:pl-8"
    >
      <ul className="flex flex-wrap justify-around gap-x-1 gap-y-1 lg:flex-col lg:gap-4">
        {links.map(({ href, label, path }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href} className="lg:w-full">
              <Link
                href={href}
                // A lone "/" reads as "slash", so it gets a spoken name; other paths speak for themselves.
                aria-label={path === "/" ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center justify-center px-3 text-body font-semibold transition-colors lg:w-full lg:justify-start",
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
