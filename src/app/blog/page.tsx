import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { buttonClass } from "@/components/Button";
import { Article, PageSection, PageTitle } from "@/components/Section";
import { formatDate } from "@/lib/format";
import { excerptFrom } from "@/lib/post-schema";
import { getPublishedPosts, parsePage } from "@/lib/posts";

export const metadata: Metadata = { title: "Blog" };

// New posts should show up the moment they're published.
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: PageProps<"/blog">) {
  const page = parsePage((await searchParams).page);
  const { posts, totalPages } = await getPublishedPosts(page);
  // The blog changes whenever a post goes out, so its newest post dates the page.
  const newest = page === 1 ? posts[0]?.publishedAt : undefined;

  return (
    <PageSection updatedAt={newest ?? undefined}>
      <PageTitle
        title="Blog"
        description="Notes and things I learn along the way."
      />

      {posts.length === 0 ? (
        <p>Nothing here yet. The first post is on its way.</p>
      ) : (
        <ol className="mt-4 flex max-w-3xl flex-col gap-10">
          {posts.map((post) => (
            <li key={post.id}>
              <Article
                headingLevel="h2"
                title={
                  <Link href={`/blog/${post.slug}`} className="link">
                    {post.title}
                  </Link>
                }
                subtitle={
                  post.publishedAt && (
                    <time dateTime={post.publishedAt.toISOString()}>
                      {formatDate(post.publishedAt)}
                    </time>
                  )
                }
              >
                <p>{post.excerpt || excerptFrom(post.content)}</p>
                <p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="link inline-flex min-h-11 items-center gap-1 font-semibold"
                  >
                    Read the post
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </p>
              </Article>
            </li>
          ))}
        </ol>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="More posts"
          className="mt-4 flex max-w-3xl flex-wrap items-center justify-between gap-3"
        >
          {page > 1 ? (
            <Link
              href={page === 2 ? "/blog" : `/blog?page=${page - 1}`}
              className={buttonClass("secondary")}
            >
              <ArrowLeft className="size-4" aria-hidden />
              Newer posts
            </Link>
          ) : (
            <span />
          )}
          <span>
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={`/blog?page=${page + 1}`}
              className={buttonClass("secondary")}
            >
              Older posts
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </PageSection>
  );
}
