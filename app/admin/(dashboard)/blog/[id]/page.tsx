import { notFound } from "next/navigation"
import { getBlogPostById } from "@/lib/data/blog"
import { PostEditor } from "../post-editor"

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const post = await getBlogPostById(id)
  if (!post) notFound()
  return <PostEditor post={post} />
}
