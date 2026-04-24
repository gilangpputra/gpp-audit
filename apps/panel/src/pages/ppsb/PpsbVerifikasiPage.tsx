import { useState, useEffect, useMemo } from 'react'
import {
  Search, Users, ChevronDown, Loader2, Calendar,
  ChevronLeft, ClipboardCheck, ArrowRight, Filter
} from 'lucide-react'
import { listGelombang, listPendaftaran } from '../../lib/ppsbApi'
import type { GelombangItem, PendaftaranListItem } from '../../lib/ppsbApi'
import { VerificationReviewView } from './VerificationReviewView'

type View = 'grid' | 'list' | 'review'

function formatTanggal(dateStr: string | null): string {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function PpsbVerifikasiPage() {
  const [view, setView] = useState<View>('grid')
  const [selectedGelombang, setSelectedGelombang] = useState<GelombangItem | null>(null)
  const [selectedPendaftaranId, setSelectedPendaftaranId] = useState<string | null>(null)
  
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
      
      // If current year not in data, use the latest from data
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

  // Stats for Grid View: Only count students needing verification
  const statsByGelombang = useMemo(() =>
    gelombangList.map(g => {
      const members = pendaftaranAll.filter(p => p.gelombangId === g.id && p.status !== 'DRAFT')
      const butuhVerifikasi = members.filter(p => ['VERIFIKASI_DOKUMEN', 'SUBMITTED', 'DOKUMEN_KURANG'].includes(p.status)).length
      const total = members.length
      return { gelombang: g, butuhVerifikasi, total }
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

  // Students for List View
  const studentsInGelombang = useMemo(() => {
    if (!selectedGelombang) return []
    return pendaftaranAll.filter(p => 
      p.gelombangId === selectedGelombang.id && p.status !== 'DRAFT'
    )
  }, [selectedGelombang, pendaftaranAll])

  const detailStats = useMemo(() => {
    if (!studentsInGelombang.length) return { sudah: 0, belum: 0, pct: 0 }
    const belum = studentsInGelombang.filter(p => ['SUBMITTED', 'VERIFIKASI_DOKUMEN', 'DOKUMEN_KURANG'].includes(p.status)).length
    const sudah = studentsInGelombang.length - belum
    const pct = Math.round((sudah / studentsInGelombang.length) * 100)
    return { sudah, belum, pct }
  }, [studentsInGelombang])

  // Navigation handlers
  function openGelombang(g: GelombangItem) {
    setSelectedGelombang(g)
    setView('list')
  }

  function startReview(id: string) {
    setSelectedPendaftaranId(id)
    setView('review')
  }

  function handleReviewSuccess() {
    void load() // Refresh counts
  }

  // Find next student in queue
  const nextStudentId = useMemo(() => {
    if (!selectedPendaftaranId) return undefined
    const idx = studentsInGelombang.findIndex(s => s.id === selectedPendaftaranId)
    if (idx !== -1 && idx < studentsInGelombang.length - 1) {
      return studentsInGelombang[idx + 1].id
    }
    return undefined
  }, [selectedPendaftaranId, studentsInGelombang])

  // --- MAIN RENDER ---

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-primary-600" />
            Verifikasi Dokumen
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {view === 'grid' ? 'Pilih gelombang untuk mulai memverifikasi dokumen santri.' : 
             view === 'list' ? `Antrean verifikasi untuk ${selectedGelombang?.nama}` : ''}
          </p>
        </div>
        
        {view === 'list' && (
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

      {/* SEARCH & FILTER (Only in Grid View) */}
      {view === 'grid' && (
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
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          <p className="text-gray-400 text-sm font-medium animate-pulse">Menghubungkan ke sistem...</p>
        </div>
      ) : view === 'grid' ? (
        /* GRID VIEW: Gelombang Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGelombang.length === 0 ? (
            <div className="col-span-full py-20 text-center text-gray-400">Tidak ada gelombang ditemukan.</div>
          ) : (
            filteredGelombang.map(({ gelombang: g, butuhVerifikasi, total }) => (
              <button
                key={g.id}
                onClick={() => openGelombang(g)}
                className="group relative bg-white p-6 rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-primary-300 transition-all text-left overflow-hidden"
              >
                {/* Decorative background */}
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
                      <div className="text-2xl font-black text-gray-900">{butuhVerifikasi}</div>
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Butuh Verifikasi</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-600">{total}</div>
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Pendaftar</div>
                    </div>
                  </div>

                  {/* Tiny progress bar */}
                  <div className="mt-4 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary-500 rounded-full" 
                      style={{ width: `${total > 0 ? (1 - butuhVerifikasi/total) * 100 : 0}%` }} 
                    />
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      ) : (
        /* LIST VIEW: Students Queue */
        <div className="space-y-6">
          {/* List Profile Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-600 rounded-3xl p-5 text-white shadow-lg shadow-green-100 flex flex-col justify-between h-32 relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Terverifikasi</p>
                <h4 className="text-3xl font-black mt-1 tabular-nums">{detailStats.sudah}</h4>
              </div>
              <p className="text-[10px] font-bold opacity-60">Siswa Lulus Administrasi & Selanjutnya</p>
            </div>
            
            <div className="bg-amber-500 rounded-3xl p-5 text-white shadow-lg shadow-amber-100 flex flex-col justify-between h-32 relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Belum Diverifikasi</p>
                <h4 className="text-3xl font-black mt-1 tabular-nums">{detailStats.belum}</h4>
              </div>
              <p className="text-[10px] font-bold opacity-60">Siswa Menunggu Review Dokumen</p>
            </div>

            <div className="bg-primary-600 rounded-3xl p-5 text-white shadow-lg shadow-primary-100 flex flex-col justify-between h-32 relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Progress Verifikasi</p>
                <h4 className="text-3xl font-black mt-1 tabular-nums">{detailStats.pct}%</h4>
              </div>
              <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full transition-all duration-1000" style={{ width: `${detailStats.pct}%` }} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Tracking Verifikasi: {selectedGelombang?.nama}</h3>
              <span className="bg-primary-50 text-primary-600 text-[10px] font-black uppercase px-3 py-1.5 rounded-xl border border-primary-100 tracking-wider">
                Total {studentsInGelombang.length} Siswa Terdaftar
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-black tracking-widest">
                  <tr>
                    <th className="px-6 py-4">Siswa</th>
                    <th className="px-6 py-4">Lembaga / Jalur</th>
                    <th className="px-6 py-4">Layanan</th>
                    <th className="px-6 py-4 text-center">Progress Dokumen</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {studentsInGelombang.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-20 text-center text-gray-400 font-bold uppercase text-xs tracking-widest">Belum ada pendaftar di gelombang ini.</td>
                    </tr>
                  ) : (
                    studentsInGelombang.map(s => {
                      const pct = s.dokumenCount > 0 ? Math.round((s.dokumenVerifiedCount / s.dokumenCount) * 100) : 0
                      const isHandled = !['SUBMITTED', 'VERIFIKASI_DOKUMEN', 'DOKUMEN_KURANG'].includes(s.status)
                      
                      return (
                        <tr key={s.id} className="hover:bg-gray-50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-2xl bg-primary-50 flex items-center justify-center font-black text-primary-700">
                                {s.namaCalonSantri?.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-gray-900">{s.namaCalonSantri}</p>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{s.nomorPendaftaran}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-bold text-gray-700 text-xs">{s.lembagaNama}</p>
                            <p className="text-[10px] text-gray-400 font-bold uppercase">{s.jalurNama}</p>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-black text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg text-[10px] border border-gray-200 uppercase">
                              {s.kelasNama ?? '—'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col items-center justify-center">
                              <span className="font-black text-gray-700 tabular-nums text-xs">
                                {s.dokumenApprovedCount}/{s.dokumenCount} Dokumen
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-block text-[9px] font-black px-2 py-0.5 rounded-lg border uppercase tracking-tighter ${
                              isHandled ? 'bg-green-50 text-green-700 border-green-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                            }`}>
                              {s.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => startReview(s.id)}
                              className={`px-4 py-2 rounded-xl font-black text-[10px] uppercase transition-all shadow-sm active:scale-95 ${
                                isHandled 
                                ? 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                : 'bg-primary-50 text-primary-700 hover:bg-primary-600 hover:text-white'
                              }`}
                            >
                              {isHandled ? 'Lihat Detail' : 'Mulai Verifikasi'}
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VERIFICATION MODAL */}
      {view === 'review' && selectedPendaftaranId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 md:p-8 animate-in fade-in duration-300">
          <div className="w-full h-full max-w-7xl animate-in zoom-in-95 duration-300">
            <VerificationReviewView
              pendaftaranId={selectedPendaftaranId}
              onBack={() => setView('list')}
              onSuccess={handleReviewSuccess}
              nextStudentId={nextStudentId}
              onNext={(id) => setSelectedPendaftaranId(id)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
