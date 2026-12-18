"use server"

import { revalidatePath } from "next/cache"
import { createBlogPost, updateBlogPost, deleteBlogPost, type BlogPostInput } from "@/lib/data/blog"
import { slugify } from "@/lib/utils"

export type BlogPostFormResult = { error?: string }

function readTimeFor(content: string) {
  const words = content.trim().split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.round(words / 200))} min read`
}

function today() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

function parseBlogPostForm(formData: FormData): BlogPostInput {
  const title = String(formData.get("title") ?? "").trim()
  const content = String(formData.get("content") ?? "")
  const slug = slugify(String(formData.get("slug") ?? "") || title) || null
  const url = String(formData.get("url") ?? "").trim() || null
  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)

  return {
    title,
    excerpt: String(formData.get("excerpt") ?? "").trim(),
    imageUrl: String(formData.get("imageUrl") ?? "").trim() || null,
    postDate: String(formData.get("postDate") ?? "").trim() || today(),
    readTime: String(formData.get("readTime") ?? "").trim() || (content.trim() ? readTimeFor(content) : "1 min read"),
    tags,
    url,
    slug,
    content,
    published: formData.get("published") === "on",
    displayOrder: Number(formData.get("displayOrder") ?? 0) || 0,
  }
}

function revalidateBlogPaths(slug?: string | null) {
  revalidatePath("/")
  revalidatePath("/blog")
  if (slug) revalidatePath(`/blog/${slug}`)
  revalidatePath("/admin/blog")
  revalidatePath("/admin")
}

export async function savePostAction(formData: FormData): Promise<BlogPostFormResult & { id?: string }> {
  const id = String(formData.get("id") ?? "")
  const input = parseBlogPostForm(formData)

  if (!input.title) return { error: "Title is required" }
  if (!input.content.trim() && !input.url) return { error: "Write the post, or give an external URL" }
  if (!input.excerpt) return { error: "Excerpt is required" }

  try {
    if (id) {
      await updateBlogPost(id, input)
      revalidateBlogPaths(input.slug)
      return { id }
    }
    const newId = await createBlogPost(input)
    revalidateBlogPaths(input.slug)
    return { id: newId }
  } catch (error: any) {
    const message: string = error?.message ?? "Something went wrong"
    if (/column .* does not exist|schema cache/i.test(message)) {
      return { error: "The database is missing the new blog columns. Run supabase/migrations/20261218_blog_content.sql in Supabase first." }
    }
    if (/duplicate key|unique/i.test(message)) return { error: "Another post already uses that slug" }
    return { error: message }
  }
}

export async function deleteBlogPostAction(id: string) {
  await deleteBlogPost(id)
  revalidateBlogPaths()
}
