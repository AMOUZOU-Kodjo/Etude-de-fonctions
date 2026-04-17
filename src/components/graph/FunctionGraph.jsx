/**
 * FunctionGraph.jsx
 * Graphe interactif de la courbe avec asymptotes via Chart.js + react-chartjs-2
 */
import { useRef } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import { Download } from 'lucide-react'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
)

export default function FunctionGraph({ result, id = 'func-graph' }) {
  const chartRef = useRef(null)

  if (!result) return null

  const { graphPoints, asymptotes, xMin, xMax, exprStr } = result
  const { xs, ys } = graphPoints

  // Dataset principal : courbe de f
  const mainDataset = {
    label: `f(x) = ${exprStr}`,
    data: xs.map((x, i) => ({ x, y: ys[i] })),
    borderColor: 'rgb(59, 130, 246)',
    backgroundColor: 'rgba(59, 130, 246, 0.07)',
    borderWidth: 2.5,
    pointRadius: 0,
    tension: 0,
    fill: false,
    spanGaps: false,
  }

  const datasets = [mainDataset]

  // Asymptotes horizontales
  if (asymptotes.horizontal !== null) {
    const yH = asymptotes.horizontal
    datasets.push({
      label: `Asymptote horizontale y = ${yH}`,
      data: [
        { x: xMin, y: yH },
        { x: xMax, y: yH },
      ],
      borderColor: 'rgb(239, 68, 68)',
      borderWidth: 2,
      borderDash: [8, 5],
      pointRadius: 0,
      fill: false,
      spanGaps: true,
    })
  }

  // Asymptotes obliques
  if (asymptotes.oblique) {
    const { a, b } = asymptotes.oblique
    datasets.push({
      label: `Asymptote oblique y = ${a}x + ${b}`,
      data: [
        { x: xMin, y: a * xMin + b },
        { x: xMax, y: a * xMax + b },
      ],
      borderColor: 'rgb(249, 115, 22)',
      borderWidth: 2,
      borderDash: [8, 5],
      pointRadius: 0,
      fill: false,
      spanGaps: true,
    })
  }

  // Extrema en points visibles
  if (result.extrema && result.extrema.length > 0) {
    datasets.push({
      label: 'Extremums',
      data: result.extrema.map((e) => ({ x: e.x, y: e.y })),
      borderColor: 'rgb(239, 68, 68)',
      backgroundColor: 'rgb(239, 68, 68)',
      pointRadius: 7,
      pointStyle: 'crossRot',
      showLine: false,
    })
  }

  // Zeros en points circulaires verts
  if (result.zeros && result.zeros.length > 0) {
    datasets.push({
      label: 'Zeros',
      data: result.zeros.map((z) => ({ x: z, y: 0 })),
      borderColor: 'rgb(34, 197, 94)',
      backgroundColor: 'rgb(34, 197, 94)',
      pointRadius: 7,
      pointStyle: 'circle',
      showLine: false,
    })
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'nearest',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 14,
          font: { size: 12 },
        },
      },
      title: {
        display: true,
        text: `Courbe de f(x) = ${exprStr}`,
        font: { size: 14, weight: 'bold' },
        padding: { bottom: 16 },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            if (ctx.parsed.y === null || ctx.parsed.y === undefined) return null
            return `f(${Number(ctx.parsed.x).toFixed(3)}) = ${Number(ctx.parsed.y).toFixed(4)}`
          },
        },
      },
    },
    scales: {
      x: {
        type: 'linear',
        min: xMin,
        max: xMax,
        grid: { color: 'rgba(128,128,128,0.15)' },
        title: { display: true, text: 'x' },
        ticks: { maxTicksLimit: 12 },
      },
      y: {
        grid: { color: 'rgba(128,128,128,0.15)' },
        title: { display: true, text: 'f(x)' },
        ticks: { maxTicksLimit: 10 },
      },
    },
    animation: { duration: 400 },
  }

  // Ajouter annotations verticales (asymptotes) via dataset avec coordonnees y extremes
  asymptotes.vertical.forEach((v, idx) => {
    // Calculer yMin et yMax a partir des donnees visibles
    const validYs = ys.filter((y) => y !== null && isFinite(y))
    const yDataMin = validYs.length > 0 ? Math.min(...validYs) : -20
    const yDataMax = validYs.length > 0 ? Math.max(...validYs) : 20
    const pad = Math.abs(yDataMax - yDataMin) * 0.1 + 2
    datasets.push({
      label: idx === 0 ? `Asymptote(s) verticale(s)` : `_av${idx}`,
      data: [
        { x: v, y: yDataMin - pad },
        { x: v, y: yDataMax + pad },
      ],
      borderColor: 'rgb(239, 68, 68)',
      borderWidth: 2,
      borderDash: [6, 4],
      pointRadius: 0,
      fill: false,
      spanGaps: true,
      hidden: false,
    })
  })

  function handleDownload() {
    const chart = chartRef.current
    if (!chart) return
    const url = chart.toBase64Image('image/png', 1)
    const a = document.createElement('a')
    a.href = url
    a.download = `mathfunc-graph-${Date.now()}.png`
    a.click()
  }

  return (
    <div className="glass-card overflow-hidden" id={id}>
      <div className="flex items-center justify-between border-b border-base-300 px-6 py-4">
        <h3 className="text-lg font-bold">Courbe representative</h3>
        <button
          className="btn btn-ghost btn-sm gap-2"
          onClick={handleDownload}
          title="Telecharger le graphe en PNG"
        >
          <Download className="size-4" />
          PNG
        </button>
      </div>
      <div className="p-4" style={{ height: '420px' }}>
        <Line
          ref={chartRef}
          data={{ datasets }}
          options={options}
          id={`chartjs-${id}`}
        />
      </div>
      {asymptotes.vertical.length > 0 && (
        <p className="border-t border-base-300 px-6 py-3 text-xs text-base-content/60">
          Asymptotes verticales (pointilles rouges) : x = {asymptotes.vertical.join(', x = ')}
        </p>
      )}
    </div>
  )
}
