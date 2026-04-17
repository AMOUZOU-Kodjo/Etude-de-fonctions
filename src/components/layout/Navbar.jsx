/**
 * Navbar.jsx - Navigation principale de MathFunc Studio
 */
import { Calculator, History, Home, Info, Moon, Sigma, SunMedium } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext'

const NAV_ITEMS = [
  { to: '/', label: 'Accueil', icon: Home, end: true },
  { to: '/workspace', label: 'Workspace', icon: Calculator },
  { to: '/history', label: 'Historique', icon: History },
  { to: '/about', label: 'A propos', icon: Info },
]

function linkClass({ isActive }) {
  return [
    'btn btn-ghost btn-sm rounded-full gap-1.5',
    isActive ? 'bg-primary text-primary-content hover:bg-primary/90' : 'hover:bg-base-300',
  ].join(' ')
}

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-50 border-b border-base-300/70 bg-base-100/90 backdrop-blur">
      <div className="container-shell navbar px-0 py-2">

        {/* Logo */}
        <div className="navbar-start">
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="grid size-10 place-items-center rounded-2xl bg-primary text-primary-content shadow-md shadow-primary/20 transition-transform group-hover:scale-105">
              <Sigma className="size-5" />
            </div>
            <div className="hidden sm:block">
              <p className="text-base font-extrabold leading-tight tracking-tight">MathFunc Studio</p>
              <p className="text-xs text-base-content/50">Etude de fonctions</p>
            </div>
          </NavLink>
        </div>

        {/* Nav centre - desktop */}
        <div className="navbar-center hidden lg:flex">
          <nav className="flex items-center gap-1 rounded-full border border-base-300 bg-base-100 px-2 py-1 shadow-sm">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={linkClass}>
                <Icon className="size-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Actions droite */}
        <div className="navbar-end gap-2">
          {/* Toggle theme */}
          <button
            className="btn btn-circle btn-ghost"
            onClick={toggleTheme}
            aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
          >
            {isDark ? <SunMedium className="size-5" /> : <Moon className="size-5" />}
          </button>

          {/* Menu mobile */}
          <div className="dropdown dropdown-end lg:hidden">
            <label tabIndex={0} className="btn btn-primary btn-sm rounded-full px-4">
              Menu
            </label>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-50 mt-3 w-56 rounded-box border border-base-300 bg-base-100 p-2 shadow-xl"
            >
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink to={to} end={end}>
                    <Icon className="size-4" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </header>
  )
}
