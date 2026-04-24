import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard, FileText, Megaphone, CheckCircle,
  FolderOpen, Tag, Image, Navigation, Settings, ChevronDown,
  Images, Globe, Activity, Star, BarChart2, MessageSquare, Home,
} from 'lucide-react'
import { db } from '@shared/index'

const waitingArtikelCount = () => db.artikel.filter(a => a.status === 'waiting_approval').length
const waitingPengumumanCount = () => db.pengumumanCMS.filter(p => p.status === 'waiting_approval').length

interface SidebarGroup {
  label: string
  icon: React.ElementType
  children: { label: string; to: string; icon: React.ElementType; badge?: () => number }[]
}

const GROUPS: SidebarGroup[] = [
  {
    label: 'Konten',
    icon: FileText,
    children: [
      { label: 'Artikel / Berita', to: '/cms/artikel', icon: FileText },
      { label: 'Pengumuman', to: '/cms/pengumuman', icon: Megaphone },
      { label: 'Approval Queue', to: '/cms/approval', icon: CheckCircle, badge: () => waitingArtikelCount() + waitingPengumumanCount() },
    ],
  },
  {
    label: 'Media',
    icon: Image,
    children: [
      { label: 'Media Library', to: '/cms/media', icon: Image },
      { label: 'Galeri Foto', to: '/cms/galeri', icon: Images },
      { label: 'Kategori', to: '/cms/kategori', icon: FolderOpen },
      { label: 'Tags', to: '/cms/tags', icon: Tag },
    ],
  },
  {
    label: 'Beranda',
    icon: Home,
    children: [
      { label: 'Banner', to: '/cms/banner', icon: Megaphone },
      { label: 'Keunggulan Pesantren', to: '/cms/keunggulan', icon: Star },
      { label: 'Statistik Pesantren', to: '/cms/statistik', icon: BarChart2 },
      { label: 'Testimoni', to: '/cms/testimoni', icon: MessageSquare },
    ],
  },
  {
    label: 'Struktur Situs',
    icon: Globe,
    children: [
      { label: 'Halaman Statis', to: '/cms/halaman', icon: Globe },
      { label: 'Navigasi & Menu', to: '/cms/navigasi', icon: Navigation },
      { label: 'Konfigurasi Footer', to: '/cms/footer', icon: Settings },
    ],
  },
  {
    label: 'Sistem',
    icon: Activity,
    children: [
      { label: 'Log Aktivitas', to: '/cms/log-aktivitas', icon: Activity },
    ],
  },
]

function GroupItem({ group }: { group: SidebarGroup }) {
  const location = useLocation()
  const isAnyActive = group.children.some(c => location.pathname.startsWith(c.to))
  const [open, setOpen] = useState(isAnyActive)

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
          open ? 'text-primary-700 bg-primary-50/60' : 'text-gray-500 hover:bg-gray-50'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <group.icon className="w-4 h-4" />
          {group.label}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="ml-4 mt-0.5 space-y-0.5 border-l border-gray-200 pl-3">
          {group.children.map(child => {
            const badge = child.badge ? child.badge() : 0
            return (
              <NavLink
                key={child.to}
                to={child.to}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                    isActive ? 'text-primary-700 font-semibold bg-primary-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`
                }
              >
                <span className="flex items-center gap-2">
                  <child.icon className="w-3.5 h-3.5 shrink-0" />
                  {child.label}
                </span>
                {badge > 0 && (
                  <span className="text-xs bg-amber-100 text-amber-700 font-bold rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
                    {badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function CMSSidebar() {
  return (
    <div className="w-52 shrink-0 border-r border-gray-100 bg-gray-50/50 flex flex-col h-full">
      <div className="px-3 py-3 border-b border-gray-100">
        <NavLink
          to="/cms"
          end
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`
          }
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          Dashboard CMS
        </NavLink>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {GROUPS.map(g => <GroupItem key={g.label} group={g} />)}
      </div>
    </div>
  )
}
