/**
 * HistoryPage.jsx
 * Historique des etudes de fonctions stockees dans localStorage.
 */
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { History, Trash2, ExternalLink, BookOpen, AlertTriangle, Clock } from 'lucide-react'
import { loadHistory, saveHistory } from '../hooks/useFunctionStudy'

export default function HistoryPage() {
  const [history, setHistory] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    setHistory(loadHistory())
  }, [])

  function deleteEntry(id) {
    const updated = history.filter((e) => e.id !== id)
    setHistory(updated)
    saveHistory(updated)
  }

  function clearAll() {
    if (window.confirm('Supprimer tout l\'historique ?')) {
      setHistory([])
      saveHistory([])
    }
  }

  function reopenStudy(entry) {
    // Stocker la fonction dans sessionStorage pour la recharger dans le workspace
    sessionStorage.setItem('mathfunc-reopen', JSON.stringify({ expr: entry.expr, xMin: entry.xMin, xMax: entry.xMax }))
    navigate('/workspace')
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return iso
    }
  }

  return (
    <div className="space-y-8">
      {/* En-tete */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Historique</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight">Etudes precedentes</h1>
          <p className="mt-2 text-base-content/60">
            Retrouvez ici toutes les fonctions que vous avez etudiees. Stockage local dans le navigateur.
          </p>
        </div>
        {history.length > 0 && (
          <button className="btn btn-outline btn-error btn-sm gap-2 shrink-0 mt-2" onClick={clearAll}>
            <Trash2 className="size-4" />
            Tout effacer
          </button>
        )}
      </div>

      {/* Contenu */}
      {history.length === 0 ? (
        <div className="glass-card py-20 text-center">
          <div className="mx-auto mb-4 grid size-16 place-items-center rounded-3xl bg-base-200 text-base-content/40">
            <History className="size-8" />
          </div>
          <h3 className="text-xl font-bold text-base-content/60">Aucune etude enregistree</h3>
          <p className="mt-2 text-sm text-base-content/40">
            Lance une etude depuis le{' '}
            <Link to="/workspace" className="link link-primary">
              Workspace
            </Link>{' '}
            pour voir apparaitre l'historique ici.
          </p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>
                    <span className="flex items-center gap-2">
                      <BookOpen className="size-4" />
                      Fonction
                    </span>
                  </th>
                  <th>Intervalle</th>
                  <th>Domaine</th>
                  <th>
                    <span className="flex items-center gap-2">
                      <Clock className="size-4" />
                      Date
                    </span>
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => (
                  <tr key={entry.id} className="hover">
                    <td>
                      <code className="rounded bg-base-200 px-2 py-1 font-mono text-sm font-bold">
                        f(x) = {entry.expr}
                      </code>
                    </td>
                    <td className="text-sm">
                      [{entry.xMin} ; {entry.xMax}]
                    </td>
                    <td className="max-w-xs truncate text-sm text-base-content/70" title={entry.domain}>
                      {entry.domain}
                    </td>
                    <td className="text-xs text-base-content/50 whitespace-nowrap">{formatDate(entry.date)}</td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          className="btn btn-primary btn-xs gap-1"
                          onClick={() => reopenStudy(entry)}
                          title="Relancer cette etude"
                        >
                          <ExternalLink className="size-3" />
                          Ouvrir
                        </button>
                        <button
                          className="btn btn-ghost btn-xs text-error"
                          onClick={() => deleteEntry(entry.id)}
                          title="Supprimer"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-base-300 px-6 py-3 text-xs text-base-content/40">
            <span className="flex items-center gap-1">
              <AlertTriangle className="size-3" />
              L'historique est stocke localement dans votre navigateur. Il sera perdu si vous effacez les donnees du site.
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
