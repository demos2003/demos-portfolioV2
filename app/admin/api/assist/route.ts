import Anthropic from "@anthropic-ai/sdk"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Admin-only (middleware guards /admin/*). A Grammarly-style editor: returns
// concrete, individually acceptable edits rather than a rewritten document.
const MODEL = process.env.WRITING_MODEL || "claude-sonnet-5-5"
const MAX_CHARS = 30000

const MODES = {
  proofread:
    "Fix spelling, grammar, punctuation, capitalisation and typos only. Do not change wording, style or meaning.",
  improve:
    "Improve clarity, flow and word choice: cut filler, fix awkward or passive phrasing, tighten rambling sentences. Keep the author's voice and meaning, and make only edits that are clearly better.",
  shorten:
    "Make the writing more concise by trimming redundancy and wordiness. Keep every key point and the author's voice.",
} as const

type Mode = keyof typeof MODES | "excerpt"

function json(body: unknown, status = 200) {
  return Response.json(body, { status })
}

function extractJson(raw: string): any {
  const start = raw.indexOf("{")
  const end = raw.lastIndexOf("}")
  if (start === -1 || end === -1) throw new Error("no json")
  return JSON.parse(raw.slice(start, end + 1))
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    return json({ error: "ANTHROPIC_API_KEY is not set." }, 503)
  }

  let body: { mode?: Mode; text?: string; title?: string }
  try {
    body = await request.json()
  } catch {
    return json({ error: "Invalid request." }, 400)
  }

  const mode = body.mode
  const text = String(body.text ?? "")
  if (!mode || (mode !== "excerpt" && !(mode in MODES))) return json({ error: "Unknown mode." }, 400)
  if (!text.trim()) return json({ error: "Write something first." }, 400)
  if (text.length > MAX_CHARS) return json({ error: "That post is too long to check in one go." }, 413)

  const client = new Anthropic()

  try {
    if (mode === "excerpt") {
      const message = await client.messages.create({
        model: MODEL,
        max_tokens: 400,
        system:
          'You write blog excerpts. Reply with JSON only: {"excerpt": "..."}. The excerpt is 1-2 plain sentences (max 200 characters) that tell a reader what the post is about. No markdown, no quotes around it.',
        messages: [{ role: "user", content: `Title: ${body.title ?? ""}\n\nPost:\n${text}` }],
      })
      const out = message.content.map((b) => (b.type === "text" ? b.text : "")).join("")
      const parsed = extractJson(out)
      return json({ excerpt: String(parsed.excerpt ?? "").trim() })
    }

    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 4000,
      system: [
        "You are a careful copy editor reviewing a blog post written in markdown.",
        MODES[mode],
        "Return JSON only, in this shape:",
        '{"suggestions":[{"original":"...","replacement":"...","reason":"..."}]}',
        "Rules:",
        "- `original` must be copied EXACTLY, character for character, from the post, and must appear in it. Keep it short: the smallest phrase or sentence that contains the problem.",
        "- `replacement` is the corrected text for that span. Preserve markdown syntax, links and code. Never edit inside code blocks.",
        "- `reason` is a short plain explanation (under 12 words).",
        "- Suggestions must not overlap. At most 25, most important first.",
        '- If nothing needs changing return {"suggestions":[]}.',
      ].join("\n"),
      messages: [{ role: "user", content: text }],
    })
    const out = message.content.map((b) => (b.type === "text" ? b.text : "")).join("")
    const parsed = extractJson(out)
    const suggestions = (Array.isArray(parsed.suggestions) ? parsed.suggestions : [])
      .map((s: any) => ({
        original: String(s?.original ?? ""),
        replacement: String(s?.replacement ?? ""),
        reason: String(s?.reason ?? ""),
      }))
      // Drop anything the model invented or that changes nothing.
      .filter((s: any) => s.original && s.original !== s.replacement && text.includes(s.original))
    return json({ suggestions })
  } catch (error) {
    console.error("[assist]", error)
    if (error instanceof Anthropic.AuthenticationError) {
      return json({ error: "Anthropic rejected the API key. Check ANTHROPIC_API_KEY." }, 502)
    }
    return json({ error: "The writing assistant failed. Try again." }, 502)
  }
}
