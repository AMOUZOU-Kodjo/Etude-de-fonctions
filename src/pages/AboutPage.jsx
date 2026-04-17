/**
 * AboutPage.jsx - Page a propos de MathFunc Studio V1
 */
import { BookOpen, Code2, Cpu, Github, Package, Zap } from 'lucide-react'

const TECH = [
  { name: 'React 18', role: 'Framework UI', desc: 'Composants reactifs avec hooks et context API.' },
  { name: 'math.js', role: 'Moteur de calcul', desc: 'Parsing symbolique, derivation, evaluation numerique.' },
  { name: 'KaTeX', role: 'Rendu mathematique', desc: 'Affichage LaTeX haute qualite dans le navigateur.' },
  { name: 'Chart.js', role: 'Graphique interactif', desc: 'Trace de courbes avec gestion des discontinuites.' },
  { name: 'jsPDF', role: 'Export PDF', desc: 'Generation de rapports PDF directement cote client.' },
  { name: 'Tailwind CSS + DaisyUI', role: 'Design system', desc: 'Interface moderne, responsive, claire et sombre.' },
  { name: 'React Router DOM', role: 'Navigation SPA', desc: 'Routing cote client avec pages dediees.' },
  { name: 'Lucide React', role: 'Icones', desc: 'Iconographie coherente et accessible.' },
  { name: 'Vite', role: 'Build tool', desc: 'Bundling rapide et deploy optimise pour Render.' },
]

const FEATURES_V1 = [
  'Ensemble de definition avec detection des valeurs interdites',
  'Derivee symbolique via math.js',
  'Asymptotes verticales, horizontales et obliques',
  'Zeros de la fonction par dichotomie',
  'Extremums (classification min / max / inflexion)',
  'Tableau de variations',
  'Tableau de valeurs sur intervalle',
  'Graphe interactif avec asymptotes et points remarquables',
  'Export PDF complet avec jsPDF',
  'Export code source LaTeX compilable (Overleaf)',
  'Export CSV et rapport texte',
  'Historique dans localStorage',
  'Apercu LaTeX live (KaTeX)',
  'Theme clair / sombre',
]

const ROADMAP = [
  { version: 'V2', items: ['Zoom / pan interactif sur le graphe', 'Support trigonometrique ameliore', 'Etude de fonctions composees', 'Export DOCX complet'] },
  { version: 'V3', items: ['Comparaison de fonctions', 'Mode enseignant avec PDF exercice + corrige', 'Integration avec Overleaf via API', 'Partage d\'etude par lien URL'] },
]

export default function AboutPage() {
  return (
    <div className="space-y-12">

      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">A propos</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">MathFunc Studio V1</h1>
        <p className="mt-3 max-w-2xl text-base-content/70">
          Application web client-side pour l'etude complete de fonctions mathematiques. Concu pour les etudiants et les enseignants. 100% dans le navigateur, aucune donnee envoyee a un serveur.
        </p>
      </div>

      {/* Fonctionnalites V1 */}
      <section className="glass-card p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-success/10 p-2 text-success"><Zap className="size-5" /></div>
          <h2 className="text-xl font-bold">Fonctionnalites incluses en V1</h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {FEATURES_V1.map((f) => (
            <div key={f} className="flex items-start gap-2 text-sm">
              <span className="mt-0.5 text-success">✓</span>
              <span>{f}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Stack technique */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2 text-primary"><Package className="size-5" /></div>
          <h2 className="text-xl font-bold">Stack technique</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TECH.map(({ name, role, desc }) => (
            <div key={name} className="glass-card p-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-primary/10 p-1.5 text-primary"><Code2 className="size-4" /></div>
                <div>
                  <p className="font-bold text-sm">{name}</p>
                  <p className="text-xs text-primary font-medium">{role}</p>
                  <p className="mt-1 text-xs text-base-content/60">{desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture */}
      <section className="glass-card p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-accent/10 p-2 text-accent"><Cpu className="size-5" /></div>
          <h2 className="text-xl font-bold">Architecture</h2>
        </div>
        <pre className="overflow-x-auto rounded-2xl bg-base-200 p-5 text-sm leading-7">{`src/
  app/
    App.jsx          # Shell applicatif
    styles.css       # Tailwind + DaisyUI
  components/
    common/          # SectionTitle, etc.
    export/          # ExportPanel (PDF, LaTeX, CSV)
    function/        # FunctionInput, KatexPreview, ResultCards
    graph/           # FunctionGraph (Chart.js)
    layout/          # Navbar, Footer, AppShell
  contexts/
    ThemeContext.jsx  # Theme clair/sombre
  hooks/
    useFunctionStudy.js  # Logique metier + historique
  lib/
    calculusEngine.js    # Moteur math (mathjs)
    latexTemplates.js    # Generateur code LaTeX
  pages/
    HomePage.jsx
    WorkspacePage.jsx    # Page principale
    HistoryPage.jsx
    AboutPage.jsx
    NotFoundPage.jsx
  routes/
    AppRoutes.jsx`}</pre>
      </section>

      {/* Roadmap */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-secondary/10 p-2 text-secondary"><BookOpen className="size-5" /></div>
          <h2 className="text-xl font-bold">Roadmap</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {ROADMAP.map(({ version, items }) => (
            <div key={version} className="glass-card p-5">
              <span className="badge badge-outline badge-primary mb-3">{version}</span>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-base-content/70">
                    <span className="text-base-content/30">→</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-2 rounded-2xl border border-base-300 bg-base-100 p-4 text-sm text-base-content/50">
        <Github className="size-4 shrink-0" />
        Deploye sur Render · Build Vite · SPA avec rewrite /* → index.html · Aucune donnee serveur
      </div>

    </div>
  )
}
