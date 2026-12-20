import type { Metadata } from "next"
import { BlogIndex } from "@/components/world/blog-index"
import { getBlogPosts } from "@/lib/data/blog"

export const revalidate = 60

export const metadata: Metadata = {
  title: "Blog — Demos",
  description: "Writing on software, AI and building products by Nasiru Iyidemilade.",
}

export default async function BlogPage() {
  const posts = await getBlogPosts()
  return <BlogIndex posts={posts} />
}
