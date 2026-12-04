import { cn } from "cn";

const TONES = {
  primary: "bg-primary text-background hover:bg-primary-hover",
  secondary:
    "border-2 border-primary bg-background text-primary hover:bg-subtle",
  danger: "bg-red-800 text-white hover:bg-red-900",
  quiet: "text-primary hover:bg-subtle",
} as const;

/** Big, square, thumb-friendly button classes, shared by <button> and <Link>. */
export function buttonClass(
  tone: keyof typeof TONES = "primary",
  className?: string,
) {
  return cn(
    "inline-flex min-h-12 items-center justify-center gap-2 px-5 text-body font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    TONES[tone],
    className,
  );
}
