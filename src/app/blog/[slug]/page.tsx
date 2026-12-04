import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PostBody } from "@/components/Markdown";
import { PageSection } from "@/components/Section";
import { formatDate } from "@/lib/format";
import { excerptFrom } from "@/lib/post-schema";
import { getPublishedPost } from "@/lib/posts";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: "Post not found" };
  const description = post.excerpt || excerptFrom(post.content);
  return {
    title: post.title,
    description,
    openGraph: { type: "article", title: post.title, description },
  };
}

export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  return (
    <PageSection>
      <article className="flex max-w-3xl flex-col gap-4">
        <p>
          <Link
            href="/blog"
            className="link inline-flex min-h-11 items-center gap-1 font-semibold"
          >
            <ArrowLeft className="size-4" aria-hidden />
            All posts
          </Link>
        </p>
        <header>
          <h1 className="text-4xl leading-tight font-bold sm:text-5xl">
            {post.title}
          </h1>
          {post.publishedAt && (
            <small className="text-base">
              <time dateTime={post.publishedAt.toISOString()}>
                {formatDate(post.publishedAt)}
              </time>
            </small>
          )}
        </header>
        <PostBody markdown={post.content} />
        <p>~ Prime</p>
      </article>
    </PageSection>
  );
}
