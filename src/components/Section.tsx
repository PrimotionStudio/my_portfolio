import type { ReactNode } from "react";
import { cn } from "cn";
import { formatDate } from "@/lib/format";

/* -------------------------------------------------------------------------- */
/* Small building blocks every page is made of.                               */
/* -------------------------------------------------------------------------- */

/** A whole page: content on top, "Last updated" pinned to the bottom of the frame. */
export function PageSection({
  children,
  updatedAt,
  className,
}: {
  children: ReactNode;
  updatedAt?: Date | string;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex min-h-full max-w-[1000px] flex-col justify-between gap-8",
        className,
      )}
    >
      <div className="flex flex-col gap-4 text-body">{children}</div>
      {updatedAt && (
        <p className="text-sm italic">
          Last updated: {formatDate(new Date(updatedAt))}
        </p>
      )}
    </section>
  );
}

/** Page heading with a short line of context under it. */
export function PageTitle({
  title,
  description,
  className,
}: {
  title: string;
  description?: ReactNode;
  className?: string;
}) {
  return (
    <header className={className}>
      <h1 className="text-4xl leading-tight font-bold sm:text-5xl">{title}</h1>
      {description && <p className="mt-2 max-w-2xl">{description}</p>}
    </header>
  );
}

/** Heading that opens a new part of a page. */
export function SectionTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "mt-8 text-3xl leading-tight font-bold sm:text-4xl",
        className,
      )}
    >
      {children}
    </h2>
  );
}

/** One entry (a job, a project, a service): icon and title, a small subtitle, then the details. */
export function Article({
  icon,
  title,
  subtitle,
  children,
  headingLevel: Heading = "h3",
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  return (
    <article className={cn("grid gap-3", className)}>
      <div>
        <Heading className="text-2xl leading-tight font-bold sm:text-3xl">
          {icon}
          {icon && " "}
          {title}
        </Heading>
        {subtitle && <small className="text-base">{subtitle}</small>}
      </div>
      {children}
    </article>
  );
}

/** An emoji that screen readers announce by name. */
export function Emoji({ symbol, label }: { symbol: string; label: string }) {
  return (
    <span role="img" aria-label={label}>
      {symbol}
    </span>
  );
}

/** A small solid label for tags like "Current". */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block bg-primary px-2 align-middle text-sm leading-6 font-semibold text-background">
      {children}
    </span>
  );
}

/** A thick-ruled box for notes that should stand out from the prose. */
export function Callout({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <aside
      className={cn("max-w-3xl border-2 border-foreground p-5", className)}
    >
      {children}
    </aside>
  );
}
