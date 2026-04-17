# MathFunc Studio — V1 Fonctionnelle

Application web complète d'étude de fonctions mathématiques. 100% client-side, déployable sur Render.

## Fonctionnalités V1

- **Saisie de fonction** avec aperçu LaTeX live (KaTeX)
- **Ensemble de définition** : détection automatique des valeurs interdites
- **Dérivée symbolique** via math.js
- **Asymptotes** : verticales, horizontales, obliques
- **Tableau de variations** avec signe de f'
- **Extrémums** : classification min/max/inflexion
- **Tableau de valeurs** sur intervalle personnalisé
- **Graphe interactif** Chart.js avec asymptotes et points remarquables
- **Export PDF** (jsPDF + jspdf-autotable)
- **Export LaTeX** (.tex compilable Overleaf)
- **Export CSV** et rapport texte
- **Historique** dans localStorage
- **Thème clair / sombre**

## Stack technique

| Lib | Rôle |
|-----|------|
| React 18 | Framework UI |
| Vite | Build tool |
| React Router DOM | Routing SPA |
| Tailwind CSS 4 + DaisyUI 5 | Design system |
| Lucide React | Icônes |
| math.js | Moteur de calcul (parsing, dérivation) |
| KaTeX | Rendu mathématique LaTeX |
| Chart.js + react-chartjs-2 | Graphique interactif |
| jsPDF + jspdf-autotable | Export PDF |

## Démarrage local

```bash
npm install
npm run dev
```

## Build de production

```bash
npm run build
npm run preview
```

## Déploiement sur Render

Ce projet inclut un fichier `render.yaml` prêt pour un déploiement **Static Site** sur Render.

- **Build command** : `npm install && npm run build`
- **Publish directory** : `dist`
- **Rewrite SPA** : `/* → /index.html` (pour React Router DOM)

### Étapes

1. Pusher ce dossier sur un dépôt GitHub/GitLab
2. Se connecter à [render.com](https://render.com)
3. New → Static Site → connecter le dépôt
4. Render détecte automatiquement le `render.yaml`
5. Deploy → URL fournie automatiquement

## Arborescence

```
src/
  app/
    App.jsx
    styles.css
  components/
    common/       SectionTitle
    export/       ExportPanel (PDF, LaTeX, CSV)
    function/     FunctionInput, KatexPreview, ResultCards
    graph/        FunctionGraph (Chart.js)
    layout/       Navbar, Footer, AppShell
  contexts/       ThemeContext
  hooks/          useFunctionStudy
  lib/
    calculusEngine.js    Moteur mathématique
    latexTemplates.js    Génération LaTeX
  pages/
    HomePage, WorkspacePage, HistoryPage, AboutPage, NotFoundPage
  routes/
    AppRoutes
  utils/
    cn.js
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Accueil avec présentation et exemples |
| `/workspace` | Workspace d'étude (page principale) |
| `/history` | Historique des études (localStorage) |
| `/about` | Stack, architecture, roadmap |
| `*` | Page 404 |

## Notes

- Tous les calculs sont effectués dans le navigateur (client-side).
- Aucune donnée n'est envoyée à un serveur.
- L'historique est stocké dans `localStorage` du navigateur.
- Pour les fonctions très complexes, les résultats sont approchés numériquement.
