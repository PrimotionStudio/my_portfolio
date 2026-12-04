"use client";

import { useEffect, useState } from "react";

/** Set once when the app's JS loads, so every page counts from the same moment. */
const ENTERED_AT_MS = Date.now();

const DATE_FORMAT = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

const TIME_FORMAT = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** Turns elapsed milliseconds into a stopwatch reading: "00:12:09". */
function formatElapsed(ms: number) {
  const total = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60]
    .map(pad)
    .join(":");
}

/** Today's date, the time, and how long the visitor has been here. */
export function LiveClock() {
  // Null until mounted: the server can't know the visitor's time zone.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      aria-live="off"
      className="flex flex-wrap justify-around gap-x-4 border-t-2 border-foreground py-3 text-right lg:pt-4 lg:pb-0 tabular-nums lg:flex-col lg:justify-end"
    >
      <p>{now ? DATE_FORMAT.format(now) : " "}</p>
      <p className="hidden sm:block">{now ? TIME_FORMAT.format(now) : ""}</p>
      <p title="How long you've been on this site">
        <span className="sr-only">You&apos;ve been here </span>
        {formatElapsed(now ? now - ENTERED_AT_MS : 0)}
      </p>
    </div>
  );
}
