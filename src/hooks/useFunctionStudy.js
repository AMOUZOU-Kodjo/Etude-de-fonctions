/**
 * useFunctionStudy.js
 * Hook React pour l'analyse complete d'une fonction.
 * Gere l'etat de l'analyse, le chargement, les erreurs et l'historique localStorage.
 */
import { useState, useCallback } from 'react'
import { analyzeFunction } from '../lib/calculusEngine'

const HISTORY_KEY = 'mathfunc-history'
const MAX_HISTORY = 50

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveHistory(history) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)))
  } catch {}
}

export function useFunctionStudy() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const analyze = useCallback(async ({ expr, xMin, xMax }) => {
    setLoading(true)
    setError(null)
    setResult(null)

    // On laisse le navigateur rendre l'etat loading avant le calcul
    await new Promise((res) => setTimeout(res, 50))

    try {
      const data = analyzeFunction(expr, xMin, xMax)
      if (data.error) {
        setError(data.error)
        setLoading(false)
        return
      }
      setResult(data)

      // Sauvegarder dans l'historique
      const history = loadHistory()
      const entry = {
        id: Date.now(),
        expr,
        xMin,
        xMax,
        domain: data.domain,
        date: new Date().toISOString(),
      }
      history.unshift(entry)
      saveHistory(history)
    } catch (e) {
      setError("Une erreur inattendue s'est produite. Verifie la syntaxe de ta fonction.")
      console.error(e)
    }

    setLoading(false)
  }, [])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return { result, loading, error, analyze, reset }
}

export { loadHistory, saveHistory, HISTORY_KEY }
