import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  LayoutDashboard, Receipt, TrendingDown, Wallet, BookOpen,
  FileText, Heart, Landmark, ChevronDown, ChevronLeft, ChevronRight, Clock, GraduationCap,
  CreditCard, AlertTriangle, CalendarClock, ClipboardList, HandCoins, Wallet2, Handshake,
} from 'lucide-react'

type SubItem = { label: string; sub: string; soon?: boolean }
type SectionItem = {
  key: string
  label: string
  icon: React.ElementType
  subs?: SubItem[]
}
type SectionDivider = { key: string; label: string; divider: true }
type Section = SectionItem | SectionDivider

const SECTIONS: Section[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },

  { key: 'div-transaksi', label: 'TRANSAKSI HARIAN', divider: true },
  {
    key: 'tagihan', label: 'Tagihan', icon: Receipt,
    subs: [
      { label: 'Daftar Tagihan',        sub: 'daftar' },
      { label: 'Jenis Tagihan',         sub: 'jenis' },
      { label: 'Beasiswa & Keringanan', sub: 'beasiswa' },
      { label: 'Aging Piutang',         sub: 'aging' },
    ],
  },
  {
    key: 'pengeluaran', label: 'Pengeluaran', icon: TrendingDown,
    subs: [
      { label: 'Daftar Pengeluaran', sub: 'daftar' },
    ],
  },
  {
    key: 'wallet', label: 'Wallet', icon: Wallet,
    subs: [
      { label: 'Daftar Wallet',       sub: 'daftar' },
      { label: 'Limit Transaksi',     sub: 'limit' },
      { label: 'Rekonsiliasi Harian', sub: 'rekon' },
    ],
  },
  { key: 'kas-kecil', label: 'Kas Kecil', icon: Wallet2 },

  { key: 'div-piutang', label: 'PIUTANG & KEWAJIBAN', divider: true },
  { key: 'piutang',       label: 'Piutang Non-Santri',        icon: CreditCard },
  { key: 'hutang-komisi', label: 'Hutang Komisi Konsinyasi',  icon: Handshake },
  { key: 'denda',         label: 'Denda & Notifikasi',        icon: AlertTriangle },

  { key: 'div-donasi', label: 'PROGRAM & DONASI', divider: true },
  {
    key: 'beasiswa', label: 'Beasiswa', icon: GraduationCap,
    subs: [
      { label: 'Program Beasiswa', sub: 'program' },
      { label: 'Pengajuan',        sub: 'pengajuan' },
      { label: 'Penerima',         sub: 'penerima' },
    ],
  },
  {
    key: 'wakaf', label: 'Donasi & Wakaf', icon: Heart,
    subs: [
      { label: 'Program Wakaf',     sub: 'program' },
      { label: 'Pencatatan Donasi', sub: 'donasi' },
      { label: 'Penyaluran Donasi', sub: 'penyaluran', soon: true },
    ],
  },
  {
    key: 'donasi', label: 'Donasi Terstruktur', icon: HandCoins,
    subs: [
      { label: 'Program',   sub: 'program' },
      { label: 'Donatur',   sub: 'donatur' },
      { label: 'Transaksi', sub: 'transaksi' },
    ],
  },

  { key: 'div-akuntansi', label: 'AKUNTANSI', divider: true },
  {
    key: 'akuntansi', label: 'Akuntansi', icon: BookOpen,
    subs: [
      { label: 'Chart of Accounts', sub: 'coa' },
      { label: 'Periode Akuntansi', sub: 'periode' },
      { label: 'Jurnal Otomatis',   sub: 'jurnal-otomatis' },
      { label: 'Jurnal Manual',     sub: 'jurnal-manual' },
      { label: 'Buku Besar',        sub: 'buku-besar' },
      { label: 'Closing Period',    sub: 'closing' },
      { label: 'Audit Trail',       sub: 'audit' },
    ],
  },

  { key: 'div-laporan', label: 'ANGGARAN & LAPORAN', divider: true },
  { key: 'anggaran-ops', label: 'Anggaran Operasional', icon: ClipboardList },
  {
    key: 'laporan', label: 'Laporan', icon: FileText,
    subs: [
      { label: 'Laba Rugi',             sub: 'laba-rugi' },
      { label: 'Neraca',                sub: 'neraca' },
      { label: 'Arus Kas',              sub: 'arus-kas' },
      { label: 'Per Sumber Pendapatan', sub: 'per-sumber' },
      { label: 'Budget vs Actual',      sub: 'budget-actual' },
      { label: 'Variance Analysis',     sub: 'variance' },
      { label: 'Cash Flow Forecast',    sub: 'cashflow' },
      { label: 'Anggaran Tahunan',      sub: 'anggaran-tahunan' },
      { label: 'Anggaran & Realisasi',  sub: 'anggaran' },
      { label: 'Syariah',               sub: 'syariah' },
    ],
  },
  {
    key: 'rekon-bank', label: 'Rekonsiliasi Bank', icon: Landmark,
    subs: [
      { label: 'Upload Mutasi CSV',     sub: 'upload' },
      { label: 'Matching Otomatis',     sub: 'matching' },
      { label: 'Selisih & Penyesuaian', sub: 'selisih' },
      { label: 'Exception Handling',    sub: 'exception' },
    ],
  },
  { key: 'jadwal-laporan', label: 'Jadwal Laporan', icon: CalendarClock },

  { key: 'div-pengaturan', label: 'PENGATURAN', divider: true },
  {
    key: 'pengaturan', label: 'Pengaturan', icon: Receipt,
    subs: [
      { label: 'Kategori & Anggaran', sub: 'kategori' },
    ],
  },
]

export function FinanceSidebar() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeSection = searchParams.get('section') ?? 'dashboard'
  const activeSub     = searchParams.get('sub') ?? ''

  const [openSection, setOpenSection] = useState<string | null>(activeSection)
  const [isSlim, setIsSlim] = useState(() => localStorage.getItem('slim_sidebar_finance') === 'true')

  function toggleSlim() {
    const next = !isSlim
    setIsSlim(next)
    localStorage.setItem('slim_sidebar_finance', String(next))
  }

  useEffect(() => {
    const s = SECTIONS.find(sec => sec.key === activeSection)
    if (s && !('divider' in s) && s.subs) setOpenSection(activeSection)
  }, [activeSection])

  function navigate(section: string, sub?: string) {
    const params: Record<string, string> = { section }
    if (sub) params.sub = sub
    setSearchParams(params)
  }

  function toggleSection(key: string) {
    setOpenSection(prev => prev === key ? null : key)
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
          if ('divider' in section) {
            if (isSlim) return <div key={section.key} className="my-1 mx-1 border-t border-gray-100" />
            return (
              <div key={section.key} className="px-3 pt-4 pb-1">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{section.label}</span>
              </div>
            )
          }

          const Icon = section.icon
          const isSectionActive = activeSection === section.key
          const isOpen = openSection === section.key

          if (isSlim) {
            return (
              <button key={section.key}
                onClick={() => navigate(section.key, section.subs?.[0]?.sub)}
                title={section.label}
                className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors ${
                  isSectionActive ? 'bg-primary-50 text-primary-700' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                }`}>
                <Icon className="w-5 h-5" />
              </button>
            )
          }

          if (!section.subs) {
            return (
              <button key={section.key}
                onClick={() => navigate(section.key)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isSectionActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}>
                <Icon className="w-4 h-4 shrink-0" />
                {section.label}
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
