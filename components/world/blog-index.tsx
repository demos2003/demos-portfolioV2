"use client"

import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Footer } from "@/components/footer"
import { SceneLayer } from "./scene-layer"
import { Header } from "./world"
import type { BlogPost } from "@/lib/data/blog"

export function BlogIndex({ posts }: { posts: BlogPost[] }) {
  return (
    <div className="world">
      <SceneLayer />
      <Header base="/" />
      <main className="world-main">
        <section id="home" className="idx-head">
          <div className="world-wrap">
            <h1 className="font-display idx-title">Blog</h1>
            <p className="world-body mt-6">
              Notes on building software, AI and the work behind the projects.
            </p>
          </div>
        </section>
        <section id="about" className="idx-grid-wrap">
          <div className="world-wrap">
            {posts.length === 0 ? (
              <p className="world-body">Nothing published yet. Check back soon.</p>
            ) : (
              <ul className="border-t border-paper/15">
                {posts.map((p) => {
                  const inner = (
                    <>
                      <span className="post-title">{p.title}</span>
                      <span className="post-meta">
                        {p.postDate} &middot; {p.readTime}
                      </span>
                      {p.excerpt && <span className="post-excerpt">{p.excerpt}</span>}
                      {p.external ? (
                        <ArrowUpRight className="post-arrow h-5 w-5" aria-hidden="true" />
                      ) : (
                        <ArrowRight className="post-arrow h-5 w-5" aria-hidden="true" />
                      )}
                    </>
                  )
                  return (
                    <li key={p.id} className="border-b border-paper/15">
                      {p.external ? (
                        <a href={p.href} target="_blank" rel="noopener noreferrer" className="post-row">
                          {inner}
                        </a>
                      ) : (
                        <Link href={p.href} className="post-row">
                          {inner}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
            <Link href="/" className="idx-back">
              Back to home <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
