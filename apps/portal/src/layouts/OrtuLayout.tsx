import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, CreditCard, Wallet, Shield, BookOpen, Home, LogOut, FileCheck } from 'lucide-react'
import { useAuthOrtu } from '../store/authOrtuStore'

const NAV_ITEMS = [
  { to: '/ortu/dashboard',    label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/ortu/tagihan',      label: 'Tagihan',      icon: CreditCard },
  { to: '/ortu/wallet',       label: 'Wallet',       icon: Wallet },
  { to: '/ortu/izin',         label: 'Izin',         icon: Shield },
  { to: '/ortu/akademik',     label: 'Akademik',     icon: BookOpen },
  { to: '/ortu/boarding',     label: 'Boarding',     icon: Home },
  { to: '/ortu/daftar-ulang', label: 'Daftar Ulang', icon: FileCheck },
]

export function OrtuLayout() {
  const navigate = useNavigate()
  const { session, logout } = useAuthOrtu()

  function handleLogout() { logout(); navigate('/ortu/login') }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">M</span>
            </div>
            <span className="font-bold text-gray-900 text-sm">Portal Orang Tua</span>
          </div>
          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(item => (
              <NavLink key={item.to} to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'}`
                }>
                <item.icon className="w-3.5 h-3.5" />
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-700 hidden sm:block">{session?.akun.namaLengkap}</span>
            <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600 flex items-center gap-1.5 text-sm">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-40">
        <div className="flex">
          {NAV_ITEMS.slice(0, 5).map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center py-2 text-[10px] font-medium transition-colors ${isActive ? 'text-primary-600' : 'text-gray-500'}`
              }>
              <item.icon className="w-5 h-5 mb-0.5" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-6 pb-20 md:pb-6">
        <Outlet />
      </main>
    </div>
  )
}
