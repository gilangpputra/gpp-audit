import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  LayoutDashboard, Database,
  Clock, ChevronDown, ChevronLeft, ChevronRight, CalendarDays, ClipboardList,
  PenLine, NotebookText, GraduationCap, Moon, Trophy, BarChart3, TrendingUp,
} from 'lucide-react'

type SubItem = { label: string; sub: string; soon?: boolean }
type SectionItem = {
  key: string
  label: string
  icon: React.ElementType
  subs?: SubItem[]
  soon?: boolean
  direct?: boolean
}
type SectionDivider = { key: string; label: string; divider: true }
type Section = SectionItem | SectionDivider

const SECTIONS: Section[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },

  { key: 'div-operasional', label: 'OPERASIONAL HARIAN', divider: true },
  {
    key: 'absensi', label: 'Absensi', icon: ClipboardList,
    subs: [
      { label: 'Input Absensi',   sub: 'input' },
      { label: 'Rekap Absensi',   sub: 'rekap' },
      { label: 'Koreksi Absensi', sub: 'koreksi' },
    ],
  },
  {
    key: 'jurnal', label: 'Jurnal Kelas', icon: NotebookText,
    subs: [
      { label: 'Jurnal Pertemuan', sub: 'jurnal-pertemuan' },
      { label: 'Catatan Anekdot',  sub: 'catatan-anekdot' },
    ],
  },

  { key: 'div-penilaian', label: 'PENILAIAN', divider: true },
  {
    key: 'nilai', label: 'Nilai & Rapor', icon: PenLine,
    subs: [
      { label: 'Input Nilai',       sub: 'input-nilai' },
      { label: 'Rekap Nilai',       sub: 'rekap-nilai' },
      { label: 'Remedial & Remedi', sub: 'remedial' },
      { label: 'Generate Rapor',    sub: 'generate-rapor' },
    ],
  },
  {
    key: 'ujian', label: 'Ujian & Bank Soal', icon: GraduationCap,
    subs: [
      { label: 'Bank Soal',    sub: 'bank-soal' },
      { label: 'Daftar Ujian', sub: 'daftar-ujian' },
    ],
  },

  { key: 'div-pengembangan', label: 'PENGEMBANGAN SANTRI', divider: true },
  { key: 'tahfidz', label: 'Tahfidz', icon: Moon,  direct: true },
  { key: 'ekskul',  label: 'Ekskul',  icon: Trophy, direct: true },

  { key: 'div-jadwal', label: 'JADWAL', divider: true },
  {
    key: 'jadwal', label: 'Jadwal Pelajaran', icon: CalendarDays,
    subs: [
      { label: 'Jadwal Kelas', sub: 'pelajaran' },
    ],
  },

  { key: 'div-laporan', label: 'LAPORAN & TAMAT', divider: true },
  {
    key: 'laporan', label: 'Laporan', icon: BarChart3,
    subs: [
      { label: 'Progres Kurikulum', sub: 'laporan-progres' },
      { label: 'Analisis Nilai',    sub: 'analisis-nilai' },
      { label: 'Ekspor Dapodik',    sub: 'ekspor-dapodik' },
    ],
  },
  { key: 'kenaikan-kelas', label: 'Kenaikan Kelas', icon: TrendingUp, direct: true },

  { key: 'div-master', label: 'MASTER DATA', divider: true },
  {
    key: 'master', label: 'Master Data', icon: Database,
    subs: [
      { label: 'Tahun Ajaran',       sub: 'tahun-ajaran' },
      { label: 'Kalender Akademik',  sub: 'kalender' },
      { label: 'Kelas',              sub: 'kelas' },
      { label: 'Mata Pelajaran',     sub: 'mata-pelajaran' },
      { label: 'Pengajaran Manager', sub: 'pengajaran-manager' },
    ],
  },
]

export function AkademikSidebar() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeSection = searchParams.get('section') ?? 'dashboard'
  const activeSub     = searchParams.get('sub') ?? ''

  const [openSection, setOpenSection] = useState<string | null>(activeSection)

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

  const [isSlim, setIsSlim] = useState(() => localStorage.getItem('slim_sidebar_akademik') === 'true')
  function toggleSlim() {
    const next = !isSlim
    setIsSlim(next)
    localStorage.setItem('slim_sidebar_akademik', String(next))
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
                onClick={() => !section.soon && navigate(section.key, section.subs?.[0]?.sub)}
                title={section.label}
                className={`w-full flex items-center justify-center p-2 rounded-lg transition-colors ${
                  isSectionActive && !section.soon ? 'bg-primary-50 text-primary-700' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                }`}>
                <Icon className="w-5 h-5" />
              </button>
            )
          }

          if (section.soon) {
            return (
              <div key={section.key}
                className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-400 cursor-default">
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0" />
                  {section.label}
                </span>
                <span className="text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded font-medium">
                  Segera
                </span>
              </div>
            )
          }

          if (!section.subs || section.direct) {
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
