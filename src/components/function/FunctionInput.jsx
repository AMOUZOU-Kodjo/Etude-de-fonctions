/**
 * FunctionInput.jsx
 * Champ de saisie de fonction avec apercu LaTeX live
 */
import { useState } from 'react'
import { Calculator, RefreshCw, X } from 'lucide-react'
import KatexPreview from './KatexPreview'
import { toLatex } from '../../lib/calculusEngine'

const EXAMPLES = [
  { label: 'Polynome', expr: 'x^2 - 4*x + 3' },
  { label: 'Fraction rationnelle', expr: '(2*x + 1) / (x - 3)' },
  { label: 'Racine carree', expr: 'sqrt(x - 2)' },
  { label: 'Logarithme', expr: 'ln(x^2 + 1)' },
  { label: 'Exponentielle', expr: 'exp(-x^2)' },
  { label: 'Trigonometrique', expr: 'sin(x) / x' },
  { label: 'Cubique', expr: 'x^3 - 3*x' },
]

export default function FunctionInput({ onAnalyze, loading = false, defaultExpr = '', defaultXMin = -10, defaultXMax = 10 }) {
  const [expr, setExpr] = useState(defaultExpr)
  const [xMin, setXMin] = useState(defaultXMin)
  const [xMax, setXMax] = useState(defaultXMax)
  const [error, setError] = useState('')
  const [latexPreview, setLatexPreview] = useState('')

  function handleExprChange(val) {
    setExpr(val)
    setError('')
    if (val.trim()) {
      const ltx = toLatex(val.trim())
      setLatexPreview(ltx)
    } else {
      setLatexPreview('')
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = expr.trim()
    if (!trimmed) {
      setError('Saisis une fonction avant de lancer l\'etude.')
      return
    }
    if (xMin >= xMax) {
      setError('La borne inferieure doit etre strictement inferieure a la borne superieure.')
      return
    }
    setError('')
    onAnalyze({ expr: trimmed, xMin: Number(xMin), xMax: Number(xMax) })
  }

  function handleReset() {
    setExpr('')
    setLatexPreview('')
    setError('')
    setXMin(-10)
    setXMax(10)
    onAnalyze(null)
  }

  function useExample(ex) {
    handleExprChange(ex)
  }

  return (
    <section className="glass-card p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-2xl bg-primary text-primary-content">
          <Calculator className="size-5" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold">Saisie de la fonction</h2>
          <p className="text-sm text-base-content/60">Syntaxe : x^2, sqrt(x), ln(x), exp(x), sin(x), (2*x+1)/(x-3)</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Champ principal */}
        <div>
          <label htmlFor="func-input" className="label mb-1">
            <span className="label-text font-semibold text-base">f(x) =</span>
          </label>
          <input
            id="func-input"
            type="text"
            value={expr}
            onChange={(e) => handleExprChange(e.target.value)}
            placeholder="Ex : x^2 - 4*x + 3"
            className={`input input-bordered w-full text-lg font-mono ${error ? 'input-error' : ''}`}
            autoFocus
            autoComplete="off"
            spellCheck={false}
          />
          {error && (
            <p className="mt-2 flex items-center gap-2 text-sm text-error">
              <X className="size-4 shrink-0" />
              {error}
            </p>
          )}
        </div>

        {/* Apercu LaTeX */}
        {latexPreview && (
          <div className="rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">Apercu mathematique</p>
            <div className="text-center text-xl">
              <KatexPreview latex={latexPreview} block />
            </div>
          </div>
        )}

        {/* Fenetre d'etude */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label mb-1">
              <span className="label-text font-medium">x min</span>
            </label>
            <input
              type="number"
              value={xMin}
              onChange={(e) => setXMin(e.target.value)}
              className="input input-bordered w-full"
              step="1"
            />
          </div>
          <div>
            <label className="label mb-1">
              <span className="label-text font-medium">x max</span>
            </label>
            <input
              type="number"
              value={xMax}
              onChange={(e) => setXMax(e.target.value)}
              className="input input-bordered w-full"
              step="1"
            />
          </div>
        </div>

        {/* Exemples rapides */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-base-content/50">Exemples rapides</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.expr}
                type="button"
                className="badge badge-outline cursor-pointer hover:badge-primary transition-colors"
                onClick={() => useExample(ex.expr)}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        {/* Boutons */}
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary rounded-full px-8"
          >
            {loading ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Calcul en cours...
              </>
            ) : (
              <>
                <Calculator className="size-4" />
                Lancer l'etude
              </>
            )}
          </button>
          <button
            type="button"
            className="btn btn-outline rounded-full"
            onClick={handleReset}
          >
            <RefreshCw className="size-4" />
            Reinitialiser
          </button>
        </div>
      </form>
    </section>
  )
}
