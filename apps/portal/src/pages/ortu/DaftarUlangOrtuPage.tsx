import { useState, useMemo } from 'react'
import { FileCheck, CheckCircle } from 'lucide-react'
import { db, persistDb } from '@shared/index'
import type { MasterSantri } from '@shared/types'
import { useAuthOrtu } from '../../store/authOrtuStore'

// ─── helpers ──────────────────────────────────────────────────────────────────

export function fase2Lengkap(s: MasterSantri) {
  return !!(s.foto && s.akta_kelahiran && s.kartu_keluarga)
}

const HUBUNGAN_OPTS = ['Paman', 'Bibi', 'Kakek', 'Nenek', 'Kakak', 'Abang', 'Saudara', 'Tetangga', 'Lainnya']

function parseDataWali(raw?: string) {
  if (!raw) return { nama: '', hubungan: '', noHp: '' }
  const match = raw.match(/^(.+?)\s*\((.+?)\)\s*[—\-]+\s*(.+)$/)
  if (match) return { nama: match[1].trim(), hubungan: match[2].trim(), noHp: match[3].trim() }
  return { nama: raw, hubungan: '', noHp: '' }
}

function formatDataWali(nama: string, hubungan: string, noHp: string) {
  if (!nama.trim()) return ''
  return `${nama.trim()}${hubungan ? ` (${hubungan})` : ''} — ${noHp.trim()}`
}

// ─── sub-components ───────────────────────────────────────────────────────────

function StatusItem({ label, value, optional }: { label: string; value?: string; optional?: boolean }) {
  const filled = !!value
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-700">{label}</span>
      {filled ? (
        <span className="flex items-center gap-1 text-xs font-semibold text-green-600">
          <CheckCircle className="w-3.5 h-3.5" /> Ada
        </span>
      ) : optional ? (
        <span className="text-xs text-gray-400">— Opsional</span>
      ) : (
        <span className="text-xs font-semibold text-amber-600">⚠ Belum</span>
      )}
    </div>
  )
}

const inputCls = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500'

function WaliFields({
  nama, hubungan, noHp,
  onNama, onHubungan, onNoHp,
}: {
  nama: string; hubungan: string; noHp: string
  onNama: (v: string) => void
  onHubungan: (v: string) => void
  onNoHp: (v: string) => void
}) {
  const preview = formatDataWali(nama, hubungan, noHp)
  return (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Nama Wali</label>
        <input className={inputCls} value={nama} placeholder="Contoh: Ustaz Hasan"
          onChange={e => onNama(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Hubungan</label>
          <select className={inputCls} value={hubungan} onChange={e => onHubungan(e.target.value)}>
            <option value="">— pilih —</option>
            {HUBUNGAN_OPTS.map(h => <option key={h} value={h}>{h}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">No. HP Wali</label>
          <input className={inputCls} value={noHp} placeholder="0812xxxxx"
            onChange={e => onNoHp(e.target.value)} />
        </div>
      </div>
      {preview && (
        <p className="text-xs text-gray-400 bg-gray-50 rounded px-2 py-1">
          Akan disimpan sebagai: <span className="font-medium text-gray-600">{preview}</span>
        </p>
      )}
    </div>
  )
}

// ─── main page ────────────────────────────────────────────────────────────────

export function DaftarUlangOrtuPage() {
  const { session } = useAuthOrtu()
  const akun = session!.akun

  const defaultId = useMemo(() => {
    const belum = akun.santriIds.find(id => {
      const s = db.masterSantri.find(x => x.id === id)
      return s && !fase2Lengkap(s)
    })
    return belum ?? akun.santriIds[0] ?? ''
  }, [akun.santriIds])

  const [activeSantriId, setActiveSantriId] = useState(defaultId)
  const [foto,         setFoto]         = useState('')
  const [akta,         setAkta]         = useState('')
  const [kk,           setKk]           = useState('')
  const [waliNama,     setWaliNama]     = useState('')
  const [waliHubungan, setWaliHubungan] = useState('')
  const [waliNoHp,     setWaliNoHp]     = useState('')
  const [saved,        setSaved]        = useState(false)

  const santri = useMemo(
    () => db.masterSantri.find(s => s.id === activeSantriId),
    [activeSantriId, saved]
  )

  const handleSwitchSantri = (id: string) => {
    setActiveSantriId(id)
    setFoto(''); setAkta(''); setKk('')
    setWaliNama(''); setWaliHubungan(''); setWaliNoHp('')
    setSaved(false)
  }

  if (!santri) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 text-sm text-red-700">
        Data santri tidak ditemukan. Hubungi administrasi.
      </div>
    )
  }

  const sudahLengkap  = fase2Lengkap(santri)
  const waliFormatted = formatDataWali(waliNama, waliHubungan, waliNoHp)
  const canSave       = !!(foto.trim() || akta.trim() || kk.trim())

  const handleSave = () => {
    const idx = db.masterSantri.findIndex(s => s.id === activeSantriId)
    if (idx === -1) return
    if (foto.trim())         db.masterSantri[idx].foto           = foto.trim()
    if (akta.trim())         db.masterSantri[idx].akta_kelahiran = akta.trim()
    if (kk.trim())           db.masterSantri[idx].kartu_keluarga = kk.trim()
    if (waliFormatted)       db.masterSantri[idx].data_wali      = waliFormatted
    persistDb()
    setFoto(''); setAkta(''); setKk('')
    setWaliNama(''); setWaliHubungan(''); setWaliNoHp('')
    setSaved(s => !s)
  }

  // Pre-populate wali fields from existing data when entering update-only mode
  const existingWali = parseDataWali(santri.data_wali)
  const handleSaveWali = () => {
    if (!waliFormatted) return
    const idx = db.masterSantri.findIndex(s => s.id === activeSantriId)
    if (idx === -1) return
    db.masterSantri[idx].data_wali = waliFormatted
    persistDb()
    setWaliNama(''); setWaliHubungan(''); setWaliNoHp('')
    setSaved(s => !s)
  }

  return (
    <div className="max-w-xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <FileCheck className="w-5 h-5 text-primary-600" />
          <h1 className="text-xl font-bold text-gray-900">Daftar Ulang &amp; Kelengkapan Berkas</h1>
        </div>
        <p className="text-sm text-gray-500">
          Lengkapi dokumen berikut untuk menyelesaikan proses pendaftaran.
        </p>
      </div>

      {/* Demo badge */}
      <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
        <span className="text-xs font-bold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">Demo</span>
        <p className="text-xs text-blue-700">
          Perubahan tersimpan di sesi ini. Data akan tersinkronisasi ke sistem pesantren setelah integrasi server aktif.
        </p>
      </div>

      {/* Selector santri */}
      {akun.santriIds.length > 1 && (
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Santri</label>
          <select value={activeSantriId} onChange={e => handleSwitchSantri(e.target.value)}
            className={inputCls}>
            {akun.santriIds.map(id => {
              const s = db.masterSantri.find(x => x.id === id)
              const label = s ? `${s.nama_lengkap} (${s.nis})` : id
              const flag  = s && !fase2Lengkap(s) ? ' — ⚠ belum lengkap' : ''
              return <option key={id} value={id}>{label}{flag}</option>
            })}
          </select>
        </div>
      )}

      {/* Status kelengkapan */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Status Kelengkapan</p>
        <StatusItem label="Foto Formal"    value={santri.foto} />
        <StatusItem label="Akta Kelahiran" value={santri.akta_kelahiran} />
        <StatusItem label="Kartu Keluarga" value={santri.kartu_keluarga} />
        <StatusItem label="Data Wali"      value={santri.data_wali} optional />
      </div>

      {/* Banner sukses */}
      {sudahLengkap && (
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
          <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-800">Semua dokumen sudah lengkap. Terima kasih!</p>
            <p className="text-xs text-green-600 mt-0.5">Data Wali bersifat opsional dan dapat diperbarui kapan saja.</p>
          </div>
        </div>
      )}

      {/* Form upload dokumen (jika belum lengkap) */}
      {!sudahLengkap && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Upload Dokumen</p>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Foto Formal {!santri.foto && <span className="text-red-500">*</span>}
            </label>
            <input className={inputCls} value={foto} onChange={e => setFoto(e.target.value)}
              placeholder="Nama file atau URL foto" />
            <p className="text-[11px] text-gray-400 mt-1">
              Demo — upload file tersedia setelah sistem terhubung ke server
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Akta Kelahiran {!santri.akta_kelahiran && <span className="text-red-500">*</span>}
            </label>
            <input className={inputCls} value={akta} onChange={e => setAkta(e.target.value)}
              placeholder="Nama file akta" />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Kartu Keluarga {!santri.kartu_keluarga && <span className="text-red-500">*</span>}
            </label>
            <input className={inputCls} value={kk} onChange={e => setKk(e.target.value)}
              placeholder="Nama file KK" />
          </div>

          <div className="pt-1 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-600 mb-3">
              Data Wali <span className="text-gray-400 font-normal">(Opsional — isi jika wali bukan orang tua kandung)</span>
            </p>
            <WaliFields nama={waliNama} hubungan={waliHubungan} noHp={waliNoHp}
              onNama={setWaliNama} onHubungan={setWaliHubungan} onNoHp={setWaliNoHp} />
          </div>

          <button onClick={handleSave} disabled={!canSave}
            className="w-full py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            Simpan Berkas
          </button>
        </div>
      )}

      {/* Update data wali (selalu tampil agar bisa diubah kapan saja) */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-4">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Update Data Wali</p>
          {santri.data_wali && (
            <p className="text-xs text-gray-500 mt-1">
              Saat ini: <span className="font-medium text-gray-700">{santri.data_wali}</span>
            </p>
          )}
        </div>
        <WaliFields
          nama={waliNama || (sudahLengkap ? existingWali.nama : '')}
          hubungan={waliHubungan || (sudahLengkap ? existingWali.hubungan : '')}
          noHp={waliNoHp || (sudahLengkap ? existingWali.noHp : '')}
          onNama={setWaliNama} onHubungan={setWaliHubungan} onNoHp={setWaliNoHp}
        />
        <button onClick={handleSaveWali} disabled={!waliFormatted}
          className="px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          Simpan Data Wali
        </button>
      </div>
    </div>
  )
}
