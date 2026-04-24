import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileCheck, Trophy, UserCheck,
  BookOpen, Landmark, ShoppingCart, Package,
  PackageOpen, LogOut, ChevronDown, ClipboardList, Menu, X,
  GraduationCap, CreditCard, List, BarChart2, RefreshCcw,
  ListOrdered, History, Headphones, CheckSquare, XCircle, Download,
  Settings, Building2, Briefcase, CalendarCheck, Package2,
  ChevronLeft, ChevronRight, ChefHat, Globe,
  Database, GitBranch, Waves, School, SlidersHorizontal,
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { useAuthPanel } from '../store/authStore'

const PENILAIAN_ROLES = ['PENGUJI', 'PANITIA_PPSB', 'KOORDINATOR_PPSB', 'SUPER_ADMIN']

const NAV = [
  { label: 'Dashboard',      icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Exec Dashboard', icon: BarChart2,        to: '/exec-dashboard' },
  { label: 'PENERIMAAN SANTRI', divider: true },
  {
    label: 'PPSB', icon: FileCheck,
    children: [
      { label: 'Data Pendaftar',     to: '/ppsb/pendaftar',      icon: Users },
      { label: 'Verifikasi Dokumen', to: '/ppsb/verifikasi',     icon: FileCheck },
      { label: 'Seleksi & Nilai',    to: '/ppsb/seleksi',        icon: Trophy },
      { label: 'Monitor Penilaian',  to: '/ppsb/penilaian',      icon: ClipboardList, roles: PENILAIAN_ROLES },
      { label: 'Onboarding',         to: '/ppsb/onboarding',     icon: UserCheck },
      { label: 'Waiting List',       to: '/ppsb/waiting-list',   icon: ListOrdered },
      { label: 'Audit Trail',        to: '/ppsb/audit-trail',    icon: History },
      { label: 'Helpdesk',           to: '/ppsb/helpdesk',       icon: Headphones },
      { label: 'Penugasan',          to: '/ppsb/tasks',          icon: CheckSquare },
      { label: 'Pembatalan',         to: '/ppsb/pembatalan',     icon: XCircle },
      { label: 'Ekspor Dapodik',     to: '/ppsb/ekspor-dapodik', icon: Download },
    ],
  },
  {
    label: 'Master Data', icon: BookOpen,
    children: [
      { label: 'Buku Induk Santri', to: '/master/santri',       icon: BookOpen },
      { label: 'Audit Trail',       to: '/master/audit-trail',  icon: ClipboardList },
    ],
  },
  {
    label: 'Data Pendukung', icon: Database,
    children: [
      { label: 'Lembaga',    to: '/data-pendukung/lembaga',   icon: School },
      { label: 'Gelombang',  to: '/data-pendukung/gelombang', icon: Waves },
      { label: 'Jalur Masuk',to: '/data-pendukung/jalur',     icon: GitBranch },
      { label: 'Kelas',      to: '/data-pendukung/kelas',     icon: LayoutDashboard },
    ],
  },
  { label: 'OPERASIONAL', divider: true },
  { label: 'Keuangan',  icon: Landmark,     to: '/finance' },
  { label: 'Akademik',  icon: GraduationCap,to: '/akademik' },
  { label: 'Boarding',  icon: Building2,    to: '/boarding' },
  {
    label: 'HR/SDM', icon: Briefcase,
    children: [
      { label: 'Dashboard HR',  to: '/hr/dashboard', icon: LayoutDashboard },
      { label: 'Data Karyawan', to: '/hr/karyawan',  icon: Users },
      { label: 'Absensi',       to: '/hr/absensi',   icon: CalendarCheck },
      { label: 'Cuti & Izin',   to: '/hr/cuti',      icon: ClipboardList },
      { label: 'Payroll',       to: '/hr/payroll',   icon: CreditCard },
      { label: 'Resign',        to: '/hr/resign',    icon: LogOut },
      { label: 'Laporan HR',    to: '/hr/laporan',   icon: BarChart2 },
    ],
  },
  { label: 'PEMBAYARAN', divider: true },
  {
    label: 'Payment Gateway', icon: CreditCard,
    children: [
      { label: 'Dashboard',    to: '/payment-gateway/dashboard',      icon: LayoutDashboard },
      { label: 'Metode Bayar', to: '/payment-gateway/metode',         icon: List },
      { label: 'Transaksi',    to: '/payment-gateway/transaksi',      icon: PackageOpen },
      { label: 'Rekonsiliasi', to: '/payment-gateway/reconciliation', icon: RefreshCcw },
      { label: 'Laporan',      to: '/payment-gateway/laporan',        icon: BarChart2 },
    ],
  },
  { label: 'UNIT USAHA', divider: true },
  { label: 'Commerce',   icon: ShoppingCart, to: '/commerce' },
  { label: 'Procurement',icon: Package,      to: '/procurement' },
  { label: 'KDS',        icon: ChefHat,      to: '/kds' },
  { label: 'SISTEM', divider: true },
  { label: 'Aset', icon: Package2, to: '/aset' },
  { label: 'CMS',  icon: Globe,    to: '/cms' },
  { label: 'Admin Config', icon: Settings, to: '/admin/config' },
]

function detectActiveGroup(pathname: string): string | null {
  for (const item of NAV) {
    if ('children' in item) {
      if ((item.children as { to: string }[]).some(c => pathname.startsWith(c.to))) {
        return item.label
      }
    }
  }
  return null
}

type NavItemData = { label: string; icon: React.ElementType; to?: string; children?: any[]; divider?: never }
function NavItem({ item, onClose, userRoles, open, onToggle, slim }: {
  item: NavItemData
  onClose: () => void
  userRoles: string[]
  open: boolean
  onToggle: () => void
  slim: boolean
}) {
  const navFn = useNavigate()
  const location = useLocation()

  if (!item.children) {
    return (
      <NavLink to={item.to!} onClick={onClose}
        title={slim ? item.label : undefined}
        className={({ isActive }) =>
          `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${slim ? 'justify-center' : ''} ${
            isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`
        }>
        <item.icon className="w-4 h-4 shrink-0" />
        {!slim && item.label}
      </NavLink>
    )
  }

  const visibleChildren = item.children.filter(
    (child: any) => !child.roles || child.roles.some((r: string) => userRoles.includes(r))
  )
  if (visibleChildren.length === 0) return null

  if (slim) {
    const isAnyActive = visibleChildren.some((c: { to: string }) => location.pathname.startsWith(c.to))
    return (
      <button title={item.label}
        onClick={() => { navFn(visibleChildren[0].to); onClose() }}
        className={`w-full flex justify-center items-center px-3 py-2 rounded-lg transition-colors ${
          isAnyActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'
        }`}>
        <item.icon className="w-4 h-4 shrink-0" />
      </button>
    )
  }

  return (
    <div>
      <button onClick={onToggle}
        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
          open ? 'text-primary-700 bg-primary-50/60' : 'text-gray-500 hover:bg-gray-50'
        }`}>
        <span className="flex items-center gap-2.5"><item.icon className="w-4 h-4" />{item.label}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="ml-4 mt-0.5 space-y-0.5 border-l border-gray-200 pl-3">
          {visibleChildren.map((child: any) => (
            <NavLink key={child.to} to={child.to} onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                  isActive ? 'text-primary-700 font-semibold bg-primary-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`
              }>
              {child.icon && <child.icon className="w-3.5 h-3.5 shrink-0" />}
              {child.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

export function PanelLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { session, logout } = useAuthPanel()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [slim, setSlim] = useState(() =>
    localStorage.getItem('pesantren_os_sidebar_slim') === 'true'
  )
  const [openGroup, setOpenGroup] = useState<string | null>(() =>
    detectActiveGroup(location.pathname)
  )

  useEffect(() => {
    setOpenGroup(detectActiveGroup(location.pathname))
  }, [location.pathname])

  // Auto-slim saat masuk /cms, restore ke state sebelumnya saat keluar
  const slimBeforeCMS = useRef<boolean | null>(null)
  useEffect(() => {
    const inCMS = location.pathname.startsWith('/cms')
    if (inCMS && slimBeforeCMS.current === null) {
      slimBeforeCMS.current = slim
      setSlim(true)
      localStorage.setItem('pesantren_os_sidebar_slim', 'true')
    } else if (!inCMS && slimBeforeCMS.current !== null) {
      const prev = slimBeforeCMS.current
      slimBeforeCMS.current = null
      setSlim(prev)
      localStorage.setItem('pesantren_os_sidebar_slim', String(prev))
    }
  }, [location.pathname])

  function handleLogout() { logout(); navigate('/login') }

  function toggleSlim() {
    const next = !slim
    setSlim(next)
    localStorage.setItem('pesantren_os_sidebar_slim', String(next))
  }

  function handleGroupToggle(label: string) {
    setOpenGroup(prev => prev === label ? null : label)
  }

  const renderSidebar = (isMobile: boolean) => {
    const isSlim = slim && !isMobile
    return (
      <div className="flex flex-col h-full">
        {/* Header: logo + toggle button di atas */}
        <div className={`border-b border-gray-100 ${isSlim ? 'px-2 py-3 flex flex-col items-center gap-2' : 'px-3 py-3'}`}>
          {isSlim ? (
            <>
              {!isMobile && (
                <button onClick={toggleSlim} title="Expand sidebar"
                  className="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">M</span>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shrink-0">
                  <span className="text-white font-bold text-sm">M</span>
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm leading-tight">Pesantren OS</p>
                  <p className="text-[10px] text-gray-400">Panel Internal</p>
                </div>
              </div>
              {!isMobile && (
                <button onClick={toggleSlim} title="Minimize sidebar"
                  className="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors shrink-0">
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
          {NAV.map((item: any) => {
            if (item.divider) {
              if (isSlim) return <div key={item.label} className="my-1 border-t border-gray-100" />
              return (
                <div key={item.label} className="px-3 pt-4 pb-1">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{item.label}</span>
                </div>
              )
            }
            return (
              <NavItem key={item.label} item={item}
                onClose={() => setMobileOpen(false)}
                userRoles={session?.user.role ?? []}
                open={openGroup === item.label}
                onToggle={() => handleGroupToggle(item.label)}
                slim={isSlim}
              />
            )
          })}
        </nav>

        {/* Footer: user info + logout */}
        <div className={`border-t border-gray-100 ${isSlim ? 'px-2 py-3' : 'px-3 py-3'}`}>
          {isSlim ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-700 font-bold text-xs">{session?.user.nama.charAt(0)}</span>
              </div>
              <button onClick={handleLogout} title="Logout" className="text-gray-400 hover:text-gray-600">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 px-2 py-2">
              <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center shrink-0">
                <span className="text-primary-700 font-bold text-xs">{session?.user.nama.charAt(0)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-900 truncate">{session?.user.nama}</p>
                <p className="text-[10px] text-gray-400 truncate">{session?.user.role[0]?.replace(/_/g, ' ')}</p>
              </div>
              <button onClick={handleLogout} title="Logout" className="text-gray-400 hover:text-gray-600">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className={`hidden md:flex flex-col bg-white border-r border-gray-100 shrink-0 transition-[width] duration-200 overflow-hidden ${slim ? 'w-14' : 'w-56'}`}>
        {renderSidebar(false)}
      </aside>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-56 bg-white shadow-xl flex flex-col">
            <button className="absolute top-3 right-3 text-gray-400" onClick={() => setMobileOpen(false)}>
              <X className="w-5 h-5" />
            </button>
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="md:hidden bg-white border-b border-gray-100 px-4 h-12 flex items-center gap-3">
          <button onClick={() => setMobileOpen(true)}><Menu className="w-5 h-5 text-gray-600" /></button>
          <span className="font-semibold text-sm text-gray-900">Pesantren OS</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
