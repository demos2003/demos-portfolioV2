import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BlogPostView } from "@/components/world/blog-post"
import { getBlogPosts, getBlogPostBySlug } from "@/lib/data/blog"

export const revalidate = 60
export const dynamicParams = true

export async function generateStaticParams() {
  const posts = await getBlogPosts()
  return posts.filter((p) => !p.external && p.slug).map((p) => ({ slug: p.slug as string }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getBlogPostBySlug(slug)
  if (!post) return {}
  return { title: `${post.title} — Demos`, description: post.excerpt }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getBlogPostBySlug(slug)
  if (!post) notFound()
  const posts = (await getBlogPosts()).filter((p) => !p.external)
  const i = posts.findIndex((p) => p.id === post.id)
  const next = posts.length > 1 ? posts[(i + 1) % posts.length] : null
  return <BlogPostView post={post} next={next} />
}
