/**
 * ExportPanel.jsx
 * Panneau d'export : PDF (jsPDF), LaTeX (.tex), impression navigateur.
 * Note : export DOCX necessite la lib docx qui est lourde ; on inclut
 * un export CSV/texte structuree a la place pour alleger le bundle.
 */
import { useState } from 'react'
import { Download, FileText, Printer, Code2, FileSpreadsheet, CheckCircle2 } from 'lucide-react'
import { generateLatex } from '../../lib/latexTemplates'
import { fmtNum } from '../../lib/calculusEngine'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// ─── Export PDF via jsPDF ─────────────────────────────────────────────────────

async function exportPDF(result, chartImageUrl) {
  const { jsPDF } = await import('jspdf')
  const autoTable = (await import('jspdf-autotable')).default

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const margin = 20
  let y = margin

  // Titre
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('Etude de Fonction', margin, y)
  y += 10

  doc.setFontSize(13)
  doc.setFont('helvetica', 'normal')
  doc.text(`f(x) = ${result.exprStr}`, margin, y)
  y += 8

  doc.setFontSize(9)
  doc.setTextColor(120)
  doc.text(`Genere par MathFunc Studio - ${new Date().toLocaleDateString('fr-FR')}`, margin, y)
  doc.setTextColor(0)
  y += 10

  // Ligne separatrice
  doc.setDrawColor(200)
  doc.line(margin, y, 210 - margin, y)
  y += 8

  function section(title) {
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(59, 130, 246)
    doc.text(title, margin, y)
    doc.setTextColor(0)
    doc.setFont('helvetica', 'normal')
    y += 7
  }

  function bodyText(text) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'normal')
    const lines = doc.splitTextToSize(text, 170)
    doc.text(lines, margin, y)
    y += lines.length * 6 + 2
  }

  function checkPage() {
    if (y > 270) {
      doc.addPage()
      y = margin
    }
  }

  // Domaine
  section('1. Ensemble de definition')
  bodyText(`Df = ${result.domain}`)
  if (result.forbidden.length > 0) {
    bodyText(`Valeurs interdites : ${result.forbidden.map((v) => `x = ${fmtNum(v)}`).join(', ')}`)
  }
  checkPage()

  // Derivee
  section('2. Derivee')
  bodyText(result.derivativeStr ? `f'(x) = ${result.derivativeStr}` : 'Non calculee.')
  checkPage()

  // Asymptotes
  section('3. Asymptotes')
  if (result.asymptotes.vertical.length > 0) {
    bodyText(`Asymptotes verticales : ${result.asymptotes.vertical.map((v) => `x = ${fmtNum(v)}`).join(', ')}`)
  }
  if (result.asymptotes.horizontal !== null) {
    bodyText(`Asymptote horizontale : y = ${fmtNum(result.asymptotes.horizontal)}`)
  }
  if (result.asymptotes.oblique) {
    const { a, b } = result.asymptotes.oblique
    bodyText(`Asymptote oblique : y = ${fmtNum(a)}x + ${fmtNum(b)}`)
  }
  if (result.asymptotes.vertical.length === 0 && result.asymptotes.horizontal === null && !result.asymptotes.oblique) {
    bodyText('Aucune asymptote detectee sur la fenetre d\'etude.')
  }
  checkPage()

  // Zeros
  section('4. Zeros de f')
  bodyText(
    result.zeros.length > 0
      ? `x ≈ ${result.zeros.map(fmtNum).join(', ')}`
      : 'Aucune racine detectee sur la fenetre.',
  )
  checkPage()

  // Extrema
  section('5. Extremums')
  if (result.extrema.length > 0) {
    result.extrema.forEach((e) => {
      bodyText(`${e.type === 'minimum' ? 'Min' : e.type === 'maximum' ? 'Max' : 'Critique'} : f(${fmtNum(e.x)}) = ${fmtNum(e.y)}`)
    })
  } else {
    bodyText('Aucun extremum detecte.')
  }
  checkPage()

  // Tableau de variations
  section('6. Tableau de variations')
  if (result.variation.length > 0) {
    const varHead = [['Intervalle', "Signe f'", 'Variation', 'f debut', 'f fin']]
    const varBody = result.variation.map((iv) => [
      `[${fmtNum(iv.start)} ; ${fmtNum(iv.end)}]`,
      iv.sign ?? '?',
      iv.monotony,
      iv.startVal !== null ? fmtNum(iv.startVal) : '...',
      iv.endVal !== null ? fmtNum(iv.endVal) : '...',
    ])
    autoTable(doc, {
      startY: y,
      head: varHead,
      body: varBody,
      margin: { left: margin, right: margin },
      styles: { fontSize: 9 },
      headStyles: { fillColor: [59, 130, 246] },
    })
    y = doc.lastAutoTable.finalY + 8
  }
  checkPage()

  // Tableau de valeurs
  section('7. Tableau de valeurs')
  if (result.valuesTable.length > 0) {
    const valHead = [['x', ...result.valuesTable.map((r) => fmtNum(r.x))]]
    const valBody = [['f(x)', ...result.valuesTable.map((r) => (r.y !== null ? fmtNum(r.y) : 'N/D'))]]
    autoTable(doc, {
      startY: y,
      head: valHead,
      body: valBody,
      margin: { left: margin, right: margin },
      styles: { fontSize: 8 },
      headStyles: { fillColor: [99, 102, 241] },
    })
    y = doc.lastAutoTable.finalY + 8
  }
  checkPage()

  // Graphe (si image fournie)
  if (chartImageUrl) {
    section('8. Courbe representative')
    try {
      const imgW = 170
      const imgH = 90
      if (y + imgH > 280) {
        doc.addPage()
        y = margin
      }
      doc.addImage(chartImageUrl, 'PNG', margin, y, imgW, imgH)
      y += imgH + 6
    } catch {}
  }

  doc.save(`mathfunc-etude-${Date.now()}.pdf`)
}

// ─── Export LaTeX ─────────────────────────────────────────────────────────────

function exportLatex(result) {
  const latex = generateLatex(result)
  downloadBlob(latex, `mathfunc-${Date.now()}.tex`, 'text/plain;charset=utf-8')
}

// ─── Export CSV ───────────────────────────────────────────────────────────────

function exportCSV(result) {
  const rows = [['x', 'f(x)']]
  result.valuesTable.forEach((r) => {
    rows.push([fmtNum(r.x), r.y !== null ? fmtNum(r.y) : ''])
  })
  const csv = rows.map((r) => r.join(';')).join('\n')
  downloadBlob(csv, `mathfunc-valeurs-${Date.now()}.csv`, 'text/csv;charset=utf-8')
}

// ─── Export texte structure ───────────────────────────────────────────────────

function exportText(result) {
  const lines = [
    '=== ETUDE DE FONCTION - MathFunc Studio ===',
    `Date : ${new Date().toLocaleString('fr-FR')}`,
    '',
    `Fonction : f(x) = ${result.exprStr}`,
    `Intervalle : [${fmtNum(result.xMin)} ; ${fmtNum(result.xMax)}]`,
    '',
    '--- ENSEMBLE DE DEFINITION ---',
    `Df = ${result.domain}`,
    result.forbidden.length > 0 ? `Valeurs interdites : ${result.forbidden.map((v) => `x = ${fmtNum(v)}`).join(', ')}` : '',
    '',
    '--- DERIVEE ---',
    result.derivativeStr ? `f'(x) = ${result.derivativeStr}` : 'Non calculee',
    '',
    '--- ASYMPTOTES ---',
    result.asymptotes.vertical.length > 0 ? `Verticales : ${result.asymptotes.vertical.map((v) => `x=${fmtNum(v)}`).join(', ')}` : 'Aucune asymptote verticale',
    result.asymptotes.horizontal !== null ? `Horizontale : y = ${fmtNum(result.asymptotes.horizontal)}` : '',
    result.asymptotes.oblique ? `Oblique : y = ${fmtNum(result.asymptotes.oblique.a)}x + ${fmtNum(result.asymptotes.oblique.b)}` : '',
    '',
    '--- ZEROS ---',
    result.zeros.length > 0 ? result.zeros.map((z) => `x ~ ${fmtNum(z)}`).join(', ') : 'Aucun zero detecte',
    '',
    '--- EXTREMUMS ---',
    result.extrema.length > 0
      ? result.extrema.map((e) => `${e.type} en x=${fmtNum(e.x)}: f=${fmtNum(e.y)}`).join('\n')
      : 'Aucun extremum detecte',
    '',
    '--- TABLEAU DE VARIATIONS ---',
    result.variation.map((iv) => `[${fmtNum(iv.start)};${fmtNum(iv.end)}] : ${iv.monotony} (f' ${iv.sign})`).join('\n'),
    '',
    '--- TABLEAU DE VALEURS ---',
    `x     : ${result.valuesTable.map((r) => String(fmtNum(r.x)).padStart(8)).join(' | ')}`,
    `f(x)  : ${result.valuesTable.map((r) => (r.y !== null ? String(fmtNum(r.y)).padStart(8) : '     N/D')).join(' | ')}`,
  ]
  downloadBlob(lines.filter((l) => l !== undefined).join('\n'), `mathfunc-rapport-${Date.now()}.txt`, 'text/plain;charset=utf-8')
}

// ─── Composant principal ──────────────────────────────────────────────────────

export default function ExportPanel({ result, getChartImage }) {
  const [pdfLoading, setPdfLoading] = useState(false)
  const [done, setDone] = useState(null)

  async function handlePDF() {
    setPdfLoading(true)
    setDone(null)
    try {
      const img = getChartImage ? getChartImage() : null
      await exportPDF(result, img)
      setDone('pdf')
    } catch (e) {
      console.error('Erreur export PDF :', e)
    }
    setPdfLoading(false)
  }

  function handleLatex() {
    exportLatex(result)
    setDone('latex')
  }

  function handleCSV() {
    exportCSV(result)
    setDone('csv')
  }

  function handleText() {
    exportText(result)
    setDone('txt')
  }

  function handlePrint() {
    window.print()
  }

  const exports = [
    {
      key: 'pdf',
      label: 'PDF',
      desc: 'Rapport complet avec graphe',
      icon: FileText,
      color: 'btn-error',
      action: handlePDF,
      loading: pdfLoading,
    },
    {
      key: 'latex',
      label: 'LaTeX (.tex)',
      desc: 'Code source compilable Overleaf',
      icon: Code2,
      color: 'btn-accent',
      action: handleLatex,
    },
    {
      key: 'csv',
      label: 'CSV',
      desc: 'Tableau de valeurs',
      icon: FileSpreadsheet,
      color: 'btn-success',
      action: handleCSV,
    },
    {
      key: 'txt',
      label: 'Texte (.txt)',
      desc: 'Rapport structure en texte',
      icon: Download,
      color: 'btn-secondary',
      action: handleText,
    },
  ]

  return (
    <div className="glass-card overflow-hidden" id="result-export">
      <div className="flex items-center gap-3 border-b border-base-300 px-6 py-4">
        <div className="rounded-xl bg-base-200 p-2 text-primary">
          <Download className="size-5" />
        </div>
        <h3 className="text-lg font-bold">Exporter l'etude</h3>
      </div>
      <div className="px-6 py-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {exports.map(({ key, label, desc, icon: Icon, color, action, loading }) => (
            <button
              key={key}
              className={`btn ${color} btn-outline flex-col h-auto gap-1 py-4 relative`}
              onClick={action}
              disabled={loading}
            >
              {done === key && (
                <span className="absolute top-1 right-1">
                  <CheckCircle2 className="size-4 text-success" />
                </span>
              )}
              {loading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <Icon className="size-6" />
              )}
              <span className="font-bold">{label}</span>
              <span className="text-xs font-normal opacity-70">{desc}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 border-t border-base-300 pt-4">
          <button className="btn btn-outline btn-sm gap-2" onClick={handlePrint}>
            <Printer className="size-4" />
            Imprimer (via navigateur)
          </button>
          <p className="mt-2 text-xs text-base-content/50">
            L'impression navigateur utilise le style de la page courante. Preferez l'export PDF pour un document formate.
          </p>
        </div>
      </div>
    </div>
  )
}
