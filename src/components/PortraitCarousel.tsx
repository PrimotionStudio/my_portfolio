"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "cn";

const AUTOPLAY_INTERVAL_MS = 4_500;

/** A square-framed photo that cycles through portraits. */
export function PortraitCarousel({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const many = images.length > 1;

  useEffect(() => {
    if (!many || paused) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % images.length),
      AUTOPLAY_INTERVAL_MS,
    );
    return () => clearInterval(id);
  }, [many, paused, images.length]);

  const go = (step: number) => {
    setPaused(true);
    setIndex((i) => (i + step + images.length) % images.length);
  };

  return (
    <figure className="w-48 shrink-0 sm:w-56">
      <div className="relative aspect-[4/5] overflow-hidden border-2 border-foreground bg-subtle">
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === 0 ? `Portrait of ${name}` : ""}
            fill
            priority={i === 0}
            sizes="224px"
            className={cn(
              "object-cover transition-opacity duration-700",
              i === index ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>

      {many && (
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            className="flex min-h-11 items-center gap-1 px-2 font-semibold text-primary hover:bg-subtle"
          >
            <ChevronLeft className="size-4" aria-hidden />
            Prev
          </button>
          <div className="flex gap-1.5">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                onClick={() => {
                  setPaused(true);
                  setIndex(i);
                }}
                className={cn(
                  "size-2.5 border border-primary transition-colors",
                  i === index ? "bg-primary" : "bg-background",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(1)}
            className="flex min-h-11 items-center gap-1 px-2 font-semibold text-primary hover:bg-subtle"
          >
            Next
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </figure>
  );
}
