"use client"

import Link from "next/link"
import ReactMarkdown from "react-markdown"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Footer } from "@/components/footer"
import { SceneLayer } from "./scene-layer"
import { Header } from "./world"
import { optimizeImage } from "./optimize-image"
import type { BlogPost } from "@/lib/data/blog"

export function BlogPostView({ post, next }: { post: BlogPost; next: BlogPost | null }) {
  return (
    <div className="world">
      <SceneLayer />
      <Header base="/" />
      <main className="world-main">
        <section id="home" className="cs-hero">
          <div className="world-wrap">
            <Link href="/blog" className="cs-back">
              <ArrowLeft className="h-4 w-4" /> All posts
            </Link>
            <h1 className="font-display cs-title">{post.title}</h1>
            <dl className="cs-meta">
              <div>
                <dt>Published</dt>
                <dd>{post.postDate}</dd>
              </div>
              <div>
                <dt>Read</dt>
                <dd>{post.readTime}</dd>
              </div>
              {post.tags.length > 0 && (
                <div>
                  <dt>Topics</dt>
                  <dd>{post.tags.join(", ")}</dd>
                </div>
              )}
            </dl>
          </div>
        </section>
        <section id="about" className="post-body-wrap">
          <div className="world-wrap">
            {post.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={optimizeImage(post.imageUrl, 1600) ?? undefined} alt="" className="post-cover" />
            )}
            <article className="prose-post">
              <ReactMarkdown>{post.content}</ReactMarkdown>
            </article>
            {next && (
              <Link href={next.href} className="post-next">
                <span>Next post</span>
                <strong className="font-display">
                  {next.title} <ArrowRight className="inline h-6 w-6" />
                </strong>
              </Link>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
