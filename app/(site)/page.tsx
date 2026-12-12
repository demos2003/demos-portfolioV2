import { World } from "@/components/world/world"
import { getProjects } from "@/lib/data/projects"
import { getBlogPosts } from "@/lib/data/blog"
import { getSkillCategories } from "@/lib/data/skills"
import { getAboutStats, getAboutBio, getContactInfo, getEducation } from "@/lib/data/about"

export default async function ThreeDPortfolio() {
  const [projects, posts, skillCategories, stats, bio, contactInfo, education] = await Promise.all([
    getProjects(),
    getBlogPosts(),
    getSkillCategories(),
    getAboutStats(),
    getAboutBio(),
    getContactInfo(),
    getEducation(),
  ])

  return (
    <World
      projects={projects}
      posts={posts}
      skillCategories={skillCategories}
      stats={stats}
      bio={bio}
      contactInfo={contactInfo}
      education={education}
    />
  )
}
