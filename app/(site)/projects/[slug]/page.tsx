import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CaseStudy } from "@/components/world/case-study"
import { getProjectBySlug, getProjects } from "@/lib/data/projects"

export async function generateStaticParams() {
  const projects = await getProjects()
  return projects.filter((project) => project.slug).map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = await getProjectBySlug(slug)

  if (!project) {
    return { title: "Project not found — Demos" }
  }

  return {
    title: `${project.title} — Demos`,
    description: project.description,
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [project, projects] = await Promise.all([getProjectBySlug(slug), getProjects()])

  if (!project) {
    notFound()
  }

  // The next project in display order, wrapping around; none if this is the only one.
  const others = projects.filter((p) => p.slug)
  const index = others.findIndex((p) => p.slug === project.slug)
  const next = others.length > 1 ? others[(index + 1) % others.length] : null

  return <CaseStudy project={project} next={next} />
}
