import { useState, useEffect, useMemo } from 'react'
import { Search, Download, Loader2, Plus, Pencil, RotateCcw, Users, ClipboardCheck, GraduationCap, Clock, FileCheck, CheckCircle } from 'lucide-react'
import { db, formatTanggalPendek } from '@shared/index'
import { listPendaftaran, listGelombang, updateStatus, listKelas } from '../../lib/ppsbApi'
import type { PendaftaranListItem, GelombangItem, KelasItem } from '../../lib/ppsbApi'
import { TambahPendaftarModal } from '../../components/ppsb/TambahPendaftarModal'

const STATUS_BADGE: Record<string, string> = {
  DRAFT:                'bg-gray-100 text-gray-500',
  VERIFIKASI_DOKUMEN:   'bg-yellow-50 text-yellow-600',
  LULUS_ADMINISTRASI:   'bg-teal-50 text-teal-600',
  TERJADWAL_UJIAN:      'bg-purple-50 text-purple-600',
  SELESAI_UJIAN:        'bg-blue-50 text-blue-700',
  LULUS:                'bg-green-100 text-green-700',
  TIDAK_LULUS:          'bg-red-50 text-red-600',
  MENUNGGU_KONFIRMASI:  'bg-orange-50 text-orange-600',
  DAFTAR_ULANG:         'bg-green-50 text-green-600',
  AKTIF:                'bg-primary-100 text-primary-700',
  DIBATALKAN:           'bg-gray-100 text-gray-400',
}

const STATUS_LABEL: Record<string, string> = {
  DRAFT:                'Draft',
  VERIFIKASI_DOKUMEN:   'Verifikasi Dok.',
  LULUS_ADMINISTRASI:   'Lulus Administrasi',
  TERJADWAL_UJIAN:      'Ujian Dijadwal',
  SELESAI_UJIAN:        'Ujian Selesai',
  LULUS:                'Lulus',
  TIDAK_LULUS:          'Tidak Lulus',
  MENUNGGU_KONFIRMASI:  'Menunggu Konfirmasi',
  DAFTAR_ULANG:         'Daftar Ulang',
  AKTIF:                'Aktif',
  DIBATALKAN:           'Dibatalkan',
}

function formatDateTime(iso: string) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(iso))
}


export function PpsbDaftarPage() {
  const [rows, setRows] = useState<PendaftaranListItem[]>([])
  const [gelombangList, setGelombangList] = useState<GelombangItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterLembaga, setFilterLembaga] = useState('')
  const [filterTahun, setFilterTahun] = useState(new Date().getFullYear().toString())
  const [filterGelombang, setFilterGelombang] = useState('')
  const [showTambah, setShowTambah] = useState(false)
  const [editTarget, setEditTarget] = useState<PendaftaranListItem | null>(null)
  const [statusChanging, setStatusChanging] = useState<string | null>(null)
  const [kelasList, setKelasList] = useState<KelasItem[]>([])
  const [filterKelas, setFilterKelas] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [pendRes, gelRes, kelRes] = await Promise.all([listPendaftaran(), listGelombang(), listKelas()])
      setRows(pendRes.data)
      setGelombangList(gelRes.data)
      setKelasList(kelRes.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data')
    } finally {
      setLoading(false)
    }
  }

  const years = useMemo(() => {
    const y = new Set<string>()
    gelombangList.forEach(g => { if (g.tahun) y.add(String(g.tahun)) })
    return Array.from(y).sort((a, b) => b.localeCompare(a))
  }, [gelombangList])

  const filteredGelombangList = useMemo(() => {
    if (!filterTahun) return gelombangList
    return gelombangList.filter(g => String(g.tahun) === filterTahun)
  }, [gelombangList, filterTahun])

  useEffect(() => { void load() }, [])

  async function handleStatusChange(id: string, status: string) {
    setStatusChanging(id)
    setError('')
    try {
      await updateStatus(id, status)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah status')
    } finally {
      setStatusChanging(null)
    }
  }

  const filtered = rows.filter(r => {
    if (filterStatus && r.status !== filterStatus) return false
    if (filterLembaga && r.lembagaId !== filterLembaga) return false
    if (filterTahun && String(r.gelombangTahun) !== filterTahun) return false
    if (filterGelombang && r.gelombangId !== filterGelombang) return false
    if (filterKelas && r.kelasId !== filterKelas) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        r.namaCalonSantri?.toLowerCase().includes(q) ||
        r.asalSekolah?.toLowerCase().includes(q) ||
        r.nomorPendaftaran?.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
      ) ?? false
    }
    return true
  })

  const stats = useMemo(() => {
    return {
      total: rows.filter(r => r.status !== 'DRAFT').length,
      butuhVerifikasi: rows.filter(r => r.status === 'VERIFIKASI_DOKUMEN').length,
      antreanUjian: rows.filter(r => r.status === 'LULUS_ADMINISTRASI' || r.status === 'TERJADWAL_UJIAN').length,
      siapSeleksi: rows.filter(r => r.status === 'SELESAI_UJIAN').length,
      lulus: rows.filter(r => r.status === 'LULUS').length,
      aktif: rows.filter(r => r.status === 'AKTIF').length,
    }
  }, [rows])

  const StatCard = ({ label, value, icon: Icon, color, sublabel }: any) => (
    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4 transition-all hover:shadow-md">
      <div className={`p-2.5 rounded-xl ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
        <div className="flex items-baseline gap-1.5 mt-0.5">
          <span className="text-xl font-bold text-gray-900">{value}</span>
          <span className="text-[10px] text-gray-400 font-medium">{sublabel}</span>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Data Pendaftar</h1>
          <p className="text-sm text-gray-500">
            {loading ? 'Memuat...' : `${filtered.length} pendaftar ditampilkan`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => void load()} disabled={loading}
            className="flex items-center gap-1.5 text-sm border border-gray-300 rounded-lg px-3 py-2 hover:bg-gray-50 transition-colors disabled:opacity-50" title="Refresh">
            <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button className="flex items-center gap-1.5 text-sm border border-gray-300 rounded-lg px-3 py-2 hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" /> Export
          </button>
          <button onClick={() => setShowTambah(true)}
            className="flex items-center gap-1.5 text-sm bg-primary-600 text-white rounded-lg px-3 py-2 hover:bg-primary-700 transition-colors">
            <Plus className="w-4 h-4" /> Tambah Pendaftar
          </button>
        </div>
      </div>

      {/* Monitoring Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Total Pendaftar" value={stats.total} icon={Users} color="bg-blue-50 text-blue-600" sublabel="Siswa" />
        <StatCard label="Butuh Veriv" value={stats.butuhVerifikasi} icon={ClipboardCheck} color="bg-amber-50 text-amber-600" sublabel="Dokumen" />
        <StatCard label="Antrean Ujian" value={stats.antreanUjian} icon={Clock} color="bg-purple-50 text-purple-600" sublabel="Peserta" />
        <StatCard label="Siap Seleksi" value={stats.siapSeleksi} icon={FileCheck} color="bg-indigo-50 text-indigo-600" sublabel="Hasil" />
        <StatCard label="Lulus" value={stats.lulus} icon={GraduationCap} color="bg-teal-50 text-teal-600" sublabel="Calon" />
        {/* <StatCard label="Santri Aktif" value={stats.aktif} icon={CheckCircle} color="bg-green-50 text-green-600" sublabel="Selesai" /> */}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari no pendaftaran, nama, asal sekolah..."
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Semua Status</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select
          value={filterLembaga}
          onChange={e => setFilterLembaga(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Semua Lembaga</option>
          {db.lembaga.filter(l => l.aktif).map(l => (
            <option key={l.id} value={l.id}>{l.singkatan}</option>
          ))}
        </select>
        <select
          value={filterTahun}
          onChange={e => { setFilterTahun(e.target.value); setFilterGelombang('') }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Semua Tahun</option>
          {years.map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <select
          value={filterGelombang}
          onChange={e => setFilterGelombang(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Semua Gelombang</option>
          {filteredGelombangList.map((g: GelombangItem) => (
            <option key={g.id} value={g.id}>{g.nama} {filterTahun ? '' : `(${g.tahun})`}</option>
          ))}
        </select>
        <select
          value={filterKelas}
          onChange={e => setFilterKelas(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Semua Kelas</option>
          {kelasList.map(k => (
            <option key={k.id} value={k.id}>{k.nama} ({k.lembaga})</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-gray-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Memuat data pendaftar...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">No. Pendaftaran</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Tanggal Daftar</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Nama Calon Santri</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Asal Sekolah</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Lembaga</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Gelombang / Jalur</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Kelas</th>
                  <th className="text-center text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Total Nilai</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center text-gray-400 py-10 text-sm">
                      Belum ada data pendaftar.
                    </td>
                  </tr>
                ) : (
                  filtered.map(r => {
                    return (
                      <tr key={r.id}
                        onClick={() => setEditTarget(r)}
                        className="hover:bg-gray-50 transition-colors cursor-pointer">
                        {/* No. Pendaftaran */}
                        <td className="px-4 py-3">
                          <p className="font-mono text-xs font-semibold text-gray-700">{r.nomorPendaftaran ?? '—'}</p>
                        </td>
                        {/* Tanggal Daftar */}
                        <td className="px-4 py-3 hidden md:table-cell">
                          <p className="text-xs text-gray-600">{formatDateTime(r.createdAt)}</p>
                        </td>
                        {/* Nama */}
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900">{r.namaCalonSantri ?? '-'}</p>
                          <p className="text-xs text-gray-400">{r.jenisKelamin === 'L' ? 'Laki-laki' : r.jenisKelamin === 'P' ? 'Perempuan' : '-'}</p>
                        </td>
                        <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{r.asalSekolah ?? '-'}</td>
                        {/* Lembaga */}
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <p className="text-gray-900 font-medium">{r.lembagaNama ?? r.lembagaId}</p>
                        </td>
                        {/* Gelombang + Jalur */}
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <p className="text-gray-800 font-medium text-xs">{r.gelombangNama ?? (r.gelombangId ? r.gelombangId.slice(0, 8) : '-')}</p>
                          <p className="text-xs text-primary-500">{r.jalurNama ?? (r.jalurId ? r.jalurId.slice(0, 8) : '-')}</p>
                        </td>
                        {/* Kelas */}
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className={`inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                            r.kelasNama ? 'bg-indigo-50 text-indigo-700' : 'bg-gray-50 text-gray-400'
                          }`}>
                            {r.kelasNama ?? 'Belum ada'}
                          </span>
                        </td>
                        {/* Total Nilai */}
                        <td className="px-4 py-3 hidden lg:table-cell text-center">
                          {r.nilaiTotal ? (
                            <span className={`inline-block font-bold text-sm px-2 py-0.5 rounded-lg ${
                              parseFloat(r.nilaiTotal) >= 75 ? 'text-green-600 bg-green-50'
                              : parseFloat(r.nilaiTotal) >= 60 ? 'text-amber-600 bg-amber-50'
                              : 'text-red-500 bg-red-50'
                            }`}>
                              {parseFloat(r.nilaiTotal).toFixed(1)}
                            </span>
                          ) : (
                            <span className="text-gray-300 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                          {statusChanging === r.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                          ) : (
                            <select
                              value={r.status}
                              onChange={e => handleStatusChange(r.id, e.target.value)}
                              className={`text-xs font-semibold px-2 py-1 rounded-full cursor-pointer border-0 focus:outline-none focus:ring-1 focus:ring-primary-400 ${STATUS_BADGE[r.status] ?? 'bg-gray-100 text-gray-500'}`}
                            >
                              {Object.entries(STATUS_LABEL).map(([k, v]) => (
                                <option key={k} value={k}>{v}</option>
                              ))}
                            </select>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={e => { e.stopPropagation(); setEditTarget(r) }}
                            className="p-1 text-gray-400 hover:text-primary-600 transition-colors">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showTambah && (
        <TambahPendaftarModal
          mode="create"
          onClose={() => setShowTambah(false)}
          onSuccess={() => { void load() }}
        />
      )}

      {editTarget && (
        <TambahPendaftarModal
          mode="edit"
          pendaftaranId={editTarget.id}
          onClose={() => setEditTarget(null)}
          onSuccess={() => { setEditTarget(null); void load() }}
        />
      )}
    </div>
  )
}
