import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingCart, Package, Users, BarChart2,
  ChevronDown, ChevronLeft, ChevronRight, Clock, Tag, Store, UserCheck, Utensils,
} from 'lucide-react'

type SubItem = { label: string; sub: string; soon?: boolean }
type Section = {
  key: string
  label: string
  icon: React.ElementType
  soon?: boolean
  subs?: SubItem[]
}

const SECTIONS: Section[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  {
    key: 'outlet', label: 'Outlet', icon: Store,
    subs: [
      { label: 'Daftar Outlet',    sub: 'daftar' },
      { label: 'Shift Management', sub: 'shift' },
    ],
  },
  {
    key: 'pos', label: 'POS', icon: ShoppingCart,
    subs: [
      { label: 'Kasir',             sub: 'kasir' },
      { label: 'Riwayat Transaksi', sub: 'riwayat' },
    ],
  },
  {
    key: 'inventori', label: 'Inventori', icon: Package,
    subs: [
      { label: 'Bahan Baku',       sub: 'bahan-baku' },
      { label: 'Produk',           sub: 'produk' },
      { label: 'Stok & Mutasi',    sub: 'stok' },
      { label: 'Bundling / Paket', sub: 'bundling' },
      { label: 'Barcode',          sub: 'barcode' },
      { label: 'Waste Log',        sub: 'waste' },
    ],
  },
  {
    key: 'produksi', label: 'Produksi', icon: Utensils,
    subs: [
      { label: 'Resep Produksi',    sub: 'resep' },
      { label: 'Template Produksi', sub: 'template-produksi' },
      { label: 'Bakery',            sub: 'bakery' },
      { label: 'FC Produksi',       sub: 'fc' },
      { label: 'Waste Produksi',    sub: 'waste-produksi' },
    ],
  },
  {
    key: 'konsinyasi', label: 'Konsinyasi', icon: Users,
    subs: [
      { label: 'Mitra',            sub: 'mitra' },
      { label: 'Penerimaan Stok',  sub: 'penerimaan-konsinyasi' },
      { label: 'Komisi Harian',    sub: 'komisi-harian' },
      { label: 'Hutang Komisi',    sub: 'komisi' },
    ],
  },
  { key: 'pelanggan', label: 'Pelanggan',    icon: UserCheck },
  { key: 'promo',     label: 'Promo & Diskon', icon: Tag },
  {
    key: 'laporan', label: 'Laporan', icon: BarChart2,
    subs: [
      { label: 'Penjualan',       sub: 'penjualan' },
      { label: 'Produk Terlaris', sub: 'terlaris' },
      { label: 'Margin',          sub: 'margin' },
      { label: 'Waste',           sub: 'waste-laporan' },
      { label: 'Konsinyasi',      sub: 'konsinyasi-laporan' },
    ],
  },
]

export function CommerceSidebar() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeSection = searchParams.get('section') ?? 'dashboard'
  const activeSub     = searchParams.get('sub') ?? ''

  // Accordion: hanya satu section yang open sekaligus
  const [openSection, setOpenSection] = useState<string | null>(activeSection)

  // Sync saat URL berubah
  useEffect(() => {
    const s = SECTIONS.find(sec => sec.key === activeSection)
    if (s?.subs) setOpenSection(activeSection)
  }, [activeSection])

  function navigate(section: string, sub?: string) {
    const params: Record<string, string> = { section }
    if (sub) params.sub = sub
    setSearchParams(params)
  }

  function toggleSection(key: string) {
    setOpenSection(prev => prev === key ? null : key)
  }

  const [isSlim, setIsSlim] = useState(() => localStorage.getItem('slim_sidebar_commerce') === 'true')
  function toggleSlim() {
    const next = !isSlim
    setIsSlim(next)
    localStorage.setItem('slim_sidebar_commerce', String(next))
  }

  return (
    <nav className={`${isSlim ? 'w-12' : 'w-52'} shrink-0 bg-white border-r border-gray-100 overflow-y-auto flex flex-col transition-all duration-200`}>
      <div className={`flex ${isSlim ? 'justify-center' : 'justify-end'} p-1.5 border-b border-gray-100 shrink-0`}>
        <button onClick={toggleSlim} title={isSlim ? 'Perlebar sidebar' : 'Perkecil sidebar'}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
          {isSlim ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
      <div className={`flex-1 overflow-y-auto py-3 space-y-0.5 ${isSlim ? 'px-1' : 'px-2'}`}>
        {SECTIONS.map(section => {
          const Icon = section.icon
          const isSectionActive = activeSection === section.key
          const isOpen = openSection === section.key

          if (isSlim) {
            return (
              <button key={section.key}
                onClick={() => !section.soon && navigate(section.key, section.subs?.[0]?.sub)}
                title={section.label}
                className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors ${
                  isSectionActive && !section.soon ? 'bg-primary-50 text-primary-700' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                }`}>
                <Icon className="w-5 h-5" />
              </button>
            )
          }

          if (!section.subs) {
            return (
              <button key={section.key}
                onClick={() => !section.soon && navigate(section.key)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isSectionActive && !section.soon
                    ? 'bg-primary-50 text-primary-700'
                    : section.soon
                      ? 'text-gray-400 cursor-default'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}>
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0" />
                  {section.label}
                </span>
                {section.soon && <Clock className="w-3 h-3 shrink-0" />}
              </button>
            )
          }

          return (
            <div key={section.key}>
              <button onClick={() => toggleSection(section.key)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isSectionActive ? 'text-primary-700' : 'text-gray-500 hover:bg-gray-50'
                }`}>
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0" />
                  {section.label}
                  {section.soon && <Clock className="w-3 h-3 ml-1 text-gray-400" />}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="ml-4 mt-0.5 border-l border-gray-200 pl-3 space-y-0.5">
                  {section.subs.map(sub => {
                    const isActive = isSectionActive && activeSub === sub.sub
                    return (
                      <button key={sub.sub}
                        onClick={() => !sub.soon && navigate(section.key, sub.sub)}
                        className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors ${
                          isActive
                            ? 'text-primary-700 font-semibold bg-primary-50'
                            : sub.soon
                              ? 'text-gray-400 cursor-default'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                        }`}>
                        <span>{sub.label}</span>
                        {sub.soon && <Clock className="w-3 h-3 shrink-0" />}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </nav>
  )
}

