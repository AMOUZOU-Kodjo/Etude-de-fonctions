import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="glass-card max-w-xl p-8 text-center sm:p-12">
        <div className="badge badge-outline badge-lg">404</div>
        <h1 className="mt-4 text-4xl font-black tracking-tight">Page introuvable</h1>
        <p className="mt-4 text-base-content/70">
          La route demandee n'existe pas. Retourne a l'accueil pour continuer.
        </p>
        <Link to="/" className="btn btn-primary mt-6 rounded-full px-6">
          <ArrowLeft className="size-4" />
          Retour a l'accueil
        </Link>
      </div>
    </div>
  )
}
