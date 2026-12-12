import type { Metadata } from "next"
import { ProjectsIndex } from "@/components/world/projects-index"
import { getProjects } from "@/lib/data/projects"

export const metadata: Metadata = {
  title: "Work — Demos",
  description: "Case studies and selected projects by Nasiru Iyidemilade.",
}

export default async function ThreeDProjectsPage() {
  const projects = await getProjects()
  return <ProjectsIndex projects={projects} />
}
