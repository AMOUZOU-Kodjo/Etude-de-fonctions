/**
 * Footer.jsx
 */
import { Sigma } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-base-300 bg-base-100/80 mt-16">
      <div className="container-shell py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-base-content/50">
        <div className="flex items-center gap-2">
          <div className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary">
            <Sigma className="size-4" />
          </div>
          <span className="font-semibold text-base-content/70">MathFunc Studio</span>
          <span>·</span>
          <span>V1</span>
        </div>
        <p>React · Tailwind CSS · DaisyUI · math.js · Chart.js · jsPDF · KaTeX</p>
        <p>100% client-side · Deploy sur Render</p>
      </div>
    </footer>
  )
}
