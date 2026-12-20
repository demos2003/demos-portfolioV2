import { getSupabaseServerClient } from "@/lib/supabase/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Admin-only (middleware guards /admin/*). Stores blog cover images in a public
// Supabase Storage bucket, created on first use, and returns the public URL.
const BUCKET = "blog-covers"
const MAX_BYTES = 5 * 1024 * 1024
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
}

export async function POST(request: Request) {
  let file: File | null = null
  try {
    const form = await request.formData()
    const f = form.get("file")
    file = f instanceof File ? f : null
  } catch {
    return Response.json({ error: "Invalid upload." }, { status: 400 })
  }

  if (!file) return Response.json({ error: "No file." }, { status: 400 })
  const ext = TYPES[file.type]
  if (!ext) return Response.json({ error: "Use a JPG, PNG, WebP, GIF or AVIF image." }, { status: 415 })
  if (file.size > MAX_BYTES) return Response.json({ error: "Image is over 5 MB." }, { status: 413 })

  const supabase = getSupabaseServerClient()
  const { error: bucketError } = await supabase.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: MAX_BYTES,
  })
  if (bucketError && !/already exists|duplicate/i.test(bucketError.message)) {
    console.error("[upload] bucket", bucketError)
    return Response.json({ error: "Could not prepare image storage." }, { status: 500 })
  }

  const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, await file.arrayBuffer(), { contentType: file.type, cacheControl: "31536000" })
  if (error) {
    console.error("[upload]", error)
    return Response.json({ error: "Upload failed." }, { status: 500 })
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return Response.json({ url: data.publicUrl })
}
