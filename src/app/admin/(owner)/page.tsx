import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  NotebookPen,
  PenLine,
} from "lucide-react";
import { PageTitle } from "@/components/Section";
import { buttonClass } from "@/components/Button";
import { StatusPill } from "@/components/admin/StatusPill";
import { formatDate, formatShortDateTime } from "@/lib/format";
import { getAdminPosts, parsePage } from "@/lib/posts";

export const metadata: Metadata = { title: "My posts" };

export default async function Page({ searchParams }: PageProps<"/admin">) {
  const query = await searchParams;
  const page = parsePage(query.page);
  const { posts, total, drafts, totalPages } = await getAdminPosts(page);
  const live = total - drafts;

  return (
    <div>
      <PageTitle
        className="mb-6"
        title="My posts"
        description={
          total === 0
            ? "You haven't written anything yet."
            : `${live} live on the blog, ${drafts} ${drafts === 1 ? "draft" : "drafts"} only you can see.`
        }
      />

      {query.deleted && (
        <p
          role="status"
          className="mb-5 max-w-2xl border border-line bg-subtle px-4 py-3 font-medium text-foreground"
        >
          Post deleted. It&apos;s gone from the blog too.
        </p>
      )}

      <Link
        href="/admin/posts/new"
        className={buttonClass("primary", "w-full max-w-2xl sm:w-auto")}
      >
        <PenLine className="size-5" aria-hidden />
        Write a new post
      </Link>

      {posts.length === 0 ? (
        <div className="mt-8 flex max-w-2xl flex-col items-center gap-3 border border-dashed border-primary/40 bg-background p-8 text-center">
          <NotebookPen className="size-10 text-primary" aria-hidden />
          <p className="text-body font-semibold text-foreground">
            No posts yet
          </p>
          <p className="text-muted">
            Tap &ldquo;Write a new post&rdquo;. It stays a draft until you
            choose to publish it.
          </p>
        </div>
      ) : (
        <ul className="mt-6 max-w-2xl space-y-3">
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                href={`/admin/posts/${post.id}`}
                className="flex items-center gap-3 border border-line bg-background p-4 shadow-sm transition hover:border-primary"
              >
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <StatusPill status={post.status} />
                    <span className="text-sm text-muted">
                      {post.status === "PUBLISHED" && post.publishedAt
                        ? `Published ${formatDate(post.publishedAt)}`
                        : `Edited ${formatShortDateTime(post.updatedAt)}`}
                    </span>
                  </span>
                  <span className="block text-lg font-semibold text-foreground">
                    {post.title}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary">
                  Edit
                  <ChevronRight className="size-5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="More posts"
          className="mt-5 flex max-w-2xl flex-wrap items-center justify-between gap-3"
        >
          {page > 1 ? (
            <Link
              href={`/admin?page=${page - 1}`}
              className={buttonClass("secondary")}
            >
              <ArrowLeft className="size-4" aria-hidden />
              Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={`/admin?page=${page + 1}`}
              className={buttonClass("secondary")}
            >
              Older
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
