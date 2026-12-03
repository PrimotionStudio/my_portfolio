import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PostBody } from "@/components/Markdown";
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
    <article className="max-w-2xl">
      <p>
        <Link
          href="/blog"
          className="inline-flex items-center gap-1 font-semibold text-pen hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          All posts
        </Link>
      </p>
      {post.publishedAt && (
        <p className="text-base font-semibold tracking-wide text-pen uppercase">
          <time dateTime={post.publishedAt.toISOString()}>
            {formatDate(post.publishedAt)}
          </time>
        </p>
      )}
      <h1 className="mb-[var(--line)] font-hand text-5xl leading-[calc(var(--line)*2)] font-bold text-ink sm:text-6xl">
        {post.title}
      </h1>
      <PostBody markdown={post.content} />
      <p className="mt-[var(--line)] font-hand text-3xl leading-(--line) text-pen">
        ~ Prime
      </p>
    </article>
  );
}
