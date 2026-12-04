// Project metadata is driven by technology tags, so it stays editable from the
// admin (Technologies field) with no extra DB columns:
//   - an AI/ML tag (e.g. "Machine Learning") lists the project under "AI Projects"
//   - a "Coming Soon" tag shows a badge and is hidden from the visible tech list
const AI_TAG = /\b(ai|ml|machine learning|deep learning|reinforcement learning|llm|nlp|computer vision|neural networks?)\b/i
const COMING_SOON_TAG = /^coming soon$/i

export type ProjectCategory = "regular" | "ai"

export function getProjectCategory(technologies: string[]): ProjectCategory {
  return technologies.some((t) => AI_TAG.test(t)) ? "ai" : "regular"
}

export function isComingSoon(technologies: string[]): boolean {
  return technologies.some((t) => COMING_SOON_TAG.test(t.trim()))
}

export function displayTechnologies(technologies: string[]): string[] {
  return technologies.filter((t) => !COMING_SOON_TAG.test(t.trim()))
}
