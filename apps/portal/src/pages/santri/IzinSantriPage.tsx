import { useState } from 'react'
import { Shield, Plus, X, QrCode, Clock, CheckCircle, XCircle } from 'lucide-react'
import { generateId, persistDb } from '@shared/index'
import { useAuthSantri } from '../../store/authSantriStore'

type StatusIzin = 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK' | 'DIBATALKAN' | 'SELESAI'
type JenisIzin = 'PULANG' | 'KELUAR_KOTA' | 'URUSAN_KELUARGA' | 'SAKIT' | 'LAINNYA'

interface IzinRecord {
  id: string
  santriId: string
  jenis: JenisIzin
  tanggalMulai: string
  tanggalSelesai: string
  alasan: string
  pengaju: 'SANTRI' | 'ORANG_TUA'
  status: StatusIzin
  createdAt: string
}

const TABS = ['Ajukan Izin', 'Status Izin', 'QR Gate Pass'] as const
type TabType = typeof TABS[number]

const STATUS_COLORS: Record<StatusIzin, string> = {
  MENUNGGU:   'bg-amber-100 text-amber-700',
  DISETUJUI:  'bg-emerald-100 text-emerald-700',
  DITOLAK:    'bg-red-100 text-red-700',
  DIBATALKAN: 'bg-gray-100 text-gray-600',
  SELESAI:    'bg-blue-100 text-blue-700',
}

const JENIS_OPTIONS: { value: JenisIzin; label: string }[] = [
  { value: 'PULANG',          label: 'Pulang' },
  { value: 'KELUAR_KOTA',     label: 'Keluar Kota' },
  { value: 'URUSAN_KELUARGA', label: 'Urusan Keluarga' },
  { value: 'SAKIT',           label: 'Sakit' },
  { value: 'LAINNYA',         label: 'Lainnya' },
]

const STORAGE_KEY = 'santri_izin_list'

function loadIzin(): IzinRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}
function saveIzin(list: IzinRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export function IzinSantriPage() {
  const { session } = useAuthSantri()
  const santri = session?.santri
  const santriId = santri?.id ?? ''

  const today = new Date().toISOString().split('T')[0]
  const [activeTab, setActiveTab] = useState<TabType>('Ajukan Izin')
  const [izinList, setIzinList] = useState<IzinRecord[]>(() =>
    loadIzin().filter(r => r.santriId === santriId)
  )

  const [form, setForm] = useState({
    jenis: 'PULANG' as JenisIzin,
    tanggalMulai: '',
    tanggalSelesai: '',
    alasan: '',
  })
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (!santri) return null

  function validate() {
    const e: Record<string, string> = {}
    if (!form.tanggalMulai) e.tanggalMulai = 'Wajib diisi'
    else if (form.tanggalMulai < today) e.tanggalMulai = 'Tanggal tidak boleh sebelum hari ini'
    if (!form.tanggalSelesai) e.tanggalSelesai = 'Wajib diisi'
    if (!form.alasan.trim()) e.alasan = 'Alasan wajib diisi'
    return e
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length > 0) { setErrors(e2); return }
    const newIzin: IzinRecord = {
      id: generateId('izin'),
      santriId: santriId,
      jenis: form.jenis,
      tanggalMulai: form.tanggalMulai,
      tanggalSelesai: form.tanggalSelesai,
      alasan: form.alasan,
      pengaju: 'SANTRI',
      status: 'MENUNGGU',
      createdAt: new Date().toISOString(),
    }
    const allIzin = [...loadIzin(), newIzin]
    saveIzin(allIzin)
    setIzinList(allIzin.filter(r => r.santriId === santriId))
    setForm({ jenis: 'PULANG', tanggalMulai: '', tanggalSelesai: '', alasan: '' })
    setErrors({})
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
    persistDb()
    setActiveTab('Status Izin')
  }

  function batalkan(id: string) {
    const allIzin = loadIzin().map(r => r.id === id ? { ...r, status: 'DIBATALKAN' as StatusIzin } : r)
    saveIzin(allIzin)
    setIzinList(allIzin.filter(r => r.santriId === santriId))
  }

  const izinAktif = izinList.find(r => r.status === 'DISETUJUI' && r.tanggalSelesai >= today)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-gray-900">Perizinan</h1>
        <p className="text-sm text-gray-500">Ajukan dan pantau izin keluar asrama</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab: Ajukan Izin */}
      {activeTab === 'Ajukan Izin' && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Form Pengajuan Izin</h2>
          {success && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 flex items-center gap-2 text-emerald-700 text-sm">
              <CheckCircle className="w-4 h-4 shrink-0" />
              Izin berhasil diajukan. Menunggu persetujuan.
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Izin *</label>
              <select
                value={form.jenis}
                onChange={e => setForm({ ...form, jenis: e.target.value as JenisIzin })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {JENIS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Mulai *</label>
                <input
                  type="date" min={today} value={form.tanggalMulai}
                  onChange={e => { setErrors({}); setForm({ ...form, tanggalMulai: e.target.value }) }}
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${errors.tanggalMulai ? 'border-red-300' : 'border-gray-200'}`}
                />
                {errors.tanggalMulai && <p className="text-xs text-red-500 mt-1">{errors.tanggalMulai}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Selesai *</label>
                <input
                  type="date" min={form.tanggalMulai || today} value={form.tanggalSelesai}
                  onChange={e => { setErrors({}); setForm({ ...form, tanggalSelesai: e.target.value }) }}
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${errors.tanggalSelesai ? 'border-red-300' : 'border-gray-200'}`}
                />
                {errors.tanggalSelesai && <p className="text-xs text-red-500 mt-1">{errors.tanggalSelesai}</p>}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alasan *</label>
              <textarea
                value={form.alasan}
                onChange={e => { setErrors({}); setForm({ ...form, alasan: e.target.value }) }}
                rows={3} placeholder="Jelaskan alasan izin..."
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none ${errors.alasan ? 'border-red-300' : 'border-gray-200'}`}
              />
              {errors.alasan && <p className="text-xs text-red-500 mt-1">{errors.alasan}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lampiran (opsional)</label>
              <div className="border border-dashed border-gray-300 rounded-lg px-4 py-3 text-center text-sm text-gray-400">
                Klik untuk upload file (mock — tidak menyimpan file)
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Ajukan Izin
            </button>
          </form>
        </div>
      )}

      {/* Tab: Status Izin */}
      {activeTab === 'Status Izin' && (
        <div className="space-y-3">
          {izinAktif && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="text-sm font-medium text-emerald-800">
                Kamu sedang izin hingga {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long' }).format(new Date(izinAktif.tanggalSelesai))}
              </p>
            </div>
          )}
          {izinList.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 py-10 text-center">
              <Shield className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">Belum ada pengajuan izin.</p>
            </div>
          ) : izinList.map(r => (
            <div key={r.id} className="bg-white rounded-xl border border-gray-100 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-gray-800">{r.jenis.replace(/_/g, ' ')}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[r.status]}`}>
                      {r.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(r.tanggalMulai))}
                    {' — '}
                    {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(r.tanggalSelesai))}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{r.alasan}</p>
                </div>
                {r.status === 'MENUNGGU' && (
                  <button
                    onClick={() => batalkan(r.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1 text-xs"
                  >
                    <X className="w-3.5 h-3.5" />
                    Batalkan
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: QR Gate Pass */}
      {activeTab === 'QR Gate Pass' && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
          <QrCode className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-sm font-semibold text-gray-700 mb-2">QR Gate Pass</p>
          {izinAktif ? (
            <div className="space-y-3">
              <div className="bg-gray-100 rounded-xl p-8 font-mono text-lg font-bold text-gray-800 tracking-widest">
                IZIN-{izinAktif.id.slice(-8).toUpperCase()}
              </div>
              <p className="text-xs text-gray-500">Tunjukkan kode ini ke musyrif / petugas pintu gerbang</p>
              <p className="text-xs text-gray-400">Berlaku hingga: {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(izinAktif.tanggalSelesai))}</p>
              <button
                onClick={() => navigator.clipboard?.writeText(`IZIN-${izinAktif.id.slice(-8).toUpperCase()}`)}
                className="text-xs text-emerald-600 hover:underline"
              >
                Salin Kode
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2 text-amber-600 bg-amber-50 rounded-lg px-4 py-2.5">
                <Clock className="w-4 h-4" />
                <p className="text-sm font-medium">Tidak ada gate pass aktif</p>
              </div>
              <p className="text-xs text-gray-400">
                Gate pass QR akan tersedia setelah izin disetujui
              </p>
              <span className="inline-block text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                D5 Boarding P1 — Segera
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
