"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { uniqueSlug } from "@/lib/posts";
import {
  PostInputSchema,
  slugify,
  type PostInputType,
} from "@/lib/post-schema";
import { requireOwner } from "@/lib/session";

export type SaveResult =
  | {
      outcome: "saved";
      id: string;
      slug: string;
      status: "DRAFT" | "PUBLISHED";
      publishedAt: Date | null;
      updatedAt: Date;
    }
  | { outcome: "error"; message: string };

/** Creates or updates a post. `intent` decides whether it goes live, comes down, or keeps its status. */
export async function savePost(input: PostInputType): Promise<SaveResult> {
  await requireOwner();

  const parsed = PostInputSchema.safeParse(input);
  if (!parsed.success) {
    return { outcome: "error", message: parsed.error.issues[0].message };
  }
  const { id, intent, title, content, slug, excerpt } = parsed.data;

  if (intent === "publish" && content.trim() === "") {
    return { outcome: "error", message: "Write something before publishing" };
  }

  const existing = id
    ? await prisma.post.findUnique({
        where: { id },
        select: { slug: true, status: true, publishedAt: true },
      })
    : null;
  if (id && !existing) {
    return { outcome: "error", message: "This post was deleted" };
  }

  // A live post keeps its link when the title changes, so shared links don't break.
  const finalSlug = await uniqueSlug(
    slug || existing?.slug || slugify(title),
    id,
  );
  const status =
    intent === "publish"
      ? "PUBLISHED"
      : intent === "unpublish"
        ? "DRAFT"
        : (existing?.status ?? "DRAFT");
  // Keep the first publish date when a post is taken down and put back up.
  const publishedAt =
    status === "PUBLISHED"
      ? (existing?.publishedAt ?? new Date())
      : (existing?.publishedAt ?? null);

  const data = {
    title,
    content,
    slug: finalSlug,
    excerpt: excerpt || null,
    status,
    publishedAt,
  } as const;

  const post = id
    ? await prisma.post.update({ where: { id }, data })
    : await prisma.post.create({ data });

  revalidatePath("/blog");
  revalidatePath(`/blog/${post.slug}`);
  if (existing && existing.slug !== post.slug) {
    revalidatePath(`/blog/${existing.slug}`);
  }
  revalidatePath("/admin");

  return {
    outcome: "saved",
    id: post.id,
    slug: post.slug,
    status: post.status,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
  };
}

/** Deletes a post for good and goes back to the list. */
export async function deletePost(id: string) {
  await requireOwner();

  const post = await prisma.post.delete({
    where: { id },
    select: { slug: true },
  });

  revalidatePath("/blog");
  revalidatePath(`/blog/${post.slug}`);
  revalidatePath("/admin");
  redirect("/admin?deleted=1");
}
