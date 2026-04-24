import { useState, useEffect, useMemo } from 'react'
import { Search, Users, ChevronLeft, ChevronDown, Loader2, Calendar, Trophy, ArrowRight, Filter } from 'lucide-react'
import { listGelombang, listPendaftaran } from '../../lib/ppsbApi'
import type { GelombangItem, PendaftaranListItem } from '../../lib/ppsbApi'
import { SeleksiDetailView } from './SeleksiDetailView'


const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-500',
  TUTUP: 'bg-red-50 text-red-600',
}
const STATUS_LABEL: Record<string, string> = { DRAFT: 'Draft', TUTUP: 'Tutup' }

type View = 'grid' | 'detail'

function daysUntil(dateStr: string | null): number | null {
  if (!dateStr) return null
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000)
}

function formatTanggal(dateStr: string | null): string {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function PpsbSeleksiPage() {
  const [view, setView] = useState<View>('grid')
  const [selectedGelombang, setSelectedGelombang] = useState<GelombangItem | null>(null)
  const [search, setSearch] = useState('')
  const [selectedTahun, setSelectedTahun] = useState<number | null>(null)
  const [visibleCount, setVisibleCount] = useState(20)
  const [gelombangList, setGelombangList] = useState<GelombangItem[]>([])
  const [pendaftaranAll, setPendaftaranAll] = useState<PendaftaranListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    Promise.all([listGelombang(), listPendaftaran()])
      .then(([gelRes, pendRes]) => {
        setGelombangList(gelRes.data)
        setPendaftaranAll(pendRes.data)
        // Default to current year if available, else latest year in data
        const currentYear = new Date().getFullYear()
        const years = gelRes.data.map(g => g.tahun).filter((y): y is number => y !== null)
        const uniqueYears = [...new Set(years)].sort((a, b) => b - a)
        setSelectedTahun(uniqueYears.includes(currentYear) ? currentYear : (uniqueYears[0] ?? null))
      })
      .catch(e => setError(e instanceof Error ? e.message : 'Gagal memuat'))
      .finally(() => setLoading(false))
  }, [])

  const statsByGelombang = useMemo(() =>
    gelombangList.map(g => {
      const members = pendaftaranAll.filter(p => p.gelombangId === g.id)
      const sudahDinilai = members.filter(p => p.nilaiTotal !== null && p.nilaiTotal !== '').length
      return { gelombang: g, totalPeserta: members.length, sudahDinilai }
    }), [gelombangList, pendaftaranAll])

  const tahunList = useMemo(() => {
    const years = gelombangList.map(g => g.tahun).filter((y): y is number => y !== null)
    return [...new Set(years)].sort((a, b) => b - a)
  }, [gelombangList])

  const filtered = useMemo(() =>
    statsByGelombang.filter(s => {
      const matchSearch = s.gelombang.nama.toLowerCase().includes(search.toLowerCase())
      const matchTahun = selectedTahun === null || s.gelombang.tahun === selectedTahun
      return matchSearch && matchTahun
    }), [statsByGelombang, search, selectedTahun])

  const visible = filtered.slice(0, visibleCount)
  const hasMore = filtered.length > visibleCount

  function handleSearch(val: string) {
    setSearch(val)
    setVisibleCount(20)
  }

  function handleTahun(val: number | null) {
    setSelectedTahun(val)
    setVisibleCount(20)
  }

  function openDetail(g: GelombangItem) {
    setSelectedGelombang(g)
    setView('detail')
  }

  if (view === 'detail' && selectedGelombang) {
    return (
      <SeleksiDetailView
        gelombangId={selectedGelombang.id}
        gelombangNama={selectedGelombang.nama}
        gelombang={selectedGelombang}
        onBack={() => setView('grid')}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-primary-600" />
            Seleksi & Nilai
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {view === 'grid' ? 'Pilih gelombang untuk input nilai dan lihat ranking' : 
             `Input nilai untuk ${selectedGelombang?.nama}`}
          </p>
        </div>

        {view === 'detail' && (
          <button 
            onClick={() => setView('grid')}
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-primary-600 transition-colors bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" /> Kembali
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">{error}</div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          <p className="text-gray-400 text-sm font-medium animate-pulse">Memuat gelombang...</p>
        </div>
      ) : view === 'grid' ? (
        /* GRID VIEW */
        <>
          <div className="flex flex-col sm:flex-row gap-3 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={e => handleSearch(e.target.value)}
                placeholder="Cari gelombang..."
                className="w-full pl-11 pr-4 py-3 text-sm border-none focus:ring-0 rounded-xl bg-transparent"
              />
            </div>
            {tahunList.length > 0 && (
              <div className="flex items-center gap-2 px-2 border-l border-gray-100">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedTahun ?? ''}
                  onChange={e => handleTahun(e.target.value === '' ? null : Number(e.target.value))}
                  className="text-sm border-none focus:ring-0 bg-transparent font-semibold text-gray-700"
                >
                  <option value="">Semua Tahun</option>
                  {tahunList.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.length === 0 ? (
              <div className="col-span-full py-20 text-center text-gray-400">Tidak ada gelombang ditemukan.</div>
            ) : (
              visible.map(({ gelombang: g, totalPeserta, sudahDinilai }) => {
                const pct = totalPeserta > 0 ? Math.round((sudahDinilai / totalPeserta) * 100) : 0
                return (
                  <button
                    key={g.id}
                    onClick={() => openDetail(g)}
                    className="group relative bg-white p-6 rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-primary-300 transition-all text-left overflow-hidden"
                  >
                    {/* Decorative background */}
                    <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-primary-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500" />
                    
                    <div className="relative">
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-primary-100 text-primary-700 rounded-2xl group-hover:bg-primary-600 group-hover:text-white transition-colors">
                          <Trophy className="w-6 h-6" />
                        </div>
                        <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-lg ${
                          g.status === 'BUKA' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {g.status}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-700 transition-colors">{g.nama}</h3>
                      <p className="text-xs text-gray-400 mb-6 flex items-center gap-1.5">
                        {formatTanggal(g.tanggalBuka)} <ArrowRight className="w-3 h-3" /> {formatTanggal(g.tanggalTutup)}
                      </p>

                      <div className="flex items-end justify-between">
                        <div>
                          <div className="text-2xl font-black text-gray-900">{sudahDinilai}</div>
                          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Sudah Dinilai</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-gray-600">{totalPeserta}</div>
                          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Peserta</div>
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div className="mt-4 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ${pct === 100 ? 'bg-green-500' : 'bg-primary-500'}`} 
                          style={{ width: `${pct}%` }} 
                        />
                      </div>
                    </div>
                  </button>
                )
              })
            )}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                onClick={() => setVisibleCount(c => c + 20)}
                className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-200 rounded-xl px-4 py-2 hover:bg-gray-50"
              >
                <ChevronDown className="w-4 h-4" />
                Tampilkan Lebih ({filtered.length - visibleCount} lagi)
              </button>
            </div>
          )}
        </>
      ) : (
        /* DETAIL VIEW */
        selectedGelombang && (
          <SeleksiDetailView
            gelombangId={selectedGelombang.id}
            gelombangNama={selectedGelombang.nama}
            gelombang={selectedGelombang}
            onBack={() => setView('grid')}
          />
        )
      )}
    </div>
  )
}
