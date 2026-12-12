"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Footer } from "@/components/footer"
import { Demi } from "@/components/demi/demi"
import { SceneLayer } from "./scene-layer"
import { Header } from "./world"
import type { Project } from "@/lib/data/projects"
import { optimizeImage } from "./optimize-image"
import { displayTechnologies, getProjectCategory, isComingSoon, type ProjectCategory } from "@/lib/project-category"
import { ComingSoon } from "./coming-soon"


// A card that leans toward the pointer. Skipped entirely under reduced motion.
function TiltCard({ project, index }: { project: Project; index: number }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 })
  const ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 })

  function onMove(e: React.PointerEvent) {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    ry.set(px * 12)
    rx.set(-py * 12)
  }
  function onLeave() {
    rx.set(0)
    ry.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className="idx-tilt"
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="ring-card ring-card-flat">
        <Link href={`/projects/${project.slug}`} className="ring-media" aria-label={`${project.title} case study`}>
          {project.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={optimizeImage(project.imageUrl) ?? undefined} alt="" loading="lazy" decoding="async" draggable={false} />
          ) : (
            <div className="ring-media-empty font-display">{project.title}</div>
          )}
          {isComingSoon(project.technologies) && <ComingSoon />}
        </Link>
        <div className="ring-meta">
          <h2 className="font-display ring-title">{project.title}</h2>
          <p className="ring-desc">{project.description}</p>
          <ul className="ring-tech" aria-label="Technologies">
            {displayTechnologies(project.technologies).slice(0, 5).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="idx-links">
            <Link href={`/projects/${project.slug}`} className="ring-cta">
              Case study <ArrowRight className="h-4 w-4" />
            </Link>
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="ring-cta idx-live">
                {isComingSoon(project.technologies) ? "Visit site" : "View live"} <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

const TABS: { id: ProjectCategory; label: string }[] = [
  { id: "regular", label: "Projects" },
  { id: "ai", label: "AI Projects" },
]

export function ProjectsIndex({ projects: all }: { projects: Project[] }) {
  const [tab, setTab] = useState<ProjectCategory>("regular")
  const counts = {
    regular: all.filter((p) => getProjectCategory(p.technologies) === "regular").length,
    ai: all.filter((p) => getProjectCategory(p.technologies) === "ai").length,
  }
  // Tabs only appear when both categories have something in them.
  const tabbed = counts.regular > 0 && counts.ai > 0
  const projects = tabbed ? all.filter((p) => getProjectCategory(p.technologies) === tab) : all

  return (
    <div className="world">
      <SceneLayer />
      <Header base="/" />
      <main className="world-main">
        <section id="home" className="idx-head">
          <div className="world-wrap">
            <h1 className="font-display idx-title">All projects</h1>
            <p className="world-body mt-6">
              {projects.length} {projects.length === 1 ? "project" : "projects"}, each with a full case study.
            </p>
          </div>
        </section>
        <section id="about" className="idx-grid-wrap">
          <div className="world-wrap">
            {tabbed && (
              <div role="tablist" aria-label="Project categories" className="idx-tabs">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    onClick={() => setTab(t.id)}
                    className="idx-tab"
                  >
                    {t.label}
                    <span>{counts[t.id]}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="idx-grid" key={tab}>
              {projects.map((p, i) => (
                <TiltCard key={p.id} project={p} index={i} />
              ))}
            </div>
            <Link href="/" className="idx-back">
              Back to home <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <Demi />
    </div>
  )
}
