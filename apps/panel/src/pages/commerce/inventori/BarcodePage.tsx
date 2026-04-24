import { useState } from 'react'
import { db, persistDb } from '@shared/index'
import { Barcode, X, RefreshCw, Search } from 'lucide-react'

function generateBarcodeDummy(): string {
  return '899' + String(Math.floor(Math.random() * 10000000000)).padStart(10, '0')
}

function SetBarcodeModal({ produkId, currentBarcode, onClose, onSave }: {
  produkId: string
  currentBarcode: string
  onClose: () => void
  onSave: (barcode: string) => void
}) {
  const [value, setValue] = useState(currentBarcode)

  const isDuplicate = value.trim() !== '' &&
    value.trim() !== currentBarcode &&
    db.produk.some(p => p.id !== produkId && p.barcode === value.trim())

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm z-10">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900 text-sm">Set Barcode Produk</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
        </div>
        <div className="px-5 py-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Kode Barcode</label>
            <div className="flex gap-2">
              <input
                value={value}
                onChange={e => setValue(e.target.value)}
                placeholder="Ketik kode barcode..."
                className={`flex-1 border rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-400 ${isDuplicate ? 'border-red-300' : 'border-gray-300'}`}
              />
              <button
                type="button"
                title="Simulasi Scan — generate otomatis"
                onClick={() => setValue(generateBarcodeDummy())}
                className="border border-gray-300 rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-50 transition-colors">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            {isDuplicate && (
              <p className="text-xs text-red-600 mt-1">Barcode sudah digunakan produk lain</p>
            )}
            <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
              <RefreshCw className="w-3 h-3" /> Klik ikon refresh untuk Simulasi Scan (generate otomatis)
            </p>
          </div>

          {value.trim() && !isDuplicate && (
            <div className="bg-gray-50 rounded-xl p-3 text-center space-y-1">
              <p className="text-xs text-gray-500">Preview Barcode</p>
              <p className="font-mono text-sm font-bold text-gray-900 tracking-widest">{value.trim()}</p>
              <p className="text-xs text-gray-400">Simulasi — bukan gambar barcode nyata</p>
            </div>
          )}
        </div>
        <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
          <button
            onClick={() => onSave(value.trim())}
            disabled={!value.trim() || isDuplicate}
            className="px-4 py-2 text-sm font-semibold bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors">
            Simpan
          </button>
        </div>
      </div>
    </div>
  )
}

export function BarcodePage() {
  const [search, setSearch]           = useState('')
  const [modalProdukId, setModalProdukId] = useState<string | null>(null)
  const [, forceUpdate]               = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  const list = db.produk.filter(p =>
    p.aktif &&
    (p.nama.toLowerCase().includes(search.toLowerCase()) ||
     (p.barcode ?? '').includes(search))
  )

  const modalProduk = modalProdukId ? db.produk.find(p => p.id === modalProdukId) : null

  function handleSave(barcode: string) {
    const idx = db.produk.findIndex(p => p.id === modalProdukId)
    if (idx !== -1) {
      db.produk[idx] = { ...db.produk[idx], barcode: barcode || undefined }
      persistDb()
    }
    setModalProdukId(null)
    refresh()
  }

  const withBarcode    = list.filter(p => p.barcode).length
  const withoutBarcode = list.filter(p => !p.barcode).length

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-gray-900">Barcode Management</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Kelola kode barcode produk untuk scan di POS &nbsp;·&nbsp;
          <span className="text-green-600 font-medium">{withBarcode} sudah diset</span> &nbsp;·&nbsp;
          <span className="text-amber-600 font-medium">{withoutBarcode} belum</span>
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Cari nama produk atau kode barcode..."
          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
        />
      </div>

      <div className="border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-2.5 text-gray-500 font-semibold">Produk</th>
              <th className="text-left px-4 py-2.5 text-gray-500 font-semibold">Outlet</th>
              <th className="text-left px-4 py-2.5 text-gray-500 font-semibold">Barcode</th>
              <th className="px-4 py-2.5 text-center text-gray-500 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map(p => {
              const outlet = db.outlet.find(o => o.id === p.outlet_id)
              return (
                <tr key={p.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-gray-900">{p.nama}</p>
                    <p className="text-gray-400">{p.kategori}</p>
                  </td>
                  <td className="px-4 py-2.5 text-gray-600">{outlet?.nama ?? '-'}</td>
                  <td className="px-4 py-2.5">
                    {p.barcode ? (
                      <span className="font-mono bg-gray-100 text-gray-800 px-2 py-0.5 rounded text-xs tracking-wider">
                        {p.barcode}
                      </span>
                    ) : (
                      <span className="text-gray-400 italic">Belum diset</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <button
                      onClick={() => setModalProdukId(p.id)}
                      className="inline-flex items-center gap-1 text-xs text-primary-600 border border-primary-200 px-2.5 py-1 rounded-lg hover:bg-primary-50 transition-colors">
                      <Barcode className="w-3.5 h-3.5" />
                      {p.barcode ? 'Ubah' : 'Set'}
                    </button>
                  </td>
                </tr>
              )
            })}
            {list.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">Tidak ada produk ditemukan</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modalProduk && (
        <SetBarcodeModal
          produkId={modalProduk.id}
          currentBarcode={modalProduk.barcode ?? ''}
          onClose={() => setModalProdukId(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
