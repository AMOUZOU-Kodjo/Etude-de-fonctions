/**
 * App.jsx - Composant racine
 */
import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import AppRoutes from '../routes/AppRoutes'

/**
 * Composant interne pour gerer l'ouverture automatique
 * d'une fonction depuis l'historique ou la page d'accueil.
 */
function ReopenHandler() {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    // Si on arrive sur /workspace avec un reopen en session
    if (location.pathname === '/workspace') {
      const raw = sessionStorage.getItem('mathfunc-reopen')
      if (raw) {
        // On laisse le WorkspacePage lire lui-meme sessionStorage
        // Ce handler ne fait rien ici, c'est le workspace qui lit.
      }
    }
  }, [location.pathname, navigate])

  return null
}

export default function App() {
  return (
    <AppShell>
      <ReopenHandler />
      <AppRoutes />
    </AppShell>
  )
}
