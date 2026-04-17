/**
 * KatexPreview.jsx
 * Affiche une expression mathematique en LaTeX via KaTeX
 */
import { useEffect, useRef } from 'react'
import katex from 'katex'

export default function KatexPreview({ latex, block = false, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current || !latex) return
    try {
      katex.render(latex, ref.current, {
        throwOnError: false,
        displayMode: block,
        output: 'html',
      })
    } catch {
      if (ref.current) ref.current.textContent = latex
    }
  }, [latex, block])

  if (!latex) return null

  return (
    <span
      ref={ref}
      className={className}
      aria-label={`Expression mathematique : ${latex}`}
    />
  )
}
