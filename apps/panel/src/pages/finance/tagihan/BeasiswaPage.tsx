import { useState } from 'react'
import { Plus, GraduationCap } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { Beasiswa } from '@shared/types'

const STATUS_BADGE: Record<string, string> = {
  Aktif:    'bg-green-100 text-green-700',
  Nonaktif: 'bg-gray-100 text-gray-500',
}

const TIPE_BADGE: Record<string, string> = {
  Penuh:    'bg-purple-100 text-purple-700',
  Sebagian: 'bg-blue-100 text-blue-700',
}

function TambahBeasiswaModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [santriId, setSantriId]         = useState(db.masterSantri.find(s => s.status === 'AKTIF')?.id ?? '')
  const [jenisId, setJenisId]           = useState(db.jenisTagihan[0]?.id ?? '')
  const [tipe, setTipe]                 = useState<Beasiswa['tipe']>('Penuh')
  const [potongan, setPotongan]         = useState(0)
  const [alasan, setAlasan]             = useState('')
  const [berlakuMulai, setMulai]        = useState(new Date().toISOString().slice(0, 7))
  const [berlakuHingga, setHingga]      = useState('')
  const [error, setError]               = useState('')

  const jenis = db.jenisTagihan.find(j => j.id === jenisId)

  function handleSimpan() {
    if (!alasan.trim()) { setError('Alasan wajib diisi'); return }
    if (tipe === 'Sebagian' && potongan <= 0) { setError('Nominal potongan harus > 0 untuk beasiswa sebagian'); return }

    const nominalPotongan = tipe === 'Penuh' ? (jenis?.nominalDefault ?? 0) : potongan

    db.beasiswa.push({
      id: generateId('bsw'),
      santriId,
      jenisTagihanId: jenisId,
      tipe,
      nominalPotongan,
      alasan: alasan.trim(),
      disetujuiOleh: 'staf-001', // current user — in production from authStore
      berlakuMulai,
      berlakuHingga: berlakuHingga || undefined,
      status: 'Aktif',
      createdAt: new Date().toISOString(),
    })
    persistDb()
    onSuccess()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Tambah Beasiswa / Keringanan</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Santri</label>
            <select value={santriId} onChange={e => setSantriId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
              {db.masterSantri.filter(s => s.status === 'AKTIF').map(s => (
                <option key={s.id} value={s.id}>{s.nama_lengkap} — {s.kelas}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Jenis Tagihan</label>
            <select value={jenisId} onChange={e => setJenisId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
              {db.jenisTagihan.filter(j => j.status === 'Aktif').map(j => (
                <option key={j.id} value={j.id}>{j.nama} — {formatRupiah(j.nominalDefault)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Tipe Beasiswa</label>
            <div className="flex gap-2">
              {(['Penuh', 'Sebagian'] as const).map(t => (
                <button key={t} onClick={() => setTipe(t)}
                  className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors ${
                    tipe === t ? 'border-primary-500 bg-primary-50 text-primary-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          {tipe === 'Sebagian' && (
            <div>
              <label className="block text-xs text-gray-500 mb-1">Nominal Potongan (Rp)</label>
              <input type="number" min={0} value={potongan || ''}
                onChange={e => setPotongan(Number(e.target.value))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                placeholder="0"
              />
              {jenis && potongan > 0 && (
                <p className="text-xs text-gray-400 mt-1">
                  = {Math.round(potongan / jenis.nominalDefault * 100)}% dari {formatRupiah(jenis.nominalDefault)}
                </p>
              )}
            </div>
          )}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Alasan / Dasar Keputusan</label>
            <textarea rows={2} value={alasan} onChange={e => setAlasan(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
              placeholder="Contoh: Santri berprestasi, yatim piatu, keluarga tidak mampu, dll."
            />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Berlaku Mulai</label>
              <input type="month" value={berlakuMulai} onChange={e => setMulai(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Berlaku Hingga (opsional)</label>
              <input type="month" value={berlakuHingga} onChange={e => setHingga(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Batal</button>
          <button onClick={handleSimpan} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700">
            Simpan
          </button>
        </div>
      </div>
    </div>
  )
}

export function BeasiswaPage() {
  const [, forceUpdate]  = useState(0)
  const [selected, setSelected] = useState<Beasiswa | null>(null)
  const [showModal, setShowModal] = useState(false)

  function handleSuccess() {
    forceUpdate(n => n + 1)
    setShowModal(false)
  }

  function toggleStatus(bsw: Beasiswa) {
    bsw.status = bsw.status === 'Aktif' ? 'Nonaktif' : 'Aktif'
    persistDb()
    forceUpdate(n => n + 1)
  }

  const list = db.beasiswa
  const detailSantri = selected ? db.masterSantri.find(s => s.id === selected.santriId) : null
  const detailJenis  = selected ? db.jenisTagihan.find(j => j.id === selected.jenisTagihanId) : null
  const detailDisetujui = selected ? db.staf.find(s => s.id === selected.disetujuiOleh) : null

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Beasiswa & Keringanan</h2>
          <p className="text-xs text-gray-500 mt-0.5">{list.length} keringanan terdaftar</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Beasiswa
        </button>
      </div>

      <div className="flex gap-4" style={{ minHeight: '420px' }}>
        {/* List */}
        <div className="w-80 shrink-0 space-y-2 overflow-y-auto">
          {list.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm bg-gray-50 rounded-xl">
              Belum ada beasiswa terdaftar.
            </div>
          ) : list.map(bsw => {
            const santri = db.masterSantri.find(s => s.id === bsw.santriId)
            const jenis  = db.jenisTagihan.find(j => j.id === bsw.jenisTagihanId)
            const isActive = selected?.id === bsw.id
            return (
              <button key={bsw.id} onClick={() => setSelected(bsw)}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  isActive ? 'border-primary-300 bg-primary-50' : 'border-gray-100 bg-white hover:bg-gray-50'
                }`}>
                <div className="flex items-center gap-2 mb-1">
                  <GraduationCap className="w-4 h-4 text-primary-500 shrink-0" />
                  <span className="text-sm font-medium text-gray-900 truncate">{santri?.nama_lengkap ?? '—'}</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${TIPE_BADGE[bsw.tipe]}`}>{bsw.tipe}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[bsw.status]}`}>{bsw.status}</span>
                  <span className="text-xs text-gray-500">{jenis?.nama ?? '—'}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 truncate">{formatRupiah(bsw.nominalPotongan)}/bulan</p>
              </button>
            )
          })}
        </div>

        {/* Detail */}
        <div className="flex-1 bg-gray-50 rounded-2xl p-5">
          {!selected ? (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
              Pilih beasiswa di sebelah kiri untuk melihat detail.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{detailSantri?.nama_lengkap ?? '—'}</h3>
                  <p className="text-xs text-gray-500">NIS {detailSantri?.nis} · {detailSantri?.kelas} · {detailSantri?.lembaga_id}</p>
                </div>
                <button onClick={() => toggleStatus(selected)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    selected.status === 'Aktif'
                      ? 'bg-red-50 text-red-600 hover:bg-red-100'
                      : 'bg-green-50 text-green-600 hover:bg-green-100'
                  }`}>
                  {selected.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Jenis Tagihan', detailJenis?.nama ?? '—'],
                  ['Tipe', selected.tipe],
                  ['Nominal Potongan', formatRupiah(selected.nominalPotongan)],
                  ['Status', selected.status],
                  ['Berlaku Mulai', selected.berlakuMulai],
                  ['Berlaku Hingga', selected.berlakuHingga ?? 'Permanen'],
                  ['Disetujui Oleh', detailDisetujui?.nama ?? selected.disetujuiOleh],
                  ['Tanggal Input', new Date(selected.createdAt).toLocaleDateString('id-ID')],
                ].map(([label, val]) => (
                  <div key={label}>
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="font-medium text-gray-900">{val}</p>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1">Alasan / Dasar Keputusan</p>
                <p className="text-sm text-gray-700 bg-white border border-gray-100 rounded-xl px-3 py-2">
                  {selected.alasan}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <TambahBeasiswaModal onClose={() => setShowModal(false)} onSuccess={handleSuccess} />
      )}
    </div>
  )
}
