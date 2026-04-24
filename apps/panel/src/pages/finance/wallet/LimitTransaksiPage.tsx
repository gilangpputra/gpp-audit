import { useState } from 'react'
import { Plus, X, ShieldAlert } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { LimitWallet, MasterSantri } from '@shared/types'

function SetLimitModal({
  santri,
  existing,
  onClose,
  onSuccess,
}: {
  santri: MasterSantri
  existing?: LimitWallet
  onClose: () => void
  onSuccess: () => void
}) {
  const [limitHarian, setHarian]       = useState<string>(existing?.limitHarian?.toString() ?? '')
  const [limitPerTrx, setPerTrx]       = useState<string>(existing?.limitPerTransaksi?.toString() ?? '')
  const [berlakuMulai, setMulai]       = useState(existing?.berlakuMulai ?? new Date().toISOString().slice(0, 10))
  const [catatan, setCatatan]          = useState(existing?.catatan ?? '')
  const [error, setError]              = useState('')

  function handleSimpan() {
    setError('')
    const harian = limitHarian ? Number(limitHarian) : undefined
    const perTrx  = limitPerTrx  ? Number(limitPerTrx)  : undefined
    if (!harian && !perTrx) { setError('Isi minimal satu limit'); return }

    if (existing) {
      // Update in-place
      const idx = db.limitWallet.findIndex(l => l.id === existing.id)
      if (idx !== -1) {
        db.limitWallet[idx] = { ...db.limitWallet[idx], limitHarian: harian, limitPerTransaksi: perTrx, berlakuMulai, catatan: catatan || undefined }
      }
    } else {
      db.limitWallet.push({
        id: generateId('lw'),
        santriId: santri.id,
        limitHarian: harian,
        limitPerTransaksi: perTrx,
        berlakuMulai,
        catatan: catatan || undefined,
        createdBy: 'staf-003',
        createdAt: new Date().toISOString(),
      })
    }
    persistDb()
    onSuccess()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Set Limit Transaksi</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

        <div className="bg-gray-50 rounded-xl px-3 py-2 text-sm">
          <p className="font-medium text-gray-900">{santri.nama_lengkap}</p>
          <p className="text-xs text-gray-500">NIS {santri.nis} · {santri.kelas}</p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Limit Harian (Rp) — kosong = tidak ada</label>
            <input type="number" min={0} value={limitHarian}
              onChange={e => setHarian(e.target.value)}
              placeholder="Contoh: 100000"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Limit Per Transaksi (Rp) — kosong = tidak ada</label>
            <input type="number" min={0} value={limitPerTrx}
              onChange={e => setPerTrx(e.target.value)}
              placeholder="Contoh: 50000"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Berlaku Mulai</label>
            <input type="date" value={berlakuMulai} onChange={e => setMulai(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Catatan (opsional)</label>
            <input type="text" value={catatan} onChange={e => setCatatan(e.target.value)}
              placeholder="Mis: Permintaan orang tua"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Batal</button>
          <button onClick={handleSimpan} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700">Simpan</button>
        </div>
      </div>
    </div>
  )
}

export function LimitTransaksiPage() {
  const [, forceUpdate]   = useState(0)
  const [modalSantri, setModalSantri]   = useState<MasterSantri | null>(null)
  const [modalExisting, setModalExisting] = useState<LimitWallet | undefined>()

  function openSet(santri: MasterSantri, existing?: LimitWallet) {
    setModalSantri(santri)
    setModalExisting(existing)
  }

  function handleHapus(limitId: string) {
    const idx = db.limitWallet.findIndex(l => l.id === limitId)
    if (idx !== -1) {
      db.limitWallet.splice(idx, 1)
      persistDb()
      forceUpdate(n => n + 1)
    }
  }

  function handleSuccess() {
    setModalSantri(null)
    setModalExisting(undefined)
    forceUpdate(n => n + 1)
  }

  const santriAktif = db.masterSantri.filter(s => s.status === 'AKTIF')

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Limit Transaksi Wallet</h2>
          <p className="text-xs text-gray-500 mt-0.5">Atur batas transaksi harian per santri</p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm text-amber-700">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        Limit yang diatur di sini bersifat informatif. Enforcement aktif saat integrasi dengan sistem POS (D6).
      </div>

      <div className="rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Santri</th>
              <th className="px-4 py-3 text-right">Saldo Wallet</th>
              <th className="px-4 py-3 text-right">Limit Harian</th>
              <th className="px-4 py-3 text-right">Limit/Transaksi</th>
              <th className="px-4 py-3 text-left">Berlaku</th>
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {santriAktif.map(s => {
              const wallet = db.wallet.find(w => w.santri_id === s.id)
              const limit  = db.limitWallet.find(l => l.santriId === s.id)
              return (
                <tr key={s.id} className="bg-white hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{s.nama_lengkap}</p>
                    <p className="text-xs text-gray-400">NIS {s.nis} · {s.kelas}</p>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-700">
                    {wallet ? formatRupiah(wallet.saldo) : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {limit?.limitHarian ? (
                      <span className="font-medium text-orange-700">{formatRupiah(limit.limitHarian)}</span>
                    ) : <span className="text-gray-300 text-xs">Tidak ada</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {limit?.limitPerTransaksi ? (
                      <span className="font-medium text-orange-700">{formatRupiah(limit.limitPerTransaksi)}</span>
                    ) : <span className="text-gray-300 text-xs">Tidak ada</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {limit ? limit.berlakuMulai : '—'}
                    {limit?.catatan && <p className="text-gray-400 truncate max-w-[120px]">{limit.catatan}</p>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => openSet(s, limit)}
                        className="px-2 py-1 text-xs bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100">
                        {limit ? 'Edit' : 'Set Limit'}
                      </button>
                      {limit && (
                        <button onClick={() => handleHapus(limit.id)}
                          className="px-2 py-1 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                          Hapus
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {modalSantri && (
        <SetLimitModal
          santri={modalSantri}
          existing={modalExisting}
          onClose={() => { setModalSantri(null); setModalExisting(undefined) }}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  )
}
