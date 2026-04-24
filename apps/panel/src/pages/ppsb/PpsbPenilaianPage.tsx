import { useState, useEffect, useMemo } from 'react'
import { Search, Trophy, Loader2, Calendar, ChevronDown, ArrowRight, Filter, ClipboardList } from 'lucide-react'
import { listGelombang, listPendaftaran } from '../../lib/ppsbApi'
import type { GelombangItem, PendaftaranListItem } from '../../lib/ppsbApi'
import { MonitorDetailView } from './MonitorDetailView'

type View = 'grid' | 'detail'

function formatTanggal(dateStr: string | null): string {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function PpsbPenilaianPage() {
  const [view, setView] = useState<View>('grid')
  const [selectedGelombang, setSelectedGelombang] = useState<GelombangItem | null>(null)
  
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [gelombangList, setGelombangList] = useState<GelombangItem[]>([])
  const [pendaftaranAll, setPendaftaranAll] = useState<PendaftaranListItem[]>([])
  
  const [search, setSearch] = useState('')
  const [selectedTahun, setSelectedTahun] = useState<number | null>(new Date().getFullYear())

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [gelRes, pendRes] = await Promise.all([listGelombang(), listPendaftaran()])
      setGelombangList(gelRes.data)
      setPendaftaranAll(pendRes.data)
      
      const years = gelRes.data.map(g => g.tahun).filter((y): y is number => y !== null)
      const uniqueYears = [...new Set(years)].sort((a, b) => b - a)
      if (selectedTahun && !uniqueYears.includes(selectedTahun) && uniqueYears.length > 0) {
        setSelectedTahun(uniqueYears[0])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const statsByGelombang = useMemo(() =>
    gelombangList.map(g => {
      const members = pendaftaranAll.filter(p => p.gelombangId === g.id)
      const selesaiUjian = members.filter(p => p.status === 'SELESAI_UJIAN' || p.status === 'LULUS' || p.status === 'TIDAK_LULUS').length
      return { gelombang: g, selesaiUjian, total: members.length }
    }), [gelombangList, pendaftaranAll])

  const tahunList = useMemo(() => {
    const years = gelombangList.map(g => g.tahun).filter((y): y is number => y !== null)
    return [...new Set(years)].sort((a, b) => b - a)
  }, [gelombangList])

  const filteredGelombang = useMemo(() =>
    statsByGelombang.filter(s => {
      const matchSearch = s.gelombang.nama.toLowerCase().includes(search.toLowerCase())
      const matchTahun = selectedTahun === null || s.gelombang.tahun === selectedTahun
      return matchSearch && matchTahun
    }), [statsByGelombang, search, selectedTahun])

  if (view === 'detail' && selectedGelombang) {
    return (
      <MonitorDetailView 
        gelombang={selectedGelombang}
        onBack={() => setView('grid')}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-primary-600" />
            Monitor Penilaian
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Pantau status penilaian dan kelulusan santri per gelombang.
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">{error}</div>
      )}

      {/* SEARCH & FILTER */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama gelombang..."
            className="w-full pl-11 pr-4 py-3 text-sm border-none focus:ring-0 rounded-xl bg-transparent"
          />
        </div>
        <div className="flex items-center gap-2 px-2 border-l border-gray-100">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={selectedTahun ?? ''}
            onChange={e => setSelectedTahun(e.target.value === '' ? null : Number(e.target.value))}
            className="text-sm border-none focus:ring-0 bg-transparent font-semibold text-gray-700"
          >
            <option value="">Semua Tahun</option>
            {tahunList.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          <p className="text-gray-400 text-sm font-medium animate-pulse">Memuat gelombang...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGelombang.length === 0 ? (
            <div className="col-span-full py-20 text-center text-gray-400">Tidak ada gelombang ditemukan.</div>
          ) : (
            filteredGelombang.map(({ gelombang: g, selesaiUjian, total }) => {
              const pct = total > 0 ? Math.round((selesaiUjian / total) * 100) : 0
              return (
                <button
                  key={g.id}
                  onClick={() => { setSelectedGelombang(g); setView('detail') }}
                  className="group relative bg-white p-6 rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-primary-300 transition-all text-left overflow-hidden"
                >
                  <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-primary-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500" />
                  
                  <div className="relative">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-primary-100 text-primary-700 rounded-2xl group-hover:bg-primary-600 group-hover:text-white transition-colors">
                        <Calendar className="w-6 h-6" />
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
                        <div className="text-2xl font-black text-gray-900">{selesaiUjian}</div>
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Selesai Ujian</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-gray-600">{total}</div>
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Pendaftar</div>
                      </div>
                    </div>

                    <div className="mt-4 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary-500 rounded-full" 
                        style={{ width: `${pct}%` }} 
                      />
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
