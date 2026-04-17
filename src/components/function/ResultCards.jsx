/**
 * ResultCards.jsx
 * Composants d'affichage des resultats de l'etude de fonction.
 * Contient : DomainCard, DerivativeCard, AsymptoteCard, ExtremaCard, VariationTable, ValuesTable
 */
import { BookOpen, TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle2 } from 'lucide-react'
import KatexPreview from './KatexPreview'
import { fmtNum } from '../../lib/calculusEngine'

// ─── Card wrapper ────────────────────────────────────────────────────────────

function ResultCard({ icon: Icon, iconColor = 'text-primary', title, children, id }) {
  return (
    <div className="glass-card overflow-hidden" id={id}>
      <div className="flex items-center gap-3 border-b border-base-300 px-6 py-4">
        <div className={`rounded-xl bg-base-200 p-2 ${iconColor}`}>
          <Icon className="size-5" />
        </div>
        <h3 className="text-lg font-bold">{title}</h3>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  )
}

// ─── Domaine ─────────────────────────────────────────────────────────────────

export function DomainCard({ result }) {
  const { domain, forbidden } = result
  return (
    <ResultCard icon={BookOpen} title="Ensemble de definition" id="result-domain">
      <div className="space-y-3">
        <div className="rounded-2xl bg-base-200 px-5 py-3 text-center text-lg">
          <span className="mr-2 font-semibold text-primary">D</span>
          <span className="mr-2">f =</span>
          {domain === 'R' ? (
            <span className="font-mono text-xl">&#8477; (tous les reels)</span>
          ) : (
            <KatexPreview
              latex={`D_f = ${domain.replace('R', '\\mathbb{R}').replace(/\\/g, '\\').replace(/\{/g, '\\{').replace(/\}/g, '\\}')}`}
            />
          )}
        </div>
        {forbidden.length > 0 && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
            <div>
              <span className="font-semibold text-warning">Valeurs interdites : </span>
              {forbidden.map((v, i) => (
                <span key={v}>
                  {i > 0 && ', '}
                  <strong>x = {fmtNum(v)}</strong>
                </span>
              ))}
            </div>
          </div>
        )}
        {forbidden.length === 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 p-3 text-sm text-success">
            <CheckCircle2 className="size-4" />
            La fonction est definie sur &#8477; tout entier.
          </div>
        )}
      </div>
    </ResultCard>
  )
}

// ─── Derivee ─────────────────────────────────────────────────────────────────

export function DerivativeCard({ result }) {
  const { derivativeStr, derivativeLatex } = result
  return (
    <ResultCard icon={TrendingUp} title="Derivee de la fonction" id="result-derivative" iconColor="text-secondary">
      {derivativeStr ? (
        <div className="space-y-3">
          <div className="rounded-2xl bg-base-200 px-5 py-4 text-center">
            <span className="mr-2 font-semibold text-secondary">f'(x) =</span>
            {derivativeLatex ? (
              <KatexPreview latex={derivativeLatex} />
            ) : (
              <code className="font-mono text-sm">{derivativeStr}</code>
            )}
          </div>
          <p className="text-sm text-base-content/60">
            Expression brute : <code className="rounded bg-base-200 px-2 py-0.5 text-xs font-mono">{derivativeStr}</code>
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-warning">
          <AlertTriangle className="size-4" />
          La derivee n'a pas pu etre calculee automatiquement pour cette expression.
        </div>
      )}
    </ResultCard>
  )
}

// ─── Asymptotes ──────────────────────────────────────────────────────────────

export function AsymptoteCard({ result }) {
  const { asymptotes } = result
  const hasAny =
    asymptotes.vertical.length > 0 || asymptotes.horizontal !== null || asymptotes.oblique !== null

  return (
    <ResultCard icon={Minus} title="Asymptotes" id="result-asymptotes" iconColor="text-error">
      {hasAny ? (
        <div className="space-y-3">
          {asymptotes.vertical.length > 0 && (
            <div className="rounded-xl border border-error/20 bg-error/5 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-error">Asymptote(s) verticale(s)</p>
              {asymptotes.vertical.map((v) => (
                <p key={v} className="text-base">
                  <KatexPreview latex={`x = ${fmtNum(v)}`} />
                </p>
              ))}
            </div>
          )}
          {asymptotes.horizontal !== null && (
            <div className="rounded-xl border border-warning/20 bg-warning/5 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-warning">Asymptote horizontale</p>
              <KatexPreview latex={`y = ${fmtNum(asymptotes.horizontal)}`} />
            </div>
          )}
          {asymptotes.oblique && (
            <div className="rounded-xl border border-accent/20 bg-accent/5 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">Asymptote oblique</p>
              <KatexPreview
                latex={`y = ${fmtNum(asymptotes.oblique.a)}x ${asymptotes.oblique.b >= 0 ? '+' : '-'} ${fmtNum(Math.abs(asymptotes.oblique.b))}`}
              />
            </div>
          )}
          <div className="rounded-xl bg-base-200 p-3 text-sm">
            <span className="font-semibold">Limite en +</span>
            <span>&#8734;</span>
            <span> : </span>
            <strong>{fmtNum(asymptotes.limPlusInf) === 'Infinity' || asymptotes.limPlusInf === Infinity ? '+\u221e' : fmtNum(asymptotes.limPlusInf)}</strong>
            <span className="mx-3">|</span>
            <span className="font-semibold">Limite en -</span>
            <span>&#8734;</span>
            <span> : </span>
            <strong>{fmtNum(asymptotes.limMinusInf) === '-Infinity' || asymptotes.limMinusInf === -Infinity ? '-\u221e' : fmtNum(asymptotes.limMinusInf)}</strong>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-base-content/60">
          <CheckCircle2 className="size-4 text-success" />
          Aucune asymptote detectee sur la fenetre d'etude.
        </div>
      )}
    </ResultCard>
  )
}

// ─── Extrema ──────────────────────────────────────────────────────────────────

export function ExtremaCard({ result }) {
  const { extrema, zeros } = result
  return (
    <ResultCard icon={TrendingDown} title="Extremums et zeros" id="result-extrema" iconColor="text-accent">
      <div className="space-y-4">
        {/* Extrema */}
        {extrema.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Extremums</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {extrema.map((e, i) => (
                <div
                  key={i}
                  className={`rounded-xl border p-3 text-sm ${
                    e.type === 'minimum'
                      ? 'border-success/30 bg-success/10'
                      : e.type === 'maximum'
                      ? 'border-error/30 bg-error/10'
                      : 'border-base-300 bg-base-200'
                  }`}
                >
                  <span className="font-bold capitalize">{e.type === 'minimum' ? 'Minimum' : e.type === 'maximum' ? 'Maximum' : 'Critique'}</span>
                  <span className="mx-1">:</span>
                  <KatexPreview latex={`f(${fmtNum(e.x)}) = ${fmtNum(e.y)}`} />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-base-content/60">Aucun extremum detecte sur la fenetre d'etude.</p>
        )}

        {/* Zeros */}
        {zeros.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-success">Zeros de f (racines)</p>
            <div className="flex flex-wrap gap-2">
              {zeros.map((z) => (
                <span key={z} className="badge badge-success badge-outline px-3 py-3 text-sm">
                  x &asymp; {fmtNum(z)}
                </span>
              ))}
            </div>
          </div>
        )}
        {zeros.length === 0 && (
          <p className="text-sm text-base-content/60">Aucune racine detectee sur la fenetre d'etude.</p>
        )}
      </div>
    </ResultCard>
  )
}

// ─── Tableau de variations ────────────────────────────────────────────────────

export function VariationTable({ result }) {
  const { variation } = result
  return (
    <ResultCard icon={TrendingUp} title="Tableau de variations" id="result-variation" iconColor="text-primary">
      {variation.length === 0 ? (
        <p className="text-sm text-base-content/60">Impossible de construire le tableau de variations.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full text-sm">
            <thead>
              <tr>
                <th>Intervalle</th>
                <th>Signe de f'</th>
                <th>Variation</th>
                <th>f (debut)</th>
                <th>f (fin)</th>
              </tr>
            </thead>
            <tbody>
              {variation.map((iv, i) => (
                <tr key={i}>
                  <td className="font-mono text-xs">
                    [{fmtNum(iv.start)} ; {fmtNum(iv.end)}]
                  </td>
                  <td>
                    <span
                      className={`badge badge-sm ${
                        iv.sign === '+' ? 'badge-success' : iv.sign === '-' ? 'badge-error' : 'badge-ghost'
                      }`}
                    >
                      {iv.sign === '+' ? '+ (positif)' : iv.sign === '-' ? '- (negatif)' : iv.sign ?? '?'}
                    </span>
                  </td>
                  <td>
                    <span className="flex items-center gap-1">
                      {iv.monotony === 'croissante' ? (
                        <><TrendingUp className="size-4 text-success" /> Croissante</>
                      ) : iv.monotony === 'decroissante' ? (
                        <><TrendingDown className="size-4 text-error" /> Decroissante</>
                      ) : (
                        <><Minus className="size-4" /> {iv.monotony}</>
                      )}
                    </span>
                  </td>
                  <td className="font-mono">{iv.startVal !== null ? fmtNum(iv.startVal) : '...'}</td>
                  <td className="font-mono">{iv.endVal !== null ? fmtNum(iv.endVal) : '...'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ResultCard>
  )
}

// ─── Tableau de valeurs ───────────────────────────────────────────────────────

export function ValuesTable({ result }) {
  const { valuesTable, xMin, xMax } = result
  return (
    <ResultCard icon={BookOpen} title={`Tableau de valeurs [${fmtNum(xMin)} ; ${fmtNum(xMax)}]`} id="result-values" iconColor="text-secondary">
      <div className="overflow-x-auto">
        <table className="table w-full text-sm">
          <thead>
            <tr>
              <th className="text-left">x</th>
              {valuesTable.map((r) => (
                <th key={r.x} className="text-center font-mono">{fmtNum(r.x)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="font-semibold text-primary">f(x)</td>
              {valuesTable.map((r) => (
                <td key={r.x} className="text-center font-mono">
                  {r.y !== null ? fmtNum(r.y) : <span className="text-error">N/D</span>}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </ResultCard>
  )
}
