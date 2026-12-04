// A project counts as an "AI project" when any of its technology tags names an
// AI/ML topic. This keeps the category editable from the admin (just add a tag
// like "Machine Learning" to the project's Technologies) with no extra DB column.
const AI_TAG = /\b(ai|ml|machine learning|deep learning|reinforcement learning|llm|nlp|computer vision|neural networks?)\b/i

export type ProjectCategory = "regular" | "ai"

export function getProjectCategory(technologies: string[]): ProjectCategory {
  return technologies.some((t) => AI_TAG.test(t)) ? "ai" : "regular"
}
