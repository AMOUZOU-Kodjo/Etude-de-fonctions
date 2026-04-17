/**
 * latexTemplates.js
 * Generateur de code source LaTeX complet pour les etudes de fonctions.
 * Produit un fichier .tex compilable sur Overleaf ou TeXLive.
 */

import { fmtNum } from './calculusEngine.js'

/**
 * Formate un nombre pour LaTeX
 */
function ltx(v) {
  if (v === null || v === undefined) return '?'
  if (v === Infinity || v === +Infinity) return '+\\infty'
  if (v === -Infinity) return '-\\infty'
  return String(v)
}

/**
 * Genere le code source LaTeX complet d'une etude de fonction.
 */
export function generateLatex(result) {
  const {
    exprStr,
    latex,
    domain,
    forbidden,
    derivativeStr,
    derivativeLatex,
    asymptotes,
    zeros,
    extrema,
    variation,
    valuesTable,
    xMin,
    xMax,
  } = result

  const date = new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })

  // --- Section domaine ---
  const domainSection = forbidden.length === 0
    ? `\\mathbb{R}`
    : `\\mathbb{R} \\setminus \\left\\{${forbidden.map(ltx).join(', ')}\\right\\}`

  // --- Section asymptotes ---
  let asymptoteLines = []
  if (asymptotes.vertical.length > 0) {
    asymptotes.vertical.forEach((v) => {
      asymptoteLines.push(`  \\item Asymptote verticale : $x = ${ltx(v)}$`)
    })
  }
  if (asymptotes.horizontal !== null) {
    asymptoteLines.push(`  \\item Asymptote horizontale : $y = ${ltx(asymptotes.horizontal)}$`)
  }
  if (asymptotes.oblique) {
    const { a, b } = asymptotes.oblique
    const sign = b >= 0 ? `+ ${ltx(b)}` : `- ${ltx(Math.abs(b))}`
    asymptoteLines.push(`  \\item Asymptote oblique : $y = ${ltx(a)}x ${sign}$`)
  }
  if (asymptoteLines.length === 0) {
    asymptoteLines.push('  \\item Aucune asymptote detectee sur la fenetre d\'etude.')
  }

  // --- Section zeros ---
  const zerosLine = zeros.length === 0
    ? "Aucune racine detectee sur la fenetre d'etude."
    : `Les zeros de $f$ sont approximativement : $x \\approx ${zeros.map(ltx).join(', \\; x \\approx ')}$`

  // --- Section extrema ---
  let extremaLines = []
  if (extrema.length === 0) {
    extremaLines.push("Aucun extremum detecte sur la fenetre d'etude.")
  } else {
    extrema.forEach((e) => {
      const typeLabel = e.type === 'minimum' ? 'Minimum local' : e.type === 'maximum' ? 'Maximum local' : 'Point critique'
      extremaLines.push(`${typeLabel} en $x = ${ltx(e.x)}$ : $f(${ltx(e.x)}) = ${ltx(e.y)}$`)
    })
  }

  // --- Tableau de variations ---
  const varRows = variation.map((iv) => {
    const arrow = iv.monotony === 'croissante' ? '$\\nearrow$' : iv.monotony === 'decroissante' ? '$\\searrow$' : '$\\rightarrow$'
    return `  $[${ltx(iv.start)};\\,${ltx(iv.end)}]$ & $${iv.sign ?? '?'}$ & ${arrow} & ${ltx(iv.startVal)} $\\to$ ${ltx(iv.endVal)} \\\\`
  })

  // --- Tableau de valeurs ---
  const valCols = valuesTable.map((r) => `${ltx(r.x)}`).join(' & ')
  const valVals = valuesTable.map((r) => (r.y !== null ? ltx(r.y) : '---')).join(' & ')

  // --- Code LaTeX final ---
  return `% =========================================================
% MathFunc Studio - Etude de fonction
% Genere le ${date}
% Compilable sur Overleaf (pdfLaTeX) ou TeXLive
% =========================================================

\\documentclass[12pt,a4paper]{article}

% ----- Packages -----
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage[french]{babel}
\\usepackage{amsmath, amssymb, amsfonts}
\\usepackage{geometry}
\\usepackage{array}
\\usepackage{booktabs}
\\usepackage{xcolor}
\\usepackage{hyperref}
\\usepackage{pgfplots}
\\pgfplotsset{compat=1.18}
\\geometry{margin=2.5cm}

% ----- Titre -----
\\title{\\textbf{Etude de Fonction}\\\\[0.5em]
  \\large $f(x) = ${latex || exprStr}$}
\\author{MathFunc Studio}
\\date{${date}}

\\begin{document}
\\maketitle
\\tableofcontents
\\newpage

% =========================================================
\\section{Expression de la fonction}
% =========================================================

$$f(x) = ${latex || exprStr}$$

Saisie brute : \\texttt{${exprStr}}

% =========================================================
\\section{Ensemble de definition}
% =========================================================

$$D_f = ${domainSection}$$

${forbidden.length > 0
  ? `Les valeurs interdites sont : $${forbidden.map((v) => `x = ${ltx(v)}`).join(', \\;')}$`
  : "La fonction est definie sur $\\mathbb{R}$ tout entier."}

% =========================================================
\\section{Derivee de la fonction}
% =========================================================

${derivativeStr
  ? `On calcule la derivee de $f$ par rapport a $x$ :
$$f'(x) = ${derivativeLatex || derivativeStr}$$`
  : `\\textit{La derivee n'a pas pu etre calculee automatiquement pour cette expression.}`}

% =========================================================
\\section{Limites et asymptotes}
% =========================================================

\\begin{itemize}
${asymptoteLines.join('\n')}
\\end{itemize}

% =========================================================
\\section{Zeros de la fonction}
% =========================================================

${zerosLine}

% =========================================================
\\section{Extremums}
% =========================================================

\\begin{itemize}
${extremaLines.map((l) => `  \\item ${l}`).join('\n')}
\\end{itemize}

% =========================================================
\\section{Tableau de variations}
% =========================================================

\\begin{center}
\\begin{tabular}{|>{\\centering\\arraybackslash}m{3cm}|c|c|c|}
  \\hline
  \\textbf{Intervalle} & \\textbf{Signe de $f'$} & \\textbf{Monotonie} & \\textbf{Valeurs} \\\\
  \\hline
${varRows.join('\n')}
  \\hline
\\end{tabular}
\\end{center}

% =========================================================
\\section{Tableau de valeurs}
% =========================================================

\\begin{center}
\\begin{tabular}{|c|${valuesTable.map(() => 'c').join('|')}|}
  \\hline
  $x$ & ${valCols} \\\\
  \\hline
  $f(x)$ & ${valVals} \\\\
  \\hline
\\end{tabular}
\\end{center}

% =========================================================
\\section{Courbe representative}
% =========================================================

\\begin{center}
\\begin{tikzpicture}
\\begin{axis}[
  width=14cm, height=10cm,
  xlabel={$x$}, ylabel={$f(x)$},
  grid=both,
  grid style={line width=0.3pt, draw=gray!30},
  xmin=${xMin}, xmax=${xMax},
  ymin=-20, ymax=20,
  axis lines=center,
  legend pos=north west,
]

% Courbe principale
\\addplot[blue, thick, samples=300, domain=${xMin}:${xMax}] {${exprStr.replace(/\^/g, '^').replace(/sqrt/g, 'sqrt').replace(/ln/g, 'ln').replace(/exp/g, 'exp')}};
\\addlegendentry{$f(x)$}

${asymptotes.vertical.map((v) => `% Asymptote verticale x = ${v}
\\draw[red, dashed, thick] (axis cs:${v},\\pgfkeysvalueof{/pgfplots/ymin}) -- (axis cs:${v},\\pgfkeysvalueof{/pgfplots/ymax});`).join('\n')}

${asymptotes.horizontal !== null
  ? `% Asymptote horizontale y = ${asymptotes.horizontal}
\\addplot[red, dashed, domain=${xMin}:${xMax}] {${asymptotes.horizontal}};
\\addlegendentry{AH : $y = ${ltx(asymptotes.horizontal)}$}`
  : ''}

${asymptotes.oblique
  ? `% Asymptote oblique
\\addplot[orange, dashed, domain=${xMin}:${xMax}] {${asymptotes.oblique.a}*x + ${asymptotes.oblique.b}};
\\addlegendentry{AO : $y = ${ltx(asymptotes.oblique.a)}x + ${ltx(asymptotes.oblique.b)}$}`
  : ''}

\\end{axis}
\\end{tikzpicture}
\\end{center}

% =========================================================
\\section*{Notes}
% =========================================================
Document genere par \\textbf{MathFunc Studio}. Les calculs utilisent une approche numerique hybride. Verifier les resultats pour les fonctions complexes.

\\end{document}
`
}
