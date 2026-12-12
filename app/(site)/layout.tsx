import { Anton } from "next/font/google"
import "./world.css"

// Condensed display face for the public site; body copy stays on Inter.
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-display" })

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <div className={anton.variable}>{children}</div>
}
