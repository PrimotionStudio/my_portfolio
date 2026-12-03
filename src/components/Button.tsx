import { cn } from "cn";

const TONES = {
  primary: "bg-pen text-white shadow-sm hover:bg-ink",
  secondary:
    "border border-rule bg-paper text-ink hover:border-pen hover:text-pen",
  danger: "bg-red-700 text-white hover:bg-red-800",
  quiet: "text-ink-soft hover:bg-pen-soft hover:text-pen",
} as const;

/** Big, thumb-friendly button classes, shared by <button> and <Link>. */
export function buttonClass(
  tone: keyof typeof TONES = "primary",
  className?: string,
) {
  return cn(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 text-body font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
    TONES[tone],
    className,
  );
}
