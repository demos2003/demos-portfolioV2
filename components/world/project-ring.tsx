"use client"

import { useRef } from "react"
import Link from "next/link"
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import type { Project } from "@/lib/data/projects"
import { optimizeImage } from "./optimize-image"
import { displayTechnologies, isComingSoon } from "@/lib/project-category"
import { ComingSoon } from "./coming-soon"

const STEP = 60 // degrees between plates

function Plate({
  project,
  index,
  count,
  spin,
}: {
  project: Project
  index: number
  count: number
  spin: MotionValue<number>
}) {
  const home = (index - (count - 1) / 2) * STEP
  // How far this plate is from facing the viewer, as the ring turns.
  const dim = useTransform(spin, (r) => {
    const off = Math.abs(home + r)
    return `brightness(${Math.max(0.65, 1 - off / (STEP * 2.4)).toFixed(3)})`
  })

  return (
    <motion.div
      className="ring-plate"
      style={{
        transform: `rotateY(${home}deg) translateZ(var(--ring-r))`,
        filter: dim,
      }}
    >
      <Link href={`/projects/${project.slug}`} className="ring-card group" aria-label={`${project.title} case study`}>
        <div className="ring-media">
          {project.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={optimizeImage(project.imageUrl) ?? undefined} alt="" loading="eager" decoding="async" draggable={false} />
          ) : (
            <div className="ring-media-empty font-display">{project.title}</div>
          )}
          {isComingSoon(project.technologies) && <ComingSoon />}
        </div>
        <div className="ring-meta">
          <h3 className="font-display ring-title">{project.title}</h3>
          <p className="ring-desc">{project.description}</p>
          <ul className="ring-tech" aria-label="Technologies">
            {displayTechnologies(project.technologies).slice(0, 4).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <span className="ring-cta">
            Case study <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </motion.div>
  )
}

// A ring only fits so many plates before they overlap; the rest live on /projects.
const MAX_PLATES = 6

export function ProjectRing({ projects: all }: { projects: Project[] }) {
  const projects = all.slice(0, MAX_PLATES)
  const reduce = useReducedMotion()
  const track = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] })
  const half = ((projects.length - 1) / 2) * STEP
  const spin = useTransform(scrollYProgress, [0.08, 0.92], [half, -half])

  if (projects.length === 0) return null

  // Reduced motion: no scroll-jacked ring, just a plain list.
  if (reduce) {
    return (
      <section id="projects" className="world-section">
        <div className="world-wrap">
          <h2 className="font-display world-h2">Selected work</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {projects.map((p) => (
              <Link key={p.id} href={`/projects/${p.slug}`} className="ring-card ring-card-flat">
                <div className="ring-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.imageUrl && <img src={optimizeImage(p.imageUrl) ?? undefined} alt="" loading="lazy" />}
                </div>
                <div className="ring-meta">
                  <h3 className="font-display ring-title">{p.title}</h3>
                  <p className="ring-desc">{p.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="projects" ref={track} className="relative" style={{ height: `${Math.max(2, projects.length) * 90 + 80}vh` }}>
      <div className="ring-sticky">
        <div className="world-wrap w-full">
          <div className="flex items-end justify-between gap-6">
            <h2 className="font-display world-h2 ring-heading">Selected work</h2>
            <Link href="/projects" className="ring-all">
              All projects <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="ring-stage">
          <div className="ring-depth">
            <motion.div className="ring-spin" style={{ rotateY: spin }}>
            {projects.map((p, i) => (
              <Plate key={p.id} project={p} index={i} count={projects.length} spin={spin} />
            ))}
          </motion.div>
          </div>
        </div>
        <p className="ring-hint">Scroll to turn the ring</p>
      </div>
    </section>
  )
}
