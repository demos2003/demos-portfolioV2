"use client"

import { Component, useEffect, useState, type ReactNode } from "react"
import dynamic from "next/dynamic"
import { STAGES, world } from "./store"

// WebGL is optional: the page is fully readable without it, so a failed
// context or a thrown shader never takes the content down with it.
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const Scene = dynamic(() => import("./scene"), { ssr: false })

function hasWebGL() {
  try {
    const c = document.createElement("canvas")
    return !!(c.getContext("webgl2") || c.getContext("webgl"))
  } catch {
    return false
  }
}

// Each anchor pairs a section element id with the scene pose index it maps to.
export type Anchor = [id: string, pose: number]
const DEFAULT_ANCHORS: Anchor[] = STAGES.map((id, i) => [id, i])

export function SceneLayer({ anchors = DEFAULT_ANCHORS }: { anchors?: Anchor[] }) {
  const anchorKey = JSON.stringify(anchors)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    world.reduced = mq.matches
    if (!hasWebGL()) return
    setReady(true)

    let frame = 0
    const update = () => {
      frame = 0
      const vh = window.innerHeight
      const center = window.scrollY + vh * 0.5
      const list: Anchor[] = JSON.parse(anchorKey)
      const mids = list.map(([id]) => {
        const el = document.getElementById(id)
        if (!el) return null
        const r = el.getBoundingClientRect()
        return window.scrollY + r.top + r.height / 2
      })
      let stage = list[0]?.[1] ?? 0
      for (let i = 0; i < mids.length - 1; i++) {
        const a = mids[i]
        const b = mids[i + 1]
        if (a == null || b == null) continue
        if (center >= a) {
          const t = Math.min(1, (center - a) / Math.max(1, b - a))
          stage = list[i][1] + (list[i + 1][1] - list[i][1]) * t
        }
      }
      world.stage = stage
      const max = document.documentElement.scrollHeight - vh
      world.progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const onPointer = (e: PointerEvent) => {
      world.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      world.pointerY = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    const onMotion = () => {
      world.reduced = mq.matches
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    window.addEventListener("pointermove", onPointer, { passive: true })
    mq.addEventListener("change", onMotion)
    // Layout shifts as fonts and images land; re-measure shortly after load.
    const settle = window.setTimeout(update, 600)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      window.removeEventListener("pointermove", onPointer)
      mq.removeEventListener("change", onMotion)
      window.clearTimeout(settle)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [anchorKey])

  return (
    <div aria-hidden="true" className="world-canvas">
      {ready && (
        <SceneBoundary>
          <Scene />
        </SceneBoundary>
      )}
    </div>
  )
}
