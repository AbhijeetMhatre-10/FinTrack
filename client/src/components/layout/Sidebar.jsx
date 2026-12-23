import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { logout } from '../../redux/slices/authSlice'

// props: none
function Sidebar() {
  const location = useLocation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: '◫' },
    { label: 'Transactions', path: '/transactions', icon: '↔' },
    { label: 'Budget', path: '/budget', icon: '◎' },
    { label: 'Insights', path: '/insights', icon: '✦' },
    { label: 'Reports', path: '/reports', icon: '▤' },
    { label: 'Profile', path: '/profile', icon: '◉' }
  ]
  const isActive = (path) => location.pathname === path
  const handleLogout = () => {
    dispatch(logout())
    navigate('/login', { replace: true })
  }

  return (
    <aside className="flex shrink-0 flex-col bg-slate-950 text-white md:min-h-screen md:w-64">
      <div className="border-b border-white/10 px-6 py-5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400 text-lg font-black text-slate-950">F</span>
          <div>
            <p className="text-lg font-bold tracking-tight">FinTrack</p>
            <p className="text-xs text-slate-400">Personal finance</p>
          </div>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto p-3 md:flex-1 md:flex-col md:overflow-visible md:p-4">
        {navItems.map(({ label, path, icon }) => (
          <Link
            key={path}
            to={path}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive(path) ? 'bg-emerald-400 text-slate-950' : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span aria-hidden="true" className="w-5 text-center text-base">{icon}</span>
            {label}
          </Link>
        ))}
        <button onClick={handleLogout} className="shrink-0 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white md:hidden">
          ↪ Sign out
        </button>
      </nav>

      <div className="hidden border-t border-white/10 p-4 md:block">
        <button onClick={handleLogout} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white">
          <span className="mr-3">↪</span>Sign out
        </button>
      </div>
    </aside>
  )
}

export default Sidebar