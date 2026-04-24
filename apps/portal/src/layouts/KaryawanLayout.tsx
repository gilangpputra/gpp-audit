import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, User, FileText, LogOut, CalendarCheck, Umbrella, DollarSign,
} from 'lucide-react'
import { useAuthKaryawan } from '../store/authKaryawanStore'

const NAV_ITEMS = [
  { to: '/karyawan/dashboard', label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/karyawan/profil',    label: 'Profil Saya', icon: User },
  { to: '/karyawan/dokumen',   label: 'Dokumen',     icon: FileText },
  { to: '/karyawan/absensi',   label: 'Absensi',     icon: CalendarCheck },
  { to: '/karyawan/cuti',      label: 'Cuti & Izin', icon: Umbrella },
  { to: '/karyawan/slip-gaji', label: 'Slip Gaji',   icon: DollarSign },
]

export function KaryawanLayout() {
  const navigate = useNavigate()
  const { session, logout } = useAuthKaryawan()

  function handleLogout() { logout(); navigate('/karyawan/masuk') }

  const kar = session?.karyawan

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-blue-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">K</span>
            </div>
            <span className="font-bold text-gray-900 text-sm">Portal Karyawan</span>
          </div>
          <div className="flex items-center gap-3">
            {kar && (
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-800 leading-tight">{kar.nama}</p>
                <p className="text-xs text-gray-500">{kar.jabatan} · {kar.departemen}</p>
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
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                </NavLink>
              ))}
            </div>
          </nav>
        </aside>

        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-40">
        <div className="flex">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center py-2 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-blue-600' : 'text-gray-500'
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
