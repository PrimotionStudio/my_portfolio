"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { LiveClock } from "./LiveClock";
import { BottomNav, PathNav } from "./SiteNav";

/**
 * The whole frame: content scrolls on the left behind a thick rule. On desktop
 * the path buttons and clock stay put on the right; on phones the clock sits
 * just above a bottom tab bar.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Content scrolls inside its own box, so a new page must start at the top by hand.
  useLayoutEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex h-dvh flex-col">
      <div className="flex min-h-0 flex-1 px-4 pt-4 sm:px-8 sm:pt-8 lg:p-12 xl:p-14">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
          <div
            ref={scrollRef}
            className="min-h-0 w-full min-w-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain border-l-2 border-foreground py-4 pr-2 pl-4 wrap-break-word lg:px-8"
          >
            <main className="h-full">{children}</main>
          </div>

          <div className="flex shrink-0 flex-col justify-between lg:min-w-44">
            <PathNav />
            <LiveClock />
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
