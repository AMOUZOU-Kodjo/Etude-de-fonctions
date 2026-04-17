/**
 * HomePage.jsx - Page d'accueil de MathFunc Studio V1
 */
import { Link } from 'react-router-dom'
import {
  ArrowRight, BookOpen, CheckCircle2, Code2, Download, LineChart,
  Sigma, Sparkles, TrendingUp, FileText, Table2
} from 'lucide-react'

const FEATURES = [
  { icon: BookOpen, color: 'text-primary', title: 'Ensemble de definition', desc: 'Detection automatique des valeurs interdites : denominateurs nuls, log <= 0, racines negatives.' },
  { icon: TrendingUp, color: 'text-secondary', title: 'Derivee symbolique', desc: 'Calcul exact de f\'(x) via math.js avec affichage en notation mathematique KaTeX.' },
  { icon: Sigma, color: 'text-accent', title: 'Limites et asymptotes', desc: 'Asymptotes verticales, horizontales et obliques detectees automatiquement.' },
  { icon: LineChart, color: 'text-success', title: 'Courbe interactive', desc: 'Graphe Chart.js avec gestion des discontinuites, asymptotes et points remarquables.' },
  { icon: Table2, color: 'text-warning', title: 'Tableaux complets', desc: 'Tableau de variations, tableau de valeurs sur intervalle personnalise.' },
  { icon: Download, color: 'text-error', title: 'Exports professionnels', desc: 'PDF (jsPDF), code source LaTeX compilable Overleaf, CSV et rapport texte.' },
]

const EXAMPLES = [
  '(2x+1)/(x-3)',
  'x^2 - 4x + 3',
  'sqrt(x - 2)',
  'ln(x^2 + 1)',
  'exp(-x^2)',
  'sin(x) / x',
]

const STACKS = [
  'React 18', 'Vite', 'React Router DOM', 'Tailwind CSS', 'DaisyUI',
  'Lucide React', 'math.js', 'KaTeX', 'Chart.js', 'jsPDF',
]

export default function HomePage() {
  return (
    <div className="space-y-20">

      {/* Hero */}
      <section className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="space-y-6">
          <div className="badge badge-primary badge-outline badge-lg">V1 fonctionnelle</div>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            Etudiez n'importe quelle{' '}
            <span className="text-primary">fonction</span>{' '}
            en quelques secondes.
          </h1>
          <p className="max-w-xl text-lg text-base-content/70">
            MathFunc Studio calcule automatiquement le domaine de definition, la derivee, les asymptotes, le tableau de variations, les extremums et trace la courbe. Exportez en PDF, LaTeX ou CSV.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/workspace" className="btn btn-primary btn-lg rounded-full px-8">
              <Sparkles className="size-5" />
              Lancer une etude
              <ArrowRight className="size-5" />
            </Link>
            <Link to="/history" className="btn btn-outline btn-lg rounded-full px-6">
              Historique
            </Link>
          </div>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="border-b border-base-300 px-5 py-4">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Exemples de fonctions</p>
          </div>
          <div className="divide-y divide-base-300">
            {EXAMPLES.map((ex) => (
              <Link
                key={ex}
                to={`/workspace`}
                onClick={() => sessionStorage.setItem('mathfunc-reopen', JSON.stringify({ expr: ex, xMin: -10, xMax: 10 }))}
                className="flex items-center justify-between px-5 py-3 hover:bg-primary/5 transition-colors group"
              >
                <code className="font-mono text-sm">{ex}</code>
                <ArrowRight className="size-4 opacity-0 group-hover:opacity-100 text-primary transition-opacity" />
              </Link>
            ))}
          </div>
          <div className="border-t border-base-300 px-5 py-3 text-center">
            <Link to="/workspace" className="link link-primary text-sm font-semibold">
              Commencer avec votre propre fonction →
            </Link>
          </div>
        </div>
      </section>

      {/* Fonctionnalites */}
      <section className="space-y-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Fonctionnalites</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Tout ce dont vous avez besoin pour l'etude de fonctions
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, color, title, desc }) => (
            <article key={title} className="glass-card p-6">
              <div className={`mb-4 inline-flex rounded-2xl bg-base-200 p-3 ${color}`}>
                <Icon className="size-6" />
              </div>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-base-content/70">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="glass-card p-8 sm:p-12">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Comment ca marche</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight">En 3 etapes simples</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { step: '01', title: 'Saisir', desc: 'Entrez votre fonction en syntaxe standard. Un apercu mathematique s\'affiche instantanement.', icon: Sigma },
            { step: '02', title: 'Analyser', desc: 'Cliquez sur "Lancer l\'etude". L\'application calcule tout : domaine, derivee, asymptotes, variations.', icon: TrendingUp },
            { step: '03', title: 'Exporter', desc: 'Telechargez le rapport en PDF, le code LaTeX compilable ou les donnees en CSV.', icon: FileText },
          ].map(({ step, title, desc, icon: Icon }) => (
            <div key={step} className="flex gap-4">
              <div className="shrink-0">
                <div className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-content font-black text-lg">
                  {step}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="size-5 text-primary" />
                  <h3 className="font-bold text-lg">{title}</h3>
                </div>
                <p className="text-sm text-base-content/70">{desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link to="/workspace" className="btn btn-primary btn-lg rounded-full px-10">
            <Sparkles className="size-5" />
            Commencer maintenant
          </Link>
        </div>
      </section>

      {/* Stack technique */}
      <section className="space-y-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-base-content/50">Stack technique</p>
        <div className="flex flex-wrap justify-center gap-3">
          {STACKS.map((s) => (
            <span key={s} className="badge badge-outline badge-lg px-4 py-3">{s}</span>
          ))}
        </div>
        <p className="text-xs text-base-content/40">
          Application SPA 100% client-side. Aucune donnee envoyee a un serveur. Calculs realises dans le navigateur.
        </p>
      </section>

    </div>
  )
}
