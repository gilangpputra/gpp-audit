import { useState, useEffect, useMemo } from 'react'
import { 
  ArrowRight, Search, User, CheckCircle, XCircle, ChevronLeft,
  Clock, Loader2, ClipboardList, Info, Mail, Phone, MapPin, 
  Calendar, Users, GraduationCap, LayoutDashboard, Trophy, Star
} from 'lucide-react'
import { listPendaftaran, getPendaftaran, updateStatus, listJalur, listKelas } from '../../lib/ppsbApi'
import type { 
  PendaftaranListItem, PendaftaranDetail, GelombangItem, 
  JalurItem, KelasItem 
} from '../../lib/ppsbApi'

interface Props {
  gelombang: GelombangItem
  onBack: () => void
}

export function MonitorDetailView({ gelombang, onBack }: Props) {
  const [search, setSearch] = useState('')
  const [students, setStudents] = useState<PendaftaranListItem[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [selectedPendId, setSelectedPendId] = useState<string | null>(null)
  const [detail, setDetail] = useState<PendaftaranDetail | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [statusModal, setStatusModal] = useState<{ status: string; label: string; color: string } | null>(null)

  // Master Data mappings
  const [jalurs, setJalurs] = useState<JalurItem[]>([])
  const [kelases, setKelases] = useState<KelasItem[]>([])

  async function loadMaster() {
    try {
      const [jRes, kRes] = await Promise.all([listJalur(), listKelas()])
      setJalurs(jRes.data)
      setKelases(kRes.data)
    } catch (err) {
      console.error('Failed to load master data:', err)
    }
  }

  async function loadList() {
    setLoadingList(true)
    try {
      const res = await listPendaftaran({ gelombang_id: gelombang.id })
      setStudents(res.data)
      if (res.data.length > 0 && !selectedPendId) {
        setSelectedPendId(res.data[0].id)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingList(false)
    }
  }

  async function loadDetail(id: string) {
    setLoadingDetail(true)
    try {
      const res = await getPendaftaran(id)
      setDetail(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingDetail(false)
    }
  }

  useEffect(() => { void loadMaster(); void loadList() }, [gelombang.id])
  useEffect(() => {
    if (selectedPendId) { void loadDetail(selectedPendId) }
  }, [selectedPendId])

  const filteredStudents = useMemo(() => 
    students.filter(s => 
      s.namaCalonSantri?.toLowerCase().includes(search.toLowerCase()) ||
      s.nomorPendaftaran?.toLowerCase().includes(search.toLowerCase())
    ), [students, search])

  const getJalurName = (id: string | null) => jalurs.find(j => j.id === id)?.nama || id || '-'
  const getKelasName = (id: string | null) => kelases.find(k => k.id === id)?.nama || id || '-'

  async function handleStatus(status: string) {
    if (!selectedPendId || updating) return

    setUpdating(true)
    try {
      await updateStatus(selectedPendId, status)
      await loadList() 
      await loadDetail(selectedPendId)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal update status')
    } finally {
      setUpdating(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      SELESAI_UJIAN: 'bg-blue-50 text-blue-600 border-blue-100',
      LULUS: 'bg-green-50 text-green-600 border-green-100',
      TIDAK_LULUS: 'bg-red-50 text-red-600 border-red-100',
      WAITING_LIST: 'bg-amber-50 text-amber-600 border-amber-100',
      VERIFIKASI_DOKUMEN: 'bg-gray-50 text-gray-500 border-gray-100'
    }
    return colors[status] || 'bg-gray-50 text-gray-500 border-gray-100'
  }

  const getPerformanceLabel = (total: number) => {
    if (total >= 75) return { label: 'Baik', color: 'bg-green-100 text-green-700' }
    if (total >= 60) return { label: 'Menengah', color: 'bg-amber-100 text-amber-700' }
    return { label: 'Kurang', color: 'bg-red-100 text-red-600' }
  }

  const formatFullDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('id-ID', { 
      day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-1.5 hover:bg-gray-100 rounded-xl transition-colors bg-white border border-gray-100 shadow-sm"
        >
          <ChevronLeft className="w-4 h-4 text-gray-500" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-primary-600" />
            Monitor Penilaian
          </h1>
          <p className="text-[10px] text-gray-500 mt-0.5 font-bold uppercase tracking-wider">
            {gelombang.nama} · {gelombang.tahun}
          </p>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden bg-white border border-gray-200 rounded-3xl shadow-sm">
        {/* Left column: List (Wider) */}
        <div className="w-[420px] border-r border-gray-100 flex flex-col shrink-0">
          <div className="p-3 border-b border-gray-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Cari nama atau nomor..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border-none focus:ring-2 focus:ring-primary-500 rounded-xl"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {loadingList ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-gray-300" />
                <p className="text-[10px] text-gray-400 font-bold">MEMUAT DAFTAR...</p>
              </div>
            ) : filteredStudents.map(s => (
              <button
                key={s.id}
                onClick={() => setSelectedPendId(s.id)}
                className={`w-full text-left px-4 py-3 border-b border-gray-50 transition-all ${
                  selectedPendId === s.id ? 'bg-primary-50 border-l-4 border-l-primary-600 shadow-inner' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex flex-col gap-0.5">
                  <p className={`text-sm font-bold truncate ${selectedPendId === s.id ? 'text-primary-900' : 'text-gray-900'}`}>
                    {s.namaCalonSantri}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] text-gray-400 font-mono tracking-tight uppercase truncate">{s.nomorPendaftaran}</p>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full border font-black whitespace-nowrap ${getStatusBadge(s.status)}`}>
                      {s.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right column: Detail (Compact) */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50 p-4 space-y-4">
          {loadingDetail ? (
            <div className="h-full flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
              <p className="text-xs text-gray-400 font-bold">MEMUAT DATA...</p>
            </div>
          ) : detail ? (
            <>
              {/* Card 1: Detail Pendaftaran + Actions */}
              <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                      <LayoutDashboard className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-gray-900 text-base">Detail Pendaftaran</h3>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setStatusModal({ status: 'LULUS', label: 'Lulus', color: 'bg-green-600' })}
                      disabled={updating}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-xl text-[11px] font-black hover:bg-green-700 transition-all hover:scale-105 shadow-sm disabled:opacity-50"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> LULUS
                    </button>
                    <button
                      onClick={() => setStatusModal({ status: 'TIDAK_LULUS', label: 'Tidak Lulus', color: 'bg-red-600' })}
                      disabled={updating}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded-xl text-[11px] font-black hover:bg-red-700 transition-all hover:scale-105 shadow-sm disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" /> TIDAK LULUS
                    </button>
                    <button
                      onClick={() => setStatusModal({ status: 'WAITING_LIST', label: 'Waiting List', color: 'bg-amber-500' })}
                      disabled={updating}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-white rounded-xl text-[11px] font-black hover:bg-amber-600 transition-all hover:scale-105 shadow-sm disabled:opacity-50"
                    >
                      <Clock className="w-3.5 h-3.5" /> WAITING LIST
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                  {[
                    { label: 'Nomor Pendaftaran', value: detail.nomorPendaftaran },
                    { label: 'Status Pendaftaran', value: detail.status.replace('_', ' '), isBadge: true },
                    { label: 'Jalur Pendaftaran', value: getJalurName(detail.jalurId) },
                    { label: 'Kelas Pilihan', value: getKelasName(detail.kelasId) },
                    { label: 'Tanggal Input Data', value: formatFullDate(detail.createdAt) },
                  ].map((item, idx) => (
                    <div key={item.label} className={idx === 4 ? 'col-span-2' : ''}>
                      <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1.5">{item.label}</p>
                      {item.isBadge ? (
                        <span className={`inline-block text-[10px] px-2.5 py-1 rounded-lg border font-black ${getStatusBadge(detail.status)}`}>
                          {item.value}
                        </span>
                      ) : (
                        <p className="text-sm text-gray-800 font-bold truncate">{item.value || '-'}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 2: Data Personal (Compact Grid) */}
              <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                    <User className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-base">Data Personal</h3>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-y-5 gap-x-6">
                  {[
                    { label: 'Nama Lengkap', value: detail.calonSantri?.nama, icon: User },
                    { label: 'Telepon / WA', value: detail.calonSantri?.telepon, icon: Phone },
                    { label: 'Email Siswa', value: detail.calonSantri?.email, icon: Mail },
                    { label: 'Jenis Kelamin', value: detail.calonSantri?.jenisKelamin === 'L' ? 'Laki-Laki' : 'Perempuan', icon: Users },
                    { label: 'Asal Sekolah', value: detail.calonSantri?.asalSekolah, icon: GraduationCap },
                    { label: 'Alamat Tinggal', value: detail.calonSantri?.alamat, icon: MapPin, full: true },
                  ].map(item => (
                    <div key={item.label} className={`flex gap-2.5 ${item.full ? 'col-span-2 lg:col-span-3' : ''}`}>
                      <div className="mt-0.5 p-1.5 bg-gray-50 text-gray-400 rounded-lg shrink-0">
                        <item.icon className="w-3 h-3" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1.5">{item.label}</p>
                        <p className="text-sm text-gray-800 font-bold truncate" title={item.value || undefined}>{item.value || '-'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 3: Data Penilaian (Compact & Responsive) */}
              <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-gray-900 text-base">Hasil Penilaian Ujian</h3>
                  </div>

                  {detail.hasilUjian[0] && (
                    <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100">
                      <div className="text-right">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">HASIL AKHIR</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-lg border font-black ${getPerformanceLabel(Number(detail.hasilUjian[0].nilaiTotal || 0)).color}`}>
                          {getPerformanceLabel(Number(detail.hasilUjian[0].nilaiTotal || 0)).label.toUpperCase()}
                        </span>
                      </div>
                      <div className="w-px h-8 bg-gray-200" />
                      <span className="text-3xl font-black text-primary-600 tabular-nums">{detail.hasilUjian[0].nilaiTotal || '0'}</span>
                    </div>
                  )}
                </div>

                {!detail.hasilUjian[0] ? (
                  <div className="py-8 text-center border-2 border-dashed border-gray-100 rounded-2xl">
                    <p className="text-xs text-gray-400 font-bold italic uppercase tracking-wider">HASIL UJIAN BELUM TERSEDIA</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    {gelombang.komponen?.map(komp => {
                      const scoreData = (detail.hasilUjian[0]?.nilaiPerKomponen as any[])?.find(n => n.komponenId === komp.id)
                      const score = scoreData ? Number(scoreData.nilai) : null
                      
                      return (
                        <div key={komp.id} className="bg-gray-50/80 p-3 rounded-2xl border border-gray-100 transition-all hover:bg-white hover:shadow-sm">
                          <div className="flex justify-between items-start mb-1.5">
                            <p className="text-[10px] font-black text-gray-500 uppercase truncate pr-2 tracking-tight" title={komp.nama}>{komp.nama}</p>
                            <span className="text-[9px] font-black text-gray-400 bg-white px-1.5 py-0.5 rounded-md border border-gray-50">{komp.bobot}%</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <p className={`text-xl font-black tabular-nums ${score !== null ? 'text-gray-900' : 'text-gray-200'}`}>
                              {score !== null ? score : '00'}
                            </p>
                            <div className="flex-1 h-2 bg-white rounded-full overflow-hidden border border-gray-100">
                              <div 
                                className={`h-full transition-all duration-1000 ${score && score >= 75 ? 'bg-green-500' : score && score >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} 
                                style={{ width: `${score || 0}%` }} 
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-300 gap-4">
              <Star className="w-16 h-16 opacity-[0.03] animate-pulse" />
              <p className="text-xs font-black uppercase tracking-widest opacity-30">Pilih Siswa Untuk Monitor</p>
            </div>
          )}
        </div>
      </div>

      {/* Status Confirmation Modal */}
      {statusModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
            <div className={`h-2 ${statusModal.color}`} />
            <div className="p-8 text-center">
              <div className={`w-16 h-16 rounded-3xl ${statusModal.color.replace('bg-', 'bg-opacity-10 ')} ${statusModal.color.replace('bg-', 'text-')} mx-auto mb-6 flex items-center justify-center`}>
                {statusModal.status === 'LULUS' ? <CheckCircle className="w-8 h-8" /> : 
                 statusModal.status === 'TIDAK_LULUS' ? <XCircle className="w-8 h-8" /> : 
                 <Clock className="w-8 h-8" />}
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-2">Konfirmasi Status</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Apakah Anda yakin ingin mengubah status <span className="font-bold text-gray-900">{detail?.calonSantri?.nama}</span> menjadi <span className={`font-bold ${statusModal.color.replace('bg-', 'text-')}`}>{statusModal.label}</span>?
              </p>
              
              <div className="grid grid-cols-2 gap-3 mt-8">
                <button
                  onClick={() => setStatusModal(null)}
                  className="px-6 py-3 rounded-2xl border border-gray-100 text-sm font-bold text-gray-500 hover:bg-gray-50 transition-all active:scale-95"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    const s = statusModal.status
                    setStatusModal(null)
                    void handleStatus(s)
                  }}
                  className={`px-6 py-3 rounded-2xl text-sm font-bold text-white shadow-lg transition-all active:scale-95 ${statusModal.color}`}
                >
                  Ya, Ubah
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
