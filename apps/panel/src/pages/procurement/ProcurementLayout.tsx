import { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileText, ShoppingBag,
  PackageOpen, RotateCcw, CreditCard, Banknote, BarChart2,
  ChevronLeft, ChevronRight,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/procurement/dashboard', label: 'Dashboard',         icon: LayoutDashboard },
  { to: '/procurement/supplier',  label: 'Supplier',          icon: Users },
  { to: '/procurement/pr',        label: 'Purchase Request',  icon: FileText },
  { to: '/procurement/po',        label: 'Purchase Order',    icon: ShoppingBag },
  { to: '/procurement/penerimaan',label: 'Penerimaan Barang', icon: PackageOpen },
  { to: '/procurement/retur',     label: 'Retur Supplier',    icon: RotateCcw },
  { to: '/procurement/hutang',    label: 'Hutang Dagang',     icon: Banknote },
  { to: '/procurement/pembayaran',label: 'Bayar Supplier',    icon: CreditCard },
  { to: '/procurement/laporan',   label: 'Laporan',           icon: BarChart2 },
]

export function ProcurementLayout() {
  const [isSlim, setIsSlim] = useState(
    () => localStorage.getItem('slim_sidebar_procurement') === 'true'
  )

  function toggleSlim() {
    const next = !isSlim
    setIsSlim(next)
    localStorage.setItem('slim_sidebar_procurement', String(next))
  }

  return (
    <div className="flex h-full -m-4 md:-m-6">
      <aside className={`${isSlim ? 'w-12' : 'w-52'} shrink-0 bg-white border-r border-gray-100 flex flex-col transition-all duration-200`}>
        {/* Toggle button */}
        <div className={`flex ${isSlim ? 'justify-center' : 'justify-end'} p-1.5 border-b border-gray-100 shrink-0`}>
          <button
            onClick={toggleSlim}
            title={isSlim ? 'Perlebar sidebar' : 'Perkecil sidebar'}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            {isSlim ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav items */}
        <nav className={`flex-1 overflow-y-auto py-2 space-y-0.5 ${isSlim ? 'px-1' : 'px-2'}`}>
          {!isSlim && (
            <p className="text-[10px] font-semibold text-gray-400 uppercase px-3 py-1 mb-1">
              Procurement
            </p>
          )}
          {NAV_ITEMS.map(item => {
            const Icon = item.icon
            if (isSlim) {
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/procurement/dashboard'}
                  title={item.label}
                  className={({ isActive }) =>
                    `flex items-center justify-center p-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                    }`
                  }
                >
                  <Icon size={20} />
                </NavLink>
              )
            }
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/procurement/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>
      </aside>

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <Outlet />
      </div>
    </div>
  )
}
