"use client"

import Link from "next/link"
import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { ArrowRight, ArrowUpRight, Download, Github, Linkedin, Twitter } from "lucide-react"
import { Contact } from "@/components/contact"
import { Footer } from "@/components/footer"
import { SERVICES } from "@/components/services"
import { STEPS } from "@/components/process"
import { SceneLayer } from "./scene-layer"
import { ProjectRing } from "./project-ring"
import { world } from "./store"
import type { Project } from "@/lib/data/projects"
import type { BlogPost } from "@/lib/data/blog"
import type { SkillCategory } from "@/lib/data/skills"
import type { AboutStat, ContactInfo, EducationEntry } from "@/lib/data/about"

const SOCIALS = [
  { icon: Github, href: "https://github.com/demos2003", label: "GitHub" },
  { icon: Linkedin, href: "https://www.linkedin.com/in/iyidemilade-nasiru-halim-9b9a15269/", label: "LinkedIn" },
  { icon: Twitter, href: "https://x.com/NasiruDev", label: "Twitter" },
]

const NAV = [
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#projects", label: "Work" },
  { href: "#contact", label: "Contact" },
]

export function Rise({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function Header({ base = "" }: { base?: string }) {
  return (
    <header className="world-header">
      <a href={`${base}#home`} className="font-display world-logo" aria-label="Demos, back to top">
        Demos
      </a>
      <nav aria-label="Primary" className="world-nav">
        {NAV.map((n) => (
          <a key={n.href} href={`${base}${n.href}`}>
            {n.label}
          </a>
        ))}
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section id="home" className="world-hero">
      <div className="world-wrap hero-grid">
        <p className="hero-status">
          <span className="hero-dot" />
          Available for new projects
        </p>

        <h1 className="font-display hero-title" aria-label="Software Engineer">
          <span className="hero-line" aria-hidden="true">
            <span style={{ animationDelay: "0.1s" }}>Software</span>
          </span>
          <span className="hero-line" aria-hidden="true">
            <span className="hero-outline" style={{ animationDelay: "0.25s" }}>
              Engineer
            </span>
          </span>
        </h1>

        <div className="hero-foot">
          <p className="hero-copy">
            I&apos;m Nasiru Iyidemilade. I build full-stack applications, AI agents, and automated
            workflows, with a focus on performance, user experience, and scalable architecture.
          </p>
          <div className="hero-actions">
            <a href="#projects" className="btn-signal">
              View my work
              <ArrowRight className="h-4 w-4" />
            </a>
            <a href="/Nasiru_Iyidemilade_Resume.pdf" download className="btn-line">
              <Download className="h-4 w-4" />
              Download CV
            </a>
            <div className="hero-socials">
              {SOCIALS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                  <s.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function About({
  stats,
  bio,
  education,
}: {
  stats: AboutStat[]
  bio: string[]
  education: EducationEntry[]
}) {
  const [lead, ...rest] = bio
  return (
    <section id="about" className="world-section">
      <div className="world-wrap">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-8">
            <h2 className="font-display world-h2">About</h2>
            {lead && (
              <Rise>
                <p className="about-lead">{lead}</p>
              </Rise>
            )}
            {rest.map((p, i) => (
              <Rise key={i} delay={i * 0.08}>
                <p className="world-body">{p}</p>
              </Rise>
            ))}
            {education.length > 0 && (
              <Rise className="pt-12">
                <h3 className="font-display world-h3">Education</h3>
                <ul className="mt-6 divide-y divide-paper/10 border-y border-paper/10">
                  {education.map((e) => (
                    <li key={e.id} className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between">
                      <span className="text-paper text-lg">{e.degree}</span>
                      <span className="text-paper/60 text-sm">
                        {e.school} &middot; {e.years}
                      </span>
                    </li>
                  ))}
                </ul>
              </Rise>
            )}
          </div>
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start lg:pt-24">
            <div className="world-panel divide-y divide-paper/10">
              {stats.map((s) => (
                <div key={s.id} className="flex items-baseline justify-between gap-6 py-5">
                  <span className="font-display stat-value">{s.value}</span>
                  <span className="text-paper/60 text-sm text-right">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Services() {
  return (
    <section id="services" className="world-section">
      <div className="world-wrap">
        <h2 className="font-display world-h2">What I can do for you</h2>
        <ul className="mt-14 border-t border-paper/15">
          {SERVICES.map((s) => (
            <li
              key={s.title}
              className="service-row"
              onPointerEnter={() => (world.boost = 1)}
              onPointerMove={() => (world.boost = 1)}
            >
              <s.icon className="service-icon" aria-hidden="true" />
              <h3 className="font-display service-title">{s.title}</h3>
              <p className="service-desc">{s.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Process() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] })
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1])
  return (
    <section id="process" className="world-section">
      <div className="world-wrap">
        <h2 className="font-display world-h2">From discussion to execution</h2>
        <div ref={ref} className="process-track">
          <div className="process-line" aria-hidden="true">
            <motion.span style={{ scaleX: reduce ? 1 : fill }} />
          </div>
          <ol className="process-steps">
            {STEPS.map((s, i) => (
              <Rise key={s.title} delay={i * 0.08}>
                <li className="process-step">
                  <h3 className="font-display world-h3">{s.title}</h3>
                  <p className="world-body mt-3">{s.description}</p>
                </li>
              </Rise>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function Skills({ categories }: { categories: SkillCategory[] }) {
  if (categories.length === 0) return null
  return (
    <section id="skills" className="world-section">
      <div className="world-wrap">
        <h2 className="font-display world-h2">Skills</h2>
        <div className="mt-14 grid gap-x-16 gap-y-12 md:grid-cols-2">
          {categories.map((c) => (
            <Rise key={c.id}>
              <h3 className="font-display world-h3">{c.title}</h3>
              <ul className="mt-5 flex flex-wrap gap-2">
                {c.skills.map((s) => (
                  <li key={s.id} className="skill-chip">
                    {s.name}
                  </li>
                ))}
              </ul>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  )
}

function Writing({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null
  return (
    <section id="writing" className="world-section">
      <div className="world-wrap">
        <h2 className="font-display world-h2">Writing</h2>
        <ul className="mt-14 border-t border-paper/15">
          {posts.slice(0, 4).map((p) => (
            <li key={p.id} className="border-b border-paper/15">
              {p.external ? (
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="post-row">
                  <span className="post-title">{p.title}</span>
                  <span className="post-meta">
                    {p.postDate} &middot; {p.readTime}
                  </span>
                  <ArrowUpRight className="post-arrow h-5 w-5" aria-hidden="true" />
                </a>
              ) : (
                <Link href={p.href} className="post-row">
                  <span className="post-title">{p.title}</span>
                  <span className="post-meta">
                    {p.postDate} &middot; {p.readTime}
                  </span>
                  <ArrowUpRight className="post-arrow h-5 w-5" aria-hidden="true" />
                </Link>
              )}
            </li>
          ))}
        </ul>
        <Link href="/blog" className="idx-back">
          All writing <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  )
}

export function World({
  projects,
  posts,
  skillCategories,
  stats,
  bio,
  contactInfo,
  education,
}: {
  projects: Project[]
  posts: BlogPost[]
  skillCategories: SkillCategory[]
  stats: AboutStat[]
  bio: string[]
  contactInfo: ContactInfo
  education: EducationEntry[]
}) {
  return (
    <div className="world">
      <SceneLayer />
      <Header />
      <main className="world-main">
        <Hero />
        <About stats={stats} bio={bio} education={education} />
        <Services />
        <Process />
        <ProjectRing projects={projects} />
        <Skills categories={skillCategories} />
        <Writing posts={posts} />
        <Contact contactInfo={contactInfo} />
      </main>
      <Footer />
    </div>
  )
}
