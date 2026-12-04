import "server-only";
import { cache } from "react";
import { prisma } from "./prisma";

export const POSTS_PER_PAGE = 10;

/** Only what the public blog shows; drafts never leave the server. */
const publicPostSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  content: true,
  publishedAt: true,
} as const;

/** Turns a `?page=` value into a safe page number. */
export function parsePage(value: string | string[] | undefined) {
  const n = Math.trunc(Number(Array.isArray(value) ? value[0] : value));
  return Number.isFinite(n) && n > 0 ? n : 1;
}

/*
 * List + count run side by side without a transaction: they're reads, and a
 * transaction's 2 s start timeout can trip on a serverless cold start.
 */

/** One page of live posts, newest first. */
export async function getPublishedPosts(page: number) {
  const where = { status: "PUBLISHED" } as const;
  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * POSTS_PER_PAGE,
      take: POSTS_PER_PAGE,
      select: publicPostSelect,
    }),
    prisma.post.count({ where }),
  ]);
  return { posts, totalPages: Math.max(1, Math.ceil(total / POSTS_PER_PAGE)) };
}

/** A live post by its link, or null for drafts and unknown links. */
export const getPublishedPost = cache(async (slug: string) =>
  prisma.post.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: publicPostSelect,
  }),
);

/** One page of every post for the admin list, most recently edited first. */
export async function getAdminPosts(page: number) {
  const [posts, total, drafts] = await Promise.all([
    prisma.post.findMany({
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * POSTS_PER_PAGE,
      take: POSTS_PER_PAGE,
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        publishedAt: true,
        updatedAt: true,
      },
    }),
    prisma.post.count(),
    prisma.post.count({ where: { status: "DRAFT" } }),
  ]);
  return {
    posts,
    total,
    drafts,
    totalPages: Math.max(1, Math.ceil(total / POSTS_PER_PAGE)),
  };
}

/** Everything the editor needs for one post. */
export async function getPostForEditor(id: string) {
  return prisma.post.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      content: true,
      status: true,
      publishedAt: true,
      updatedAt: true,
    },
  });
}
export type EditorPost = NonNullable<
  Awaited<ReturnType<typeof getPostForEditor>>
>;

/** `base`, or `base-2`, `base-3`… whichever no other post is using. */
export async function uniqueSlug(base: string, excludeId?: string) {
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const taken = await prisma.post.findFirst({
      where: { slug, ...(excludeId && { NOT: { id: excludeId } }) },
      select: { id: true },
    });
    if (!taken) return slug;
  }
}
