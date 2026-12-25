"use client"

import Link from "next/link"
import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { Footer } from "@/components/footer"
import { SceneLayer, type Anchor } from "./scene-layer"
import { Header, Rise } from "./world"
import { optimizeImage } from "./optimize-image"
import { displayTechnologies, isComingSoon } from "@/lib/project-category"
import { ComingSoon } from "./coming-soon"
import { BrowserFrame } from "./browser-frame"
import type { Project } from "@/lib/data/projects"

// The cover starts tipped back and settles flat as it reaches the middle of
// the screen. Under reduced motion it is simply a framed image.
function Cover({ src, alt, comingSoon }: { src: string | null; alt: string; comingSoon: boolean }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [18, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1])

  return (
    <div ref={ref} className="cs-cover-wrap">
      <motion.div
        className="cs-cover"
        style={reduce ? undefined : { rotateX, scale, transformPerspective: 1400 }}
      >
        <BrowserFrame address={alt}>
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={optimizeImage(src, 1600) ?? undefined} alt={alt} loading="eager" decoding="async" />
          ) : (
            <div className="ring-media-empty font-display">{alt}</div>
          )}
          {comingSoon && <ComingSoon />}
        </BrowserFrame>
      </motion.div>
    </div>
  )
}

function Block({ id, label, content }: { id: string; label: string; content: string }) {
  return (
    <section id={id} className="cs-block">
      <div className="world-wrap cs-block-grid">
        <h2 className="font-display cs-label">{label}</h2>
        <Rise>
          <p className="cs-text">{content}</p>
        </Rise>
      </div>
    </section>
  )
}

export function CaseStudy({ project, next }: { project: Project; next: Project | null }) {
  const blocks = [
    { id: "cs-problem", label: "Problem", content: project.problemStatement, pose: 1 },
    { id: "cs-process", label: "Process", content: project.process, pose: 3 },
    { id: "cs-solution", label: "Solution", content: project.solution, pose: 5 },
    { id: "cs-results", label: "Results", content: project.results, pose: 6 },
  ].filter((b): b is typeof b & { content: string } => !!b.content)

  const hasGallery = project.galleryImages.length > 0
  // The knot follows the reader: each section maps to one of the scene's poses.
  const anchors: Anchor[] = [
    ["cs-hero", 0],
    ...blocks.map((b): Anchor => [b.id, b.pose]),
    ...(hasGallery ? ([["cs-gallery", 3]] as Anchor[]) : []),
  ]

  return (
    <div className="world">
      <SceneLayer anchors={anchors} />
      <Header base="/" />
      <main className="world-main">
        <section id="cs-hero" className="cs-hero">
          <div className="world-wrap">
            <Link href="/projects" className="cs-back">
              <ArrowLeft className="h-4 w-4" />
              All projects
            </Link>
            <h1 className="font-display cs-title">{project.title}</h1>
            <p className="world-body mt-6">{project.description}</p>

            <dl className="cs-meta">
              {project.timeline && (
                <div>
                  <dt>Timeline</dt>
                  <dd>{project.timeline}</dd>
                </div>
              )}
              {displayTechnologies(project.technologies).length > 0 && (
                <div>
                  <dt>Technologies</dt>
                  <dd>
                    <ul className="ring-tech cs-tech">
                      {displayTechnologies(project.technologies).map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>

            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-signal cs-live">
                {isComingSoon(project.technologies) ? "Visit site" : "View live"}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </section>

        <div className="world-wrap">
          <Cover src={project.imageUrl} alt={project.title} comingSoon={isComingSoon(project.technologies)} />
        </div>

        {blocks.map((b) => (
          <Block key={b.id} id={b.id} label={b.label} content={b.content} />
        ))}

        {hasGallery && (
          <section id="cs-gallery" className="world-section">
            <div className="world-wrap">
              <h2 className="font-display world-h2">Gallery</h2>
              <div className="cs-gallery">
                {project.galleryImages.map((src, i) => (
                  <Rise key={src} delay={(i % 2) * 0.08}>
                    <div className="cs-shot">
                      <BrowserFrame address={project.title}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={optimizeImage(src, 1000) ?? undefined} alt={`${project.title} screenshot ${i + 1}`} loading="lazy" decoding="async" />
                      </BrowserFrame>
                    </div>
                  </Rise>
                ))}
              </div>
            </div>
          </section>
        )}

        {next && (
          <section className="cs-next">
            <div className="world-wrap">
              <Link href={`/projects/${next.slug}`} className="cs-next-link">
                <span className="cs-next-label">Next project</span>
                <span className="font-display cs-next-title">{next.title}</span>
                <ArrowRight className="cs-next-arrow h-10 w-10" aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
