import type { ReactNode } from "react"
import { ChevronLeft, ChevronRight, Lock, Plus, Share } from "lucide-react"

// Safari-style window chrome around a screenshot. The bar is decoration only,
// so it is hidden from assistive tech; the image inside keeps its own alt text.
export function BrowserFrame({ address, children }: { address: string; children: ReactNode }) {
  return (
    <div className="browser">
      <div className="browser-bar" aria-hidden="true">
        <div className="browser-side">
          <span className="browser-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="browser-nav">
            <ChevronLeft />
            <ChevronRight />
          </span>
        </div>
        <div className="browser-address">
          <Lock />
          <span>{address}</span>
        </div>
        <div className="browser-side browser-actions">
          <Share />
          <Plus />
        </div>
      </div>
      <div className="browser-view">{children}</div>
    </div>
  )
}
