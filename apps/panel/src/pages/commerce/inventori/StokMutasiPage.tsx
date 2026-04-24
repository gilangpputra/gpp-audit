import { useState } from 'react'
import { Package, AlertTriangle, Plus, ChevronRight } from 'lucide-react'
import { db, generateId, persistDb, formatTanggal } from '@shared/index'
import type { MutasiStok, JenisMutasiStok } from '@shared/types'

type StokStatus = 'Aman' | 'Kritis' | 'Habis'

function getStokStatus(stok: number, stokMinimum = 0): StokStatus {
  if (stok === 0) return 'Habis'
  if (stok <= stokMinimum) return 'Kritis'
  return 'Aman'
}

function StokBadge({ status }: { status: StokStatus }) {
  const cls = {
    Aman:   'bg-green-100 text-green-700',
    Kritis: 'bg-amber-100 text-amber-700',
    Habis:  'bg-red-100 text-red-600',
  }[status]
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {status === 'Kritis' && <AlertTriangle className="w-3 h-3" />}
      {status}
    </span>
  )
}

function JenisBadge({ jenis }: { jenis: JenisMutasiStok }) {
  const map = {
    MASUK:       'bg-green-100 text-green-700',
    KELUAR:      'bg-red-100 text-red-600',
    PENYESUAIAN: 'bg-blue-100 text-blue-700',
  }
  const label = { MASUK: '+ Masuk', KELUAR: '− Keluar', PENYESUAIAN: '⇄ Sesuai' }
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${map[jenis]}`}>
      {label[jenis]}
    </span>
  )
}

interface CatatMutasiModalProps {
  produkId: string
  produkNama: string
  stokSaat: number
  outletId: string
  onClose: () => void
}

function CatatMutasiModal({ produkId, produkNama, stokSaat, outletId, onClose }: CatatMutasiModalProps) {
  const [jenis, setJenis]           = useState<JenisMutasiStok>('MASUK')
  const [jumlah, setJumlah]         = useState('')
  const [keterangan, setKeterangan] = useState('')
  const [error, setError]           = useState('')

  function handleSimpan() {
    const qty = parseInt(jumlah, 10)
    if (!qty || qty <= 0) { setError('Jumlah harus lebih dari 0.'); return }
    if (!keterangan.trim()) { setError('Keterangan wajib diisi.'); return }
    if (jenis === 'KELUAR' && qty > stokSaat) {
      setError(`Stok tidak cukup. Stok saat ini: ${stokSaat}.`)
      return
    }
    const stokSesudah = jenis === 'MASUK'
      ? stokSaat + qty
      : jenis === 'KELUAR'
        ? stokSaat - qty
        : qty // PENYESUAIAN: stokSesudah = jumlah yang diisi
    if (stokSesudah < 0) { setError('Hasil stok tidak boleh negatif.'); return }

    const entry: MutasiStok = {
      id: generateId('ms'),
      produkId,
      outletId,
      jenis,
      jumlah: jenis === 'PENYESUAIAN' ? Math.abs(qty - stokSaat) : qty,
      stokSebelum: stokSaat,
      stokSesudah,
      keterangan: keterangan.trim(),
      dicatatOleh: 'staf-001',
      tanggal: new Date().toISOString(),
    }
    db.mutasiStok.push(entry)
    const p = db.produk.find(x => x.id === produkId)
    if (p) p.stok = stokSesudah
    persistDb()
    onClose()
  }

  const jumlahNum = parseInt(jumlah, 10) || 0
  const preview = jenis === 'PENYESUAIAN'
    ? jumlahNum
    : jenis === 'MASUK' ? stokSaat + jumlahNum : stokSaat - jumlahNum

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <h3 className="text-base font-semibold text-gray-900">Catat Mutasi Stok</h3>
        <p className="text-sm text-gray-500">{produkNama} — stok saat ini: <strong>{stokSaat}</strong></p>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Jenis Mutasi</label>
            <select value={jenis} onChange={e => setJenis(e.target.value as JenisMutasiStok)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="MASUK">Masuk (Tambah Stok)</option>
              <option value="KELUAR">Keluar (Kurang Stok)</option>
              <option value="PENYESUAIAN">Penyesuaian (Set ke nilai)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {jenis === 'PENYESUAIAN' ? 'Stok Seharusnya' : 'Jumlah'}
            </label>
            <input type="number" min={0} value={jumlah}
              onChange={e => { setJumlah(e.target.value); setError('') }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="0" />
            {jumlah && (
              <p className="mt-1 text-xs text-gray-400">
                Stok setelah: <strong className={preview < 0 ? 'text-red-600' : 'text-gray-700'}>{preview}</strong>
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan <span className="text-red-500">*</span></label>
            <input type="text" value={keterangan}
              onChange={e => { setKeterangan(e.target.value); setError('') }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Alasan mutasi stok..." />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>

        <div className="flex gap-2 pt-2">
          <button onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
            Batal
          </button>
          <button onClick={handleSimpan}
            disabled={!keterangan.trim()}
            className="flex-1 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-700">
            Simpan
          </button>
        </div>
      </div>
    </div>
  )
}

export function StokMutasiPage() {
  const [selectedOutlet, setSelectedOutlet]     = useState<string>('semua')
  const [selectedProdukId, setSelectedProdukId] = useState<string | null>(null)
  const [showModal, setShowModal]               = useState(false)
  const [, forceUpdate]                         = useState(0)

  const produkList = db.produk.filter(p =>
    p.aktif && (selectedOutlet === 'semua' || p.outlet_id === selectedOutlet)
  )

  const selectedProduk = db.produk.find(p => p.id === selectedProdukId) ?? null

  const riwayat: MutasiStok[] = selectedProdukId
    ? db.mutasiStok
        .filter(m => m.produkId === selectedProdukId)
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    : []

  function handleCloseModal() {
    setShowModal(false)
    forceUpdate(n => n + 1)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Stok & Mutasi</h2>
          <p className="text-xs text-gray-500 mt-0.5">Riwayat mutasi stok dan penyesuaian manual</p>
        </div>
        <select value={selectedOutlet} onChange={e => { setSelectedOutlet(e.target.value); setSelectedProdukId(null) }}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="semua">Semua Outlet</option>
          {db.outlet.map(o => <option key={o.id} value={o.id}>{o.nama}</option>)}
        </select>
      </div>

      <div className="flex gap-4 h-[calc(70vh-80px)] min-h-[400px]">
        {/* Left panel — product list */}
        <div className="w-80 shrink-0 border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
            <p className="text-xs font-medium text-gray-600">{produkList.length} produk</p>
          </div>
          <div className="overflow-y-auto flex-1">
            {produkList.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-sm text-gray-400">Tidak ada produk</div>
            ) : produkList.map(p => {
              const status = getStokStatus(p.stok, p.stok_minimum)
              const outletNama = db.outlet.find(o => o.id === p.outlet_id)?.nama ?? p.outlet_id
              const isSelected = selectedProdukId === p.id
              return (
                <button key={p.id}
                  onClick={() => setSelectedProdukId(p.id)}
                  className={`w-full text-left px-3 py-2.5 border-b border-gray-100 flex items-center justify-between hover:bg-gray-50 transition-colors ${isSelected ? 'bg-primary-50' : ''}`}>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium truncate ${isSelected ? 'text-primary-700' : 'text-gray-900'}`}>{p.nama}</p>
                    <p className="text-xs text-gray-400 truncate">{outletNama}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-2 shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-800">{p.stok}</p>
                      <StokBadge status={status} />
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-primary-500' : 'text-gray-300'}`} />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1 border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          {!selectedProduk ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 text-gray-400">
              <Package className="w-10 h-10 text-gray-300" />
              <p className="text-sm">Pilih produk untuk melihat riwayat mutasi stok</p>
            </div>
          ) : (
            <>
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{selectedProduk.nama}</p>
                  <p className="text-xs text-gray-500">
                    Stok saat ini: <strong>{selectedProduk.stok}</strong> •{' '}
                    <StokBadge status={getStokStatus(selectedProduk.stok, selectedProduk.stok_minimum)} />
                  </p>
                </div>
                <button onClick={() => setShowModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700">
                  <Plus className="w-3.5 h-3.5" />
                  Catat Mutasi
                </button>
              </div>

              <div className="overflow-y-auto flex-1">
                {riwayat.length === 0 ? (
                  <div className="flex items-center justify-center h-32 text-sm text-gray-400">Belum ada riwayat mutasi</div>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-white border-b border-gray-100">
                      <tr className="text-left text-xs text-gray-500">
                        <th className="px-4 py-2.5 font-medium">Tanggal</th>
                        <th className="px-4 py-2.5 font-medium">Jenis</th>
                        <th className="px-4 py-2.5 font-medium text-right">Sebelum</th>
                        <th className="px-4 py-2.5 font-medium text-right">Sesudah</th>
                        <th className="px-4 py-2.5 font-medium">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {riwayat.map(m => (
                        <tr key={m.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{formatTanggal(m.tanggal)}</td>
                          <td className="px-4 py-2.5"><JenisBadge jenis={m.jenis} /></td>
                          <td className="px-4 py-2.5 text-right text-gray-600">{m.stokSebelum}</td>
                          <td className="px-4 py-2.5 text-right font-medium text-gray-900">{m.stokSesudah}</td>
                          <td className="px-4 py-2.5 text-xs text-gray-500 max-w-[200px] truncate">{m.keterangan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {showModal && selectedProduk && (
        <CatatMutasiModal
          produkId={selectedProduk.id}
          produkNama={selectedProduk.nama}
          stokSaat={selectedProduk.stok}
          outletId={selectedProduk.outlet_id}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}
