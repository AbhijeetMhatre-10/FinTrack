import { useSelector } from 'react-redux'

function Navbar() {
  const user = useSelector((state) => state.auth.user)

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-slate-900">Your finances, in focus</p>
          <p className="text-xs text-slate-500">A clearer view of your money</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-800">{user?.name || 'Welcome'}</p>
          <p className="hidden text-xs text-slate-500 sm:block">{user?.email}</p>
        </div>
      </div>
    </nav>
  )
}

export default Navbar