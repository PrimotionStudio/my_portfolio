import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageTitle } from "@/components/Paper";
import { formatDate } from "@/lib/format";
import { excerptFrom } from "@/lib/post-schema";
import { getPublishedPosts, parsePage } from "@/lib/posts";

export const metadata: Metadata = { title: "Blog" };

// New posts should show up the moment they're published.
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: PageProps<"/blog">) {
  const page = parsePage((await searchParams).page);
  const { posts, totalPages } = await getPublishedPosts(page);

  return (
    <>
      <PageTitle
        title="Blog"
        description="Notes and things I learn along the way."
      />

      {posts.length === 0 ? (
        <p className="max-w-2xl text-body text-ink-soft">
          Nothing here yet. The first post is on its way.
        </p>
      ) : (
        <ol className="max-w-2xl space-y-[var(--line)]">
          {posts.map((post) => (
            <li key={post.id}>
              <article>
                {post.publishedAt && (
                  <p className="text-base font-semibold tracking-wide text-pen uppercase">
                    <time dateTime={post.publishedAt.toISOString()}>
                      {formatDate(post.publishedAt)}
                    </time>
                  </p>
                )}
                <h2 className="font-hand text-4xl leading-[calc(var(--line)*2)] font-bold text-ink">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:text-pen hover:underline"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="text-body text-ink-soft">
                  {post.excerpt || excerptFrom(post.content)}
                </p>
                <p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-pen hover:underline"
                  >
                    Read the post
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </p>
              </article>
            </li>
          ))}
        </ol>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="More posts"
          className="mt-[var(--line)] flex max-w-2xl flex-wrap items-center justify-between gap-3"
        >
          {page > 1 ? (
            <Link
              href={page === 2 ? "/blog" : `/blog?page=${page - 1}`}
              className="inline-flex min-h-12 items-center gap-2 font-semibold text-pen"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Newer posts
            </Link>
          ) : (
            <span />
          )}
          <span className="text-ink-soft">
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={`/blog?page=${page + 1}`}
              className="inline-flex min-h-12 items-center gap-2 font-semibold text-pen"
            >
              Older posts
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
