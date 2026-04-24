import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  LayoutDashboard, Package2, Wrench, CalendarDays,
  TrendingDown, BarChart2, ChevronDown, ChevronLeft, ChevronRight,
  List, Calendar,
} from 'lucide-react'

interface SidebarSection {
  label: string
  section: string
  icon: React.ElementType
  sub?: { label: string; sub: string; icon: React.ElementType }[]
  soon?: boolean
}

const SECTIONS: SidebarSection[] = [
  { label: 'Dashboard Aset', section: 'dashboard', icon: LayoutDashboard },
  {
    label: 'Work Order', section: 'workorder', icon: Wrench,
    sub: [
      { label: 'Daftar WO',        sub: 'daftar',   icon: List },
      { label: 'WO dari Boarding', sub: 'boarding', icon: Wrench },
    ],
  },
  {
    label: 'Booking Fasilitas', section: 'booking', icon: CalendarDays,
    sub: [
      { label: 'Kalender Booking', sub: 'kalender', icon: Calendar },
      { label: 'Daftar Booking',   sub: 'daftar',   icon: List },
    ],
  },
  {
    label: 'Master Aset', section: 'master', icon: Package2,
    sub: [
      { label: 'Daftar Aset',   sub: 'daftar',   icon: List },
      { label: 'Kategori Aset', sub: 'kategori', icon: Package2 },
    ],
  },
  { label: 'Penyusutan', section: 'penyusutan', icon: TrendingDown },
  {
    label: 'Laporan', section: 'laporan', icon: BarChart2,
    sub: [
      { label: 'Laporan Aset',         sub: 'aset',         icon: List },
      { label: 'Laporan Pemeliharaan', sub: 'pemeliharaan', icon: Wrench },
    ],
  },
]

export function AsetSidebar() {
  const [searchParams, setSearchParams] = useSearchParams()
  const section = searchParams.get('section') ?? 'dashboard'
  const sub = searchParams.get('sub') ?? ''

  const [isSlim, setIsSlim] = useState(() => localStorage.getItem('slim_sidebar_aset') === 'true')
  function toggleSlim() {
    const next = !isSlim
    setIsSlim(next)
    localStorage.setItem('slim_sidebar_aset', String(next))
  }

  function nav(s: string, sb?: string) {
    const p = new URLSearchParams()
    p.set('section', s)
    if (sb) p.set('sub', sb)
    setSearchParams(p)
  }

  return (
    <aside className={`${isSlim ? 'w-12' : 'w-56'} shrink-0 bg-white border-r border-gray-200 flex flex-col transition-all duration-200`}>
      <div className={`flex ${isSlim ? 'justify-center' : 'justify-end'} p-1.5 border-b border-gray-100 shrink-0`}>
        <button onClick={toggleSlim} title={isSlim ? 'Perlebar sidebar' : 'Perkecil sidebar'}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
          {isSlim ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
      <nav className={`flex-1 overflow-y-auto py-2 space-y-0.5 ${isSlim ? 'px-1' : 'px-2'}`}>
        {SECTIONS.map(item => {
          const isActive = section === item.section
          const Icon = item.icon

          if (isSlim) {
            return (
              <button key={item.section}
                onClick={() => nav(item.section, item.sub?.[0]?.sub)}
                title={item.label}
                className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors ${
                  isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                }`}>
                <Icon size={20} />
              </button>
            )
          }

          if (!item.sub) {
            return (
              <button key={item.section}
                onClick={() => nav(item.section)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}>
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            )
          }

          return (
            <div key={item.section}>
              <button
                onClick={() => nav(item.section, item.sub![0].sub)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}>
                <Icon size={16} />
                <span className="flex-1 text-left">{item.label}</span>
                {isActive
                  ? <ChevronDown size={14} />
                  : <ChevronRight size={14} className="opacity-40" />
                }
              </button>
              {isActive && (
                <div className="ml-4 mt-0.5 space-y-0.5">
                  {item.sub.map(s => {
                    const SubIcon = s.icon
                    const subActive = isActive && sub === s.sub
                    return (
                      <button key={s.sub}
                        onClick={() => nav(item.section, s.sub)}
                        className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                          subActive ? 'bg-primary-100 text-primary-700 font-medium' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                        }`}>
                        <SubIcon size={14} />
                        {s.label}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
