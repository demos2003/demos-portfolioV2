"use client"

import { useRef, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import ReactMarkdown from "react-markdown"
import { ArrowLeft, Check, ImagePlus, Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { savePostAction } from "./actions"
import type { BlogPost } from "@/lib/data/blog"

type Suggestion = { original: string; replacement: string; reason: string }
type AssistMode = "proofread" | "improve" | "shorten"

const ASSIST: { mode: AssistMode; label: string }[] = [
  { mode: "proofread", label: "Proofread" },
  { mode: "improve", label: "Improve clarity" },
  { mode: "shorten", label: "Make concise" },
]

async function callAssist(body: object) {
  const res = await fetch("/admin/api/assist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error ?? "Request failed")
  return data
}

export function PostEditor({ post }: { post?: BlogPost }) {
  const router = useRouter()
  const [id, setId] = useState(post?.id ?? "")
  const [title, setTitle] = useState(post?.title ?? "")
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "")
  const [content, setContent] = useState(post?.content ?? "")
  const [preview, setPreview] = useState(false)
  const [imageUrl, setImageUrl] = useState(post?.imageUrl ?? "")
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  const [busy, setBusy] = useState<AssistMode | "excerpt" | null>(null)
  const [assistError, setAssistError] = useState<string | null>(null)
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null)

  function handleSubmit(formData: FormData) {
    formData.set("id", id)
    startTransition(async () => {
      const result = await savePostAction(formData)
      if (result.error) {
        setError(result.error)
        setSaved(false)
        return
      }
      setError(null)
      setSaved(true)
      if (!id && result.id) {
        setId(result.id)
        router.replace(`/admin/blog/${result.id}`)
      } else {
        router.refresh()
      }
    })
  }

  async function runAssist(mode: AssistMode) {
    setBusy(mode)
    setAssistError(null)
    setSuggestions(null)
    try {
      const data = await callAssist({ mode, text: content, title })
      setSuggestions(data.suggestions ?? [])
    } catch (e: any) {
      setAssistError(e.message)
    } finally {
      setBusy(null)
    }
  }

  async function uploadCover(file: File) {
    setUploading(true)
    setUploadError(null)
    try {
      const body = new FormData()
      body.set("file", file)
      const res = await fetch("/admin/api/upload", { method: "POST", body })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error ?? "Upload failed")
      setImageUrl(data.url)
    } catch (e: any) {
      setUploadError(e.message)
    } finally {
      setUploading(false)
    }
  }

  async function suggestExcerpt() {
    setBusy("excerpt")
    setAssistError(null)
    try {
      const data = await callAssist({ mode: "excerpt", text: content, title })
      if (data.excerpt) setExcerpt(data.excerpt)
    } catch (e: any) {
      setAssistError(e.message)
    } finally {
      setBusy(null)
    }
  }

  function accept(s: Suggestion) {
    if (!content.includes(s.original)) {
      setSuggestions((cur) => cur?.filter((x) => x !== s) ?? null)
      return
    }
    setContent((c) => c.replace(s.original, () => s.replacement))
    setSuggestions((cur) => cur?.filter((x) => x !== s) ?? null)
  }

  function acceptAll() {
    let next = content
    for (const s of suggestions ?? []) {
      if (next.includes(s.original)) next = next.replace(s.original, () => s.replacement)
    }
    setContent(next)
    setSuggestions([])
  }

  const words = content.trim().split(/\s+/).filter(Boolean).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link href="/admin/blog">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back to posts</span>
            </Link>
          </Button>
          <h1 className="text-2xl font-serif">{post ? "Edit post" : "New post"}</h1>
        </div>
        <div className="flex items-center gap-3">
          {saved && !isPending && <span className="text-sm text-muted-foreground">Saved</span>}
          <Button type="button" disabled={isPending} onClick={() => formRef.current?.requestSubmit()}>
            {isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <form ref={formRef} action={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="content">Post (markdown) &middot; {words} words</Label>
              <div className="flex gap-1">
                <Button type="button" size="sm" variant={preview ? "ghost" : "secondary"} onClick={() => setPreview(false)}>
                  Write
                </Button>
                <Button type="button" size="sm" variant={preview ? "secondary" : "ghost"} onClick={() => setPreview(true)}>
                  Preview
                </Button>
              </div>
            </div>
            {/* The textarea stays mounted so its value is always submitted. */}
            <Textarea
              id="content"
              name="content"
              rows={26}
              className={preview ? "hidden" : "font-mono text-sm leading-relaxed"}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write in markdown. # headings, **bold**, [links](https://...), lists, code."
            />
            {preview && (
              <div className="min-h-[30rem] space-y-4 rounded-md border p-4 [&_a]:underline [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:bg-muted [&_pre]:p-3 [&_ul]:list-disc [&_ul]:pl-6">
                {content.trim() ? <ReactMarkdown>{content}</ReactMarkdown> : <p className="text-muted-foreground">Nothing to preview.</p>}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">Cover image</Label>
            {imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt="Cover preview" className="aspect-video w-full max-w-md rounded-md border object-cover" />
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="sm" disabled={uploading} asChild>
                <label className="cursor-pointer">
                  <ImagePlus className="mr-1.5 h-4 w-4" />
                  {uploading ? "Uploading..." : imageUrl ? "Replace image" : "Upload image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) uploadCover(f)
                      e.target.value = ""
                    }}
                  />
                </label>
              </Button>
              {imageUrl && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setImageUrl("")}>
                  Remove
                </Button>
              )}
            </div>
            <Input
              id="imageUrl"
              name="imageUrl"
              placeholder="...or paste an image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            {uploadError && <p className="text-sm text-destructive">{uploadError}</p>}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="excerpt">Excerpt</Label>
              <Button type="button" size="sm" variant="ghost" disabled={!content.trim() || busy !== null} onClick={suggestExcerpt}>
                <Sparkles className="mr-1.5 h-3.5 w-3.5" /> {busy === "excerpt" ? "Writing..." : "Suggest"}
              </Button>
            </div>
            <Textarea id="excerpt" name="excerpt" rows={3} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" name="slug" placeholder="auto from title" defaultValue={post?.slug ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma-separated)</Label>
              <Input id="tags" name="tags" placeholder="React, AI" defaultValue={post?.tags.join(", ") ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="postDate">Date</Label>
              <Input id="postDate" name="postDate" placeholder="auto: today" defaultValue={post?.postDate ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="readTime">Read time</Label>
              <Input id="readTime" name="readTime" placeholder="auto from length" defaultValue={post?.readTime ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="displayOrder">Display order</Label>
              <Input id="displayOrder" name="displayOrder" type="number" defaultValue={post?.displayOrder ?? 0} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="url">External URL (only if the post lives elsewhere; leave the post body empty)</Label>
            <Input id="url" name="url" placeholder="https://..." defaultValue={post?.url ?? ""} />
          </div>

          <div className="flex items-center gap-3">
            <Switch id="published" name="published" defaultChecked={post?.published ?? false} />
            <Label htmlFor="published">Published (visible on the site)</Label>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-lg border p-4">
            <h2 className="flex items-center gap-2 font-medium">
              <Sparkles className="h-4 w-4" /> Writing assistant
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Reviews your post and proposes edits one at a time. Nothing changes until you accept.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ASSIST.map((a) => (
                <Button
                  key={a.mode}
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!content.trim() || busy !== null}
                  onClick={() => runAssist(a.mode)}
                >
                  {busy === a.mode ? "Checking..." : a.label}
                </Button>
              ))}
            </div>
            {assistError && <p className="mt-3 text-sm text-destructive">{assistError}</p>}
          </div>

          {suggestions && (
            <div className="space-y-3">
              {suggestions.length === 0 ? (
                <p className="rounded-lg border p-4 text-sm text-muted-foreground">No more suggestions. Looks good.</p>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{suggestions.length} suggestions</span>
                    <Button type="button" size="sm" variant="secondary" onClick={acceptAll}>
                      Accept all
                    </Button>
                  </div>
                  <ul className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
                    {suggestions.map((s, i) => (
                      <li key={`${i}-${s.original}`} className="rounded-lg border p-3 text-sm">
                        <p className="text-muted-foreground line-through decoration-destructive/60">{s.original}</p>
                        <p className="mt-1">{s.replacement}</p>
                        {s.reason && <p className="mt-2 text-xs text-muted-foreground">{s.reason}</p>}
                        <div className="mt-3 flex gap-2">
                          <Button type="button" size="sm" onClick={() => accept(s)}>
                            <Check className="mr-1 h-3.5 w-3.5" /> Accept
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setSuggestions((cur) => cur?.filter((x) => x !== s) ?? null)}
                          >
                            <X className="mr-1 h-3.5 w-3.5" /> Dismiss
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </aside>
      </form>
    </div>
  )
}
