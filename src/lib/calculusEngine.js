/**
 * calculusEngine.js
 * Moteur de calcul symbolique et numerique pour MathFunc Studio V1
 * Utilise math.js pour parsing, derivation symbolique et evaluation.
 */

import * as math from 'mathjs'

// ─── Utilitaires ──────────────────────────────────────────────────────────────

/**
 * Evalue la fonction en x. Retourne NaN si erreur.
 */
export function evalAt(exprStr, x) {
  try {
    const scope = { x }
    return math.evaluate(exprStr, scope)
  } catch {
    return NaN
  }
}

/**
 * Retourne la derivee symbolique en chaine de caracteres
 */
export function computeDerivative(exprStr) {
  try {
    const node = math.parse(exprStr)
    const der = math.derivative(node, 'x')
    return der.toString()
  } catch (e) {
    return null
  }
}

/**
 * Retourne le noeud mathjs parse, null si erreur
 */
export function tryParse(exprStr) {
  try {
    return math.parse(exprStr)
  } catch {
    return null
  }
}

// ─── Domaine de definition ────────────────────────────────────────────────────

/**
 * Detecte les valeurs interdites sur une fenetre [-W, W] par echantillonnage.
 * Detecte denominateur nul, log(<=0), sqrt(<0).
 * Retourne { domain: string, forbidden: number[], warnings: string[] }
 */
export function computeDomain(exprStr, W = 20, steps = 4000) {
  const forbidden = []
  const warnings = []

  for (let i = 0; i <= steps; i++) {
    const x = -W + (2 * W * i) / steps
    const y = evalAt(exprStr, x)
    if (!isFinite(y) || isNaN(y)) {
      // Verifier si c'est une vraie singularite en testant autour
      const yLeft = evalAt(exprStr, x - 0.001)
      const yRight = evalAt(exprStr, x + 0.001)
      if (!isFinite(yLeft) || !isFinite(yRight)) {
        // Chercher la valeur exacte par dichotomie
        const exact = findZeroOfDenominator(exprStr, x - 0.01, x + 0.01)
        if (exact !== null && !forbidden.some((v) => Math.abs(v - exact) < 0.01)) {
          forbidden.push(Math.round(exact * 1e6) / 1e6)
        }
      }
    }
  }

  forbidden.sort((a, b) => a - b)

  let domain
  if (forbidden.length === 0) {
    domain = 'R'
  } else {
    const parts = []
    let prev = '-inf'
    for (const v of forbidden) {
      parts.push(`]-inf ; ${fmtNum(v)}[`.replace('-inf', '-\u221e'))
      prev = v
    }
    parts.push(`]${fmtNum(forbidden[forbidden.length - 1])} ; +\u221e[`)
    if (forbidden.length === 1) {
      domain = `R \\ {${fmtNum(forbidden[0])}}`
    } else {
      domain = `R \\ {${forbidden.map(fmtNum).join(', ')}}`
    }
  }

  return { domain, forbidden, warnings }
}

function findZeroOfDenominator(exprStr, a, b) {
  const fa = evalAt(exprStr, a)
  const fb = evalAt(exprStr, b)
  // Si les deux sont NaN, la singularite est dans [a,b]
  if (isNaN(fa) && isNaN(fb)) {
    // Dichotomie sur la distance a la singularite
    for (let i = 0; i < 60; i++) {
      const mid = (a + b) / 2
      const fm = evalAt(exprStr, mid)
      if (isNaN(fm)) {
        a = mid - 0.0001
        b = mid + 0.0001
      } else if (!isFinite(fm)) {
        return mid
      } else {
        const fmL = evalAt(exprStr, mid - 1e-7)
        const fmR = evalAt(exprStr, mid + 1e-7)
        if (!isFinite(fmL) || !isFinite(fmR)) return mid
        break
      }
    }
    return (a + b) / 2
  }
  return null
}

// ─── Asymptotes ────────────────────────────────────────────────────────────────

/**
 * Calcule les asymptotes verticales, horizontales et obliques.
 * Retourne { vertical: number[], horizontal: number|null, oblique: {a,b}|null, type: string }
 */
export function computeAsymptotes(exprStr, forbidden = [], W = 1e6) {
  const result = {
    vertical: [...forbidden],
    horizontal: null,
    oblique: null,
    limPlusInf: null,
    limMinusInf: null,
    type: 'none',
  }

  // Limites en +inf et -inf
  const yPlus = evalAt(exprStr, W)
  const yMinus = evalAt(exprStr, -W)

  result.limPlusInf = isFinite(yPlus) ? yPlus : yPlus > 0 ? +Infinity : -Infinity
  result.limMinusInf = isFinite(yMinus) ? yMinus : yMinus > 0 ? +Infinity : -Infinity

  const eps = 1

  // Asymptote horizontale
  if (isFinite(yPlus) && isFinite(yMinus)) {
    const vP = Math.round(yPlus * 1e4) / 1e4
    const vM = Math.round(yMinus * 1e4) / 1e4
    if (Math.abs(vP - vM) < eps) {
      result.horizontal = (vP + vM) / 2
      result.type = 'horizontal'
    } else {
      result.horizontal = null
      // Deux asymptotes horizontales differentes possibles
      result.limPlusInf = vP
      result.limMinusInf = vM
    }
  }

  // Asymptote oblique : f(x)/x -> a, f(x) - ax -> b
  if (!isFinite(yPlus) || !isFinite(yMinus)) {
    const BIG = 1e5
    const fBig = evalAt(exprStr, BIG)
    const fNeg = evalAt(exprStr, -BIG)
    if (isFinite(fBig) && isFinite(fNeg)) {
      const aP = fBig / BIG
      const aN = fNeg / (-BIG)
      const a = Math.round(((aP + aN) / 2) * 1e4) / 1e4
      if (isFinite(a) && Math.abs(a) > 1e-6) {
        const bP = fBig - a * BIG
        const bN = fNeg - a * (-BIG)
        const b = Math.round(((bP + bN) / 2) * 1e4) / 1e4
        if (isFinite(b)) {
          result.oblique = { a, b }
          result.type = 'oblique'
        }
      }
    }
  }

  return result
}

// ─── Zeros et extrema ──────────────────────────────────────────────────────────

/**
 * Cherche les zeros de la fonction sur [-W, W] par balayage + bissection.
 */
export function findZeros(exprStr, W = 10, steps = 2000) {
  const zeros = []
  const dx = (2 * W) / steps

  for (let i = 0; i < steps; i++) {
    const x1 = -W + i * dx
    const x2 = x1 + dx
    const y1 = evalAt(exprStr, x1)
    const y2 = evalAt(exprStr, x2)
    if (isFinite(y1) && isFinite(y2) && y1 * y2 < 0) {
      const z = bisection(exprStr, x1, x2)
      if (z !== null && !zeros.some((v) => Math.abs(v - z) < 0.01)) {
        zeros.push(Math.round(z * 1e4) / 1e4)
      }
    }
  }
  return zeros
}

function bisection(exprStr, a, b, tol = 1e-9, maxIter = 80) {
  let fa = evalAt(exprStr, a)
  let fb = evalAt(exprStr, b)
  if (!isFinite(fa) || !isFinite(fb)) return null
  for (let i = 0; i < maxIter; i++) {
    const mid = (a + b) / 2
    const fm = evalAt(exprStr, mid)
    if (!isFinite(fm)) return null
    if (Math.abs(fm) < tol || (b - a) / 2 < tol) return mid
    if (fa * fm < 0) {
      b = mid
      fb = fm
    } else {
      a = mid
      fa = fm
    }
  }
  return (a + b) / 2
}

/**
 * Calcule les extrema : zeros de la derivee, puis signe de la derivee seconde
 * Retourne { critical: [{x, y, type}], zeros: number[] }
 */
export function computeExtrema(exprStr, derStr, forbidden = [], W = 10) {
  if (!derStr) return { critical: [], zeros: [] }

  const zeros = findZeros(derStr, W)
    .filter((z) => !forbidden.some((f) => Math.abs(z - f) < 0.1))

  const critical = zeros.map((xc) => {
    const y = evalAt(exprStr, xc)
    // Classifier: min ou max
    let type = 'inflexion'
    try {
      const der2Str = computeDerivative(derStr)
      if (der2Str) {
        const d2 = evalAt(der2Str, xc)
        if (d2 > 1e-6) type = 'minimum'
        else if (d2 < -1e-6) type = 'maximum'
      }
    } catch {}
    return { x: Math.round(xc * 1e4) / 1e4, y: Math.round(y * 1e4) / 1e4, type }
  })

  return { critical, zeros }
}

// ─── Tableau de variations ──────────────────────────────────────────────────────

/**
 * Construit le tableau de variations sur [-W, W].
 * Retourne { intervals: [{start, end, sign, monotony}] }
 */
export function computeVariation(exprStr, derStr, forbidden = [], critical = [], W = 10) {
  if (!derStr) return { intervals: [] }

  // Points de coupure : bords, critiques, valeurs interdites
  const cuts = [-W, ...forbidden, ...critical.map((c) => c.x), W]
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort((a, b) => a - b)

  const intervals = []
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i]
    const b = cuts[i + 1]
    const mid = (a + b) / 2
    if (forbidden.some((f) => Math.abs(mid - f) < 0.01)) continue
    const dMid = evalAt(derStr, mid)
    const fA = evalAt(exprStr, a)
    const fB = evalAt(exprStr, b)
    intervals.push({
      start: a,
      end: b,
      startVal: isFinite(fA) ? Math.round(fA * 1e4) / 1e4 : null,
      endVal: isFinite(fB) ? Math.round(fB * 1e4) / 1e4 : null,
      sign: isFinite(dMid) ? (dMid > 0 ? '+' : dMid < 0 ? '-' : '0') : null,
      monotony: isFinite(dMid) ? (dMid > 0 ? 'croissante' : dMid < 0 ? 'decroissante' : 'constante') : 'indeterminee',
    })
  }

  return { intervals }
}

// ─── Tableau de valeurs ─────────────────────────────────────────────────────────

/**
 * Genere un tableau de valeurs sur [a, b] avec n points.
 */
export function computeValuesTable(exprStr, a, b, n = 10) {
  const rows = []
  const step = (b - a) / (n - 1)
  for (let i = 0; i < n; i++) {
    const x = a + i * step
    const y = evalAt(exprStr, x)
    rows.push({
      x: Math.round(x * 1e4) / 1e4,
      y: isFinite(y) ? Math.round(y * 1e4) / 1e4 : null,
    })
  }
  return rows
}

// ─── Donnees graphiques ────────────────────────────────────────────────────────

/**
 * Genere les points pour le graphe en gerant les discontinuites.
 * Insere null pour "lever le crayon" aux asymptotes verticales.
 */
export function computeGraphPoints(exprStr, xMin, xMax, forbidden = [], steps = 800) {
  const xs = []
  const ys = []
  const dx = (xMax - xMin) / steps
  const JUMP = 50

  for (let i = 0; i <= steps; i++) {
    const x = xMin + i * dx
    // Verifier si x est proche d'une valeur interdite
    if (forbidden.some((f) => Math.abs(x - f) < Math.abs(dx) * 2)) {
      xs.push(x)
      ys.push(null)
      continue
    }
    const y = evalAt(exprStr, x)
    if (!isFinite(y) || isNaN(y)) {
      xs.push(x)
      ys.push(null)
    } else {
      // Detecter saut brusque
      if (ys.length > 0 && ys[ys.length - 1] !== null && Math.abs(y - ys[ys.length - 1]) > JUMP) {
        xs.push(x)
        ys.push(null)
        xs.push(x)
        ys.push(y)
      } else {
        xs.push(x)
        ys.push(y)
      }
    }
  }

  return { xs, ys }
}

// ─── Formatage ─────────────────────────────────────────────────────────────────

export function fmtNum(v) {
  if (v === null || v === undefined) return ''
  if (v === Infinity || v === +Infinity) return '+\u221e'
  if (v === -Infinity) return '-\u221e'
  if (Number.isInteger(v)) return String(v)
  return String(Math.round(v * 10000) / 10000)
}

/**
 * Convertit une expression mathjs string en LaTeX via mathjs toTex
 */
export function toLatex(exprStr) {
  try {
    const node = math.parse(exprStr)
    return node.toTex()
  } catch {
    return exprStr
  }
}

/**
 * Analyse complete d'une fonction.
 * Retourne toutes les donnees pour l'UI.
 */
export function analyzeFunction(exprStr, xMin = -10, xMax = 10) {
  const errors = []

  // Validation parsing
  const node = tryParse(exprStr)
  if (!node) return { error: 'Expression invalide. Verifie la syntaxe.' }

  // Latex
  let latex = exprStr
  try {
    latex = node.toTex()
  } catch {}

  // Domaine
  const domainResult = computeDomain(exprStr)
  const { domain, forbidden } = domainResult

  // Derivee
  const derivativeStr = computeDerivative(exprStr)
  let derivativeLatex = null
  if (derivativeStr) {
    try {
      derivativeLatex = math.parse(derivativeStr).toTex()
    } catch {
      derivativeLatex = derivativeStr
    }
  }

  // Asymptotes
  const asymptotes = computeAsymptotes(exprStr, forbidden)

  // Zeros de f
  const zeros = findZeros(exprStr, Math.max(Math.abs(xMin), Math.abs(xMax), 10))

  // Extrema
  const extremaResult = computeExtrema(exprStr, derivativeStr, forbidden, Math.max(Math.abs(xMin), Math.abs(xMax), 10))

  // Tableau de variations
  const variation = computeVariation(exprStr, derivativeStr, forbidden, extremaResult.critical, Math.max(Math.abs(xMin), Math.abs(xMax), 10))

  // Tableau de valeurs
  const valuesTable = computeValuesTable(exprStr, xMin, xMax, 11)

  // Points graphe
  const graphPoints = computeGraphPoints(exprStr, xMin, xMax, forbidden)

  return {
    exprStr,
    latex,
    domain,
    forbidden,
    derivativeStr,
    derivativeLatex,
    asymptotes,
    zeros,
    extrema: extremaResult.critical,
    variation: variation.intervals,
    valuesTable,
    graphPoints,
    xMin,
    xMax,
    errors,
  }
}
