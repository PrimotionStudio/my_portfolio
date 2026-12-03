import { cn } from "cn";

const STYLES = {
  PUBLISHED: {
    label: "Live",
    className: "border-green-700/30 bg-green-50 text-green-800",
  },
  DRAFT: {
    label: "Draft",
    className: "border-amber-700/30 bg-amber-50 text-amber-800",
  },
} as const;

/** "Live" or "Draft", so the state of a post is clear at a glance. */
export function StatusPill({ status }: { status: keyof typeof STYLES }) {
  const { label, className } = STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 text-sm leading-6 font-semibold",
        className,
      )}
    >
      {label}
    </span>
  );
}
