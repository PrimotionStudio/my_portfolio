import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostEditor } from "@/components/admin/PostEditor";
import { getPostForEditor } from "@/lib/posts";

export const metadata: Metadata = { title: "Edit post" };

export default async function Page({ params }: PageProps<"/admin/posts/[id]">) {
  const { id } = await params;
  const post = await getPostForEditor(id);
  if (!post) notFound();
  return <PostEditor key={post.id} post={post} />;
}
