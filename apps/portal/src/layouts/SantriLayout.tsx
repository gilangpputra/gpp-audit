import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, BookOpen, CalendarCheck, Wallet, Monitor,
  Shield, Home, Bell, Calendar, LogOut,
} from 'lucide-react'
import { useAuthSantri } from '../store/authSantriStore'

const NAV_ITEMS = [
  { to: '/santri/dashboard',  label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/santri/nilai',      label: 'Nilai & Akademik', icon: BookOpen },
  { to: '/santri/absensi',    label: 'Absensi',      icon: CalendarCheck },
  { to: '/santri/wallet',     label: 'Wallet',       icon: Wallet },
  { to: '/santri/lms',        label: 'LMS',          icon: Monitor, badge: 'Beta' },
  { to: '/santri/izin',       label: 'Izin',         icon: Shield },
  { to: '/santri/boarding',   label: 'Boarding',     icon: Home },
  { to: '/santri/pengumuman', label: 'Pengumuman',   icon: Bell },
  { to: '/santri/kalender',   label: 'Kalender',     icon: Calendar },
]

export function SantriLayout() {
  const navigate = useNavigate()
  const { session, logout } = useAuthSantri()

  function handleLogout() { logout(); navigate('/santri/masuk') }

  const santri = session?.santri

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-emerald-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">S</span>
            </div>
            <span className="font-bold text-gray-900 text-sm">Student Portal</span>
          </div>
          <div className="flex items-center gap-3">
            {santri && (
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-800 leading-tight">{santri.nama_lengkap}</p>
                <p className="text-xs text-gray-500">NIS {santri.nis} · {santri.kelas}</p>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-gray-600 flex items-center gap-1.5 text-sm"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 max-w-7xl mx-auto w-full px-4 py-5 gap-5">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-48 shrink-0">
          <nav className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="px-2 py-2 space-y-0.5">
              {NAV_ITEMS.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-40">
        <div className="flex">
          {NAV_ITEMS.slice(0, 5).map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center py-2 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-emerald-600' : 'text-gray-500'
                }`
              }
            >
              <item.icon className="w-5 h-5 mb-0.5" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
