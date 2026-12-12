// Project metadata is driven by technology tags, so it stays editable from the
// admin (Technologies field) with no extra DB columns:
//   - an AI/ML tag (e.g. "Machine Learning") lists the project under "AI Projects"
//   - a "Coming Soon" tag shows a badge and is hidden from the visible tech list
const AI_TAG = /\b(ai|ml|machine learning|deep learning|reinforcement learning|llm|nlp|computer vision|neural networks?)\b/i
const COMING_SOON_TAG = /^coming soon$/i
// A "Hidden" tag keeps a project out of the public site (list, detail page and
// Demi) while it stays in the admin, so it can be brought back by removing the tag.
const HIDDEN_TAG = /^hidden$/i

export type ProjectCategory = "regular" | "ai"

export function getProjectCategory(technologies: string[]): ProjectCategory {
  return technologies.some((t) => AI_TAG.test(t)) ? "ai" : "regular"
}

export function isComingSoon(technologies: string[]): boolean {
  return technologies.some((t) => COMING_SOON_TAG.test(t.trim()))
}

export function isHidden(technologies: string[]): boolean {
  return technologies.some((t) => HIDDEN_TAG.test(t.trim()))
}

export function displayTechnologies(technologies: string[]): string[] {
  return technologies.filter((t) => !COMING_SOON_TAG.test(t.trim()) && !HIDDEN_TAG.test(t.trim()))
}
