import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { Building2, LogOut } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

export default function AdminLayout() {
  const session = useAuthStore(s => s.session)
  const logout = useAuthStore(s => s.logout)
  const navigate = useNavigate()
  const location = useLocation()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-primary flex">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-white/10 flex flex-col">
        <div className="px-5 py-4 border-b border-white/10">
          <h1 className="text-gold font-bold text-sm tracking-widest">PESANTREN OS</h1>
          <p className="text-white/30 text-xs mt-0.5">Platform Admin</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavItem to="/pesantren" icon={<Building2 size={15} />} label="Pesantren" active={location.pathname.startsWith('/pesantren')} />
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <div className="text-white/40 text-xs mb-2 truncate">{session?.admin.email}</div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-white/50 hover:text-white text-xs transition"
          >
            <LogOut size={13} /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}

function NavItem({ to, icon, label, active }: { to: string; icon: React.ReactNode; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition ${
        active ? 'bg-gold/10 text-gold' : 'text-white/50 hover:bg-white/5 hover:text-white'
      }`}
    >
      {icon} {label}
    </Link>
  )
}
