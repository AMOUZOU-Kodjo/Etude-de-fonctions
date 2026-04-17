/**
 * WorkspacePage.jsx
 * Page principale de l'etude de fonction.
 */
import { useRef, useEffect, useState } from 'react'
import {
  AlertTriangle, BookOpen, TrendingUp, Minus,
  BarChart2, Table2, Download, Sparkles,
} from 'lucide-react'
import FunctionInput from '../components/function/FunctionInput'
import KatexPreview from '../components/function/KatexPreview'
import {
  DomainCard,
  DerivativeCard,
  AsymptoteCard,
  ExtremaCard,
  VariationTable,
  ValuesTable,
} from '../components/function/ResultCards'
import FunctionGraph from '../components/graph/FunctionGraph'
import ExportPanel from '../components/export/ExportPanel'
import { useFunctionStudy } from '../hooks/useFunctionStudy'

const SECTIONS = [
  { id: 'result-domain', label: 'Domaine', icon: BookOpen },
  { id: 'result-derivative', label: 'Derivee', icon: TrendingUp },
  { id: 'result-asymptotes', label: 'Asymptotes', icon: Minus },
  { id: 'result-extrema', label: 'Extremums', icon: Sparkles },
  { id: 'result-variation', label: 'Variations', icon: TrendingUp },
  { id: 'result-values', label: 'Valeurs', icon: Table2 },
  { id: 'func-graph', label: 'Courbe', icon: BarChart2 },
  { id: 'result-export', label: 'Export', icon: Download },
]

function scrollToId(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function WorkspacePage() {
  const { result, loading, error, analyze, reset } = useFunctionStudy()
  const [initialParams, setInitialParams] = useState(null)

  useEffect(() => {
    const raw = sessionStorage.getItem('mathfunc-reopen')
    if (raw) {
      try {
        const params = JSON.parse(raw)
        sessionStorage.removeItem('mathfunc-reopen')
        setInitialParams(params)
        analyze(params)
      } catch {}
    }
  }, [])

  function handleAnalyze(params) {
    if (!params) { reset(); return }
    analyze(params)
  }

  function getChartImage() {
    const canvas = document.querySelector('#func-graph canvas')
    if (canvas) return canvas.toDataURL('image/png')
    return null
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Workspace</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Etude complete de fonction</h1>
        <p className="mt-2 text-base-content/60">
          Saisis une fonction, configure l'intervalle et lance l'etude automatique.
        </p>
      </div>

      <FunctionInput
        onAnalyze={handleAnalyze}
        loading={loading}
        defaultExpr={initialParams ? initialParams.expr : ''}
        defaultXMin={initialParams ? initialParams.xMin : -10}
        defaultXMax={initialParams ? initialParams.xMax : 10}
      />

      {error && (
        <div className="alert alert-error shadow-lg">
          <AlertTriangle className="size-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="glass-card flex flex-col items-center gap-4 py-16 text-center">
          <span className="loading loading-ring loading-lg text-primary" />
          <div>
            <p className="text-lg font-bold">Calcul en cours...</p>
            <p className="text-sm text-base-content/60">Parsing, derivation, asymptotes, variations...</p>
          </div>
        </div>
      )}

      {result && !loading && (
        <>
          <div className="glass-card flex flex-wrap items-center gap-4 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Sparkles className="size-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">Etude terminee</p>
                <p className="font-bold text-sm">
                  f(x) ={' '}
                  {result.latex ? (
                    <KatexPreview latex={result.latex} />
                  ) : (
                    <code className="font-mono">{result.exprStr}</code>
                  )}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 ml-auto">
              <span className="badge badge-ghost text-xs">[{result.xMin} ; {result.xMax}]</span>
              <span className="badge badge-primary badge-outline text-xs">
                Df : {result.domain.length > 25 ? result.domain.slice(0, 25) + '...' : result.domain}
              </span>
              {result.asymptotes.vertical.length > 0 && (
                <span className="badge badge-error badge-outline text-xs">{result.asymptotes.vertical.length} AV</span>
              )}
              {result.extrema.length > 0 && (
                <span className="badge badge-success badge-outline text-xs">{result.extrema.length} extremum(s)</span>
              )}
            </div>
          </div>

          <div className="overflow-x-auto -mx-4 px-4">
            <div className="flex gap-2 pb-1 min-w-max">
              {SECTIONS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  className="btn btn-ghost btn-xs rounded-full border border-base-300 gap-1"
                  onClick={() => scrollToId(id)}
                >
                  <Icon className="size-3" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <DomainCard result={result} />
            <DerivativeCard result={result} />
            <AsymptoteCard result={result} />
            <ExtremaCard result={result} />
          </div>

          <VariationTable result={result} />
          <ValuesTable result={result} />
          <FunctionGraph result={result} id="func-graph" />
          <ExportPanel result={result} getChartImage={getChartImage} />
        </>
      )}

      {!result && !loading && !error && (
        <div className="glass-card py-20 text-center">
          <div className="mx-auto mb-4 grid size-16 place-items-center rounded-3xl bg-primary/10 text-primary">
            <Sparkles className="size-8" />
          </div>
          <h3 className="text-xl font-bold">Pret pour l'etude</h3>
          <p className="mt-2 text-sm text-base-content/60 max-w-sm mx-auto">
            Saisis une fonction ci-dessus et clique sur "Lancer l'etude" pour commencer.
          </p>
        </div>
      )}
    </div>
  )
}
