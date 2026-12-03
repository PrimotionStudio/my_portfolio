import { z } from "zod";

/* -------------------------------------------------------------------------- */
/* Shared by the editor (client) and the save action (server).                */
/* -------------------------------------------------------------------------- */

export const SAVE_INTENTS = ["save", "publish", "unpublish"] as const;
export type SaveIntent = (typeof SAVE_INTENTS)[number];

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const PostInputSchema = z.object({
  id: z.string().max(40).optional(),
  intent: z.enum(SAVE_INTENTS),
  title: z
    .string()
    .trim()
    .min(1, "Give your post a title")
    .max(200, "Keep the title under 200 characters"),
  content: z.string().max(100_000, "That post is too long to save in one go"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(80, "Keep the link under 80 characters")
    .refine(
      (s) => s === "" || SLUG_PATTERN.test(s),
      "The link can only use letters, numbers and single dashes",
    ),
  excerpt: z.string().trim().max(300, "Keep the summary under 300 characters"),
});
export type PostInputType = z.infer<typeof PostInputSchema>;

/** "Hello, World!" → "hello-world". Used when no link is typed in. */
export function slugify(text: string) {
  return (
    text
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 80)
      .replace(/^-+|-+$/g, "") || "post"
  );
}

/** First ~160 characters of the post as plain text, for lists when no summary was written. */
export function excerptFrom(markdown: string, max = 160) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}
