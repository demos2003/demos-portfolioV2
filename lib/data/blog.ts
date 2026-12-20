import { getSupabaseServerClient } from "@/lib/supabase/server"

// A post is either written on the site (it has a slug and markdown content) or
// an external link (it only has a url). `href` is where a reader should go.
export type BlogPost = {
  id: string
  title: string
  excerpt: string
  imageUrl: string | null
  postDate: string
  readTime: string
  tags: string[]
  url: string | null
  slug: string | null
  content: string
  published: boolean
  displayOrder: number
  href: string
  external: boolean
}

export type BlogPostInput = {
  title: string
  excerpt: string
  imageUrl: string | null
  postDate: string
  readTime: string
  tags: string[]
  url: string | null
  slug: string | null
  content: string
  published: boolean
  displayOrder: number
}

function mapRow(row: any): BlogPost {
  const slug: string | null = row.slug ?? null
  const content: string = row.content ?? ""
  const written = Boolean(slug && content.trim())
  return {
    id: row.id,
    title: row.title,
    excerpt: row.excerpt,
    imageUrl: row.image_url,
    postDate: row.post_date,
    readTime: row.read_time,
    tags: row.tags ?? [],
    url: row.url ?? null,
    slug,
    content,
    // Rows from before the migration have no `published` column; they are live.
    published: row.published ?? true,
    displayOrder: row.display_order,
    href: written ? `/blog/${slug}` : row.url ?? "#",
    external: !written,
  }
}

function toRow(input: BlogPostInput) {
  return {
    title: input.title,
    excerpt: input.excerpt,
    image_url: input.imageUrl,
    post_date: input.postDate,
    read_time: input.readTime,
    tags: input.tags,
    url: input.url,
    slug: input.slug,
    content: input.content,
    published: input.published,
    display_order: input.displayOrder,
  }
}

async function fetchPosts(): Promise<BlogPost[]> {
  const supabase = getSupabaseServerClient()
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false })

  if (error) throw error
  return (data ?? []).map(mapRow)
}

/** Published posts, for the public site. */
export async function getBlogPosts(): Promise<BlogPost[]> {
  return (await fetchPosts()).filter((p) => p.published)
}

/** Every post including drafts, for the admin. */
export async function getAllBlogPosts(): Promise<BlogPost[]> {
  return fetchPosts()
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const posts = await getBlogPosts()
  return posts.find((p) => p.slug === slug && !p.external) ?? null
}

export async function getBlogPostById(id: string): Promise<BlogPost | null> {
  const supabase = getSupabaseServerClient()
  const { data, error } = await supabase.from("blog_posts").select("*").eq("id", id).maybeSingle()
  if (error) throw error
  return data ? mapRow(data) : null
}

export async function createBlogPost(input: BlogPostInput): Promise<string> {
  const supabase = getSupabaseServerClient()
  const { data, error } = await supabase.from("blog_posts").insert(toRow(input)).select("id").single()
  if (error) throw error
  return data.id
}

export async function updateBlogPost(id: string, input: BlogPostInput) {
  const supabase = getSupabaseServerClient()
  const { error } = await supabase.from("blog_posts").update(toRow(input)).eq("id", id)
  if (error) throw error
}

export async function deleteBlogPost(id: string) {
  const supabase = getSupabaseServerClient()
  const { error } = await supabase.from("blog_posts").delete().eq("id", id)
  if (error) throw error
}
