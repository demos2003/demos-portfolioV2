# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two audiences, confirmed: prospective clients (founders and teams hiring a freelance engineer for web apps, mobile apps, AI agents and automation) and employers or recruiters evaluating Nasiru Iyidemilade as a hire. Both arrive from a link, skim fast, and need to answer: is this person senior, what have they shipped, and how do I get in touch.

## Product Purpose
Personal portfolio of Nasiru Iyidemilade, a full-stack software engineer. It presents services, process, skills, education, selected projects with case studies, blog posts and contact details, and converts visitors into project enquiries or interviews. Success is a visitor reaching a project case study or the contact section and remembering the site.

## Positioning
A software engineer whose portfolio is itself a piece of engineering: a live, interactive 3D scene backed by a real CMS (Supabase-driven admin for projects, blog, skills, about) and an embedded AI assistant ("Demi") that answers questions about the work.

## Operating Context
Next.js 15 App Router, React 19, Tailwind, framer-motion, Supabase content, deployed on Netlify. Existing site lives at `/`; the 3D experience is built at `/3d` so the current site stays intact. Content (projects, blog posts, skills, about stats, education, contact) is read from Supabase via `lib/data/*`.

## Capabilities and Constraints
- Reuse the real data functions and the existing Demi assistant; do not duplicate or invent content.
- 3D via three.js / react-three-fiber, scroll-driven. Must degrade to a static, readable layout for phones, low-power devices and `prefers-reduced-motion`.
- All text content stays real HTML (selectable, accessible, indexable) on top of the canvas.
- Existing tokens: ink `#101010`, paper `#F4F0EA`, signal accent; Fraunces serif + Inter sans. The current site never goes light.
- Undecided: whether `/3d` eventually replaces `/`.

## Brand Commitments
Name "Demos" / Nasiru Iyidemilade. Existing voice is plain and direct. Socials: GitHub demos2003, LinkedIn, X @NasiruDev. Existing resume PDF at `/Nasiru_Iyidemilade_Resume.pdf`.

## Evidence on Hand
Real projects, blog posts, skills, education and contact details in Supabase; project images in `public/images`; resume PDF; personal photos `ME.jpeg`, `ME2.jpeg`, `ME3.jpeg`. No testimonials or client logos have been provided; do not fabricate any.

## Product Principles
- The work is the proof: real projects and real data lead, effects serve them.
- Every animation earns its place and respects reduced motion.
- Fast first paint: content readable before the 3D scene loads.
- Engineer-grade craft: it should look hand-built, not templated.
