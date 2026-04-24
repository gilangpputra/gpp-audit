import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Building2, BedDouble, Package, LogOut,
  Shield, Activity, Heart, FileText, ChevronDown, ChevronRight, ChevronLeft,
  AlertTriangle, Users, Settings,
} from 'lucide-react'
import { useState, useEffect } from 'react'

interface SidebarGroup {
  label: string
  icon: React.ElementType
  children: { label: string; to: string; soon?: boolean }[]
}

interface SidebarItem {
  label: string
  icon: React.ElementType
  to: string
  soon?: boolean
}

type NavEntry = SidebarGroup | SidebarItem

function isGroup(item: NavEntry): item is SidebarGroup {
  return 'children' in item
}

const NAV: NavEntry[] = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/boarding' },
  {
    label: 'Asrama & Kamar', icon: Building2,
    children: [
      { label: 'Daftar Asrama',    to: '/boarding/asrama' },
      { label: 'Manajemen Kamar',  to: '/boarding/kamar' },
      { label: 'Inventaris Kamar', to: '/boarding/inventaris' },
    ],
  },
  { label: 'Alokasi Santri', icon: Users, to: '/boarding/alokasi' },
  {
    label: 'Izin & Gate Pass', icon: LogOut,
    children: [
      { label: 'Daftar Izin',  to: '/boarding/izin' },
      { label: 'Monitoring',   to: '/boarding/izin/monitoring' },
      { label: 'QR Gate Pass', to: '/boarding/izin/gate-pass' },
    ],
  },
  {
    label: 'Kedisiplinan', icon: Shield,
    children: [
      { label: 'Catatan Pelanggaran',  to: '/boarding/disiplin/pelanggaran' },
      { label: 'Reward & Poin',        to: '/boarding/disiplin/reward' },
      { label: 'Kategori Pelanggaran', to: '/boarding/disiplin/kategori' },
    ],
  },
  {
    label: 'Kegiatan Asrama', icon: Activity,
    children: [
      { label: 'Daftar Kegiatan',  to: '/boarding/kegiatan' },
      { label: 'Presensi Kegiatan',to: '/boarding/kegiatan/presensi' },
    ],
  },
  {
    label: 'Kesehatan UKS', icon: Heart,
    children: [
      { label: 'Kunjungan UKS', to: '/boarding/uks' },
      { label: 'Stok Obat',     to: '/boarding/uks/stok-obat' },
    ],
  },
  { label: 'Paket Kiriman', icon: Package, to: '/boarding/paket' },
  {
    label: 'Laporan', icon: FileText,
    children: [
      { label: 'Dashboard Pengasuhan',     to: '/boarding/laporan/pengasuhan' },
      { label: 'Laporan Disiplin',         to: '/boarding/laporan/disiplin' },
      { label: 'Laporan Kesehatan',        to: '/boarding/laporan/kesehatan' },
      { label: 'Laporan Okupansi',         to: '/boarding/laporan/okupansi' },
      { label: 'Tamu & Keamanan',          to: '/boarding/laporan/tamu' },
      { label: 'Laporan Darurat',          to: '/boarding/laporan/darurat' },
      { label: 'Sinkronisasi Nilai Sikap', to: '/boarding/laporan/nilai-sikap' },
    ],
  },
  {
    label: 'Administrasi', icon: Settings,
    children: [
      { label: 'Migrasi Tahun Ajaran', to: '/boarding/admin/migrasi' },
      { label: 'Konfigurasi',          to: '/boarding/admin/konfigurasi' },
      { label: 'Audit Log',            to: '/boarding/admin/audit-log' },
    ],
  },
]

// GroupItem sekarang controlled — menerima open & onToggle dari parent
function GroupItem({ item, open, onToggle }: { item: SidebarGroup; open: boolean; onToggle: () => void }) {
  const location = useLocation()
  const isAnyActive = item.children.some(c => location.pathname.startsWith(c.to))

  return (
    <div>
      <button
        onClick={onToggle}
        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isAnyActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <item.icon className="w-4 h-4 shrink-0" />
          {item.label}
        </span>
        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>
      {open && (
        <div className="ml-6 mt-0.5 space-y-0.5">
          {item.children.map(child => (
            child.soon
              ? (
                <div key={child.to} className="flex items-center justify-between px-3 py-1.5 text-xs text-gray-400">
                  <span>{child.label}</span>
                  <span className="bg-amber-100 text-amber-600 text-[10px] px-1.5 py-0.5 rounded">Soon</span>
                </div>
              )
              : (
                <NavLink key={child.to} to={child.to}
                  className={({ isActive }) =>
                    `block px-3 py-1.5 rounded-md text-sm transition-colors ${
                      isActive ? 'bg-primary-50 text-primary-700 font-medium' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                    }`
                  }
                >
                  {child.label}
                </NavLink>
              )
          ))}
        </div>
      )}
    </div>
  )
}

export function BoardingSidebar() {
  const location = useLocation()
  const navigate  = useNavigate()

  const [isSlim, setIsSlim] = useState(() => localStorage.getItem('slim_sidebar_boarding') === 'true')
  function toggleSlim() {
    const next = !isSlim
    setIsSlim(next)
    localStorage.setItem('slim_sidebar_boarding', String(next))
  }

  // Accordion: hanya satu grup yang open sekaligus, init dari route aktif
  const [openGroup, setOpenGroup] = useState<string | null>(() => {
    for (const item of NAV) {
      if (isGroup(item) && item.children.some(c => location.pathname.startsWith(c.to))) {
        return item.label
      }
    }
    return null
  })

  // Sync saat navigasi (misal klik NavLink child, lalu back browser)
  useEffect(() => {
    let found: string | null = null
    for (const item of NAV) {
      if (isGroup(item) && item.children.some(c => location.pathname.startsWith(c.to))) {
        found = item.label
        break
      }
    }
    if (found) setOpenGroup(found)
  }, [location.pathname])

  function handleGroupToggle(label: string) {
    setOpenGroup(prev => prev === label ? null : label)
  }

  // Suppress unused import warnings
  void BedDouble

  return (
    <aside className={`${isSlim ? 'w-12' : 'w-56'} shrink-0 border-r border-gray-200 bg-white flex flex-col transition-all duration-200`}>
      {/* Toggle slim */}
      {isSlim ? (
        <div className="flex flex-col items-center gap-1 py-2 border-b border-gray-100">
          <button onClick={toggleSlim} title="Perlebar sidebar"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="p-3 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <div>
                <p className="text-sm font-semibold text-gray-800">Boarding</p>
                <p className="text-xs text-gray-500">Manajemen Asrama</p>
              </div>
            </div>
            <button onClick={toggleSlim} title="Perkecil sidebar"
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      <nav className={`flex-1 overflow-y-auto p-2 space-y-0.5 ${isSlim ? 'px-1' : ''}`}>
        {NAV.map(item => {
          if (isSlim) {
            if (isGroup(item)) {
              const firstChild = item.children.find(c => !c.soon)
              const isAnyActive = item.children.some(c => location.pathname.startsWith(c.to))
              return (
                <button key={item.label}
                  onClick={() => firstChild && navigate(firstChild.to)}
                  title={item.label}
                  className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors ${
                    isAnyActive ? 'bg-primary-50 text-primary-700' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                  }`}>
                  <item.icon className="w-5 h-5" />
                </button>
              )
            }
            return (
              <NavLink key={item.to} to={item.to} end={item.to === '/boarding'}
                title={item.label}
                className={({ isActive }) =>
                  `flex items-center justify-center p-2 rounded-lg transition-colors ${
                    isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
              </NavLink>
            )
          }

          return isGroup(item) ? (
            <GroupItem
              key={item.label}
              item={item}
              open={openGroup === item.label}
              onToggle={() => handleGroupToggle(item.label)}
            />
          ) : item.soon ? (
            <div key={item.label} className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-400">
              <span className="flex items-center gap-2.5">
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              <span className="bg-amber-100 text-amber-600 text-[10px] px-1.5 py-0.5 rounded">Soon</span>
            </div>
          ) : (
            <NavLink key={item.to} to={item.to} end={item.to === '/boarding'}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}
