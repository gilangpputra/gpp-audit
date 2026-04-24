import { useState, useMemo } from 'react'
import { db, formatRupiah } from '@shared/index'
import type { ResepProduksi, KomponenResep, SatuanBahan } from '@shared/types'
import { useCommerceStore } from '../../../store/commerceStore'
import { Plus, ChevronRight, X, Edit2 } from 'lucide-react'

type FilterAktif = 'SEMUA' | 'AKTIF' | 'NONAKTIF'

export function ResepProduksiPage() {
  const { addResepProduksi, updateResepProduksi } = useCommerceStore()
  const [filter, setFilter] = useState<FilterAktif>('SEMUA')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState<ResepProduksi | null>(null)
  const [, forceUpdate] = useState(0)
  const rerender = () => forceUpdate(n => n + 1)

  const filteredResep = useMemo(() => {
    return db.resepProduksi.filter(r =>
      filter === 'SEMUA' ? true : filter === 'AKTIF' ? r.isAktif : !r.isAktif
    )
  }, [filter, db.resepProduksi.length])

  const selected = selectedId ? db.resepProduksi.find(r => r.id === selectedId) : null

  function handleEdit(resep: ResepProduksi) { setEditTarget(resep); setShowModal(true) }
  function handleNew() { setEditTarget(null); setShowModal(true) }
  function handleDeactivate(resep: ResepProduksi) {
    updateResepProduksi(resep.id, { isAktif: !resep.isAktif })
    rerender()
  }

  return (
    <div className="flex gap-4 h-full">
      {/* Panel Kiri */}
      <div className="w-[40%] flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Resep Produksi</h2>
            <p className="text-xs text-gray-500 mt-0.5">Kelola resep untuk bakery dan FC</p>
          </div>
          <button onClick={handleNew}
            className="flex items-center gap-1.5 bg-primary text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-primary/90">
            <Plus className="w-4 h-4" /> Buat Resep
          </button>
        </div>

        <div className="flex gap-2">
          {(['SEMUA', 'AKTIF', 'NONAKTIF'] as FilterAktif[]).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                filter === f ? 'bg-primary text-white border-primary' : 'text-gray-600 border-gray-200 hover:border-gray-400'
              }`}>{f}</button>
          ))}
        </div>

        <div className="space-y-2 overflow-y-auto flex-1">
          {filteredResep.map(resep => (
            <div key={resep.id} onClick={() => setSelectedId(resep.id)}
              className={`p-3 rounded-xl border cursor-pointer transition-colors ${
                selectedId === resep.id ? 'border-primary bg-primary-50' : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-sm text-gray-900">{resep.namaProduk}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{resep.komponenBahan.length} komponen · v{resep.versi}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-gray-800">{formatRupiah(resep.hppPerUnit)}</p>
                  <p className="text-xs text-gray-400">HPP/unit</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  resep.isAktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>{resep.isAktif ? 'Aktif' : 'Nonaktif'}</span>
                <span className="text-xs text-gray-400">Hasil {resep.hasilPerBatch} pcs/batch</span>
              </div>
            </div>
          ))}
          {filteredResep.length === 0 && (
            <div className="text-center py-12 text-gray-400 text-sm">Belum ada resep</div>
          )}
        </div>
      </div>

      {/* Panel Kanan */}
      <div className="flex-1 border border-gray-200 rounded-xl overflow-hidden flex flex-col">
        {!selected ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-2">
            <ChevronRight className="w-8 h-8" />
            <p className="text-sm">Pilih resep untuk lihat detail</p>
          </div>
        ) : (
          <>
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{selected.namaProduk}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Versi {selected.versi} · Hasil {selected.hasilPerBatch} pcs/batch
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    selected.isAktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>{selected.isAktif ? 'Aktif' : 'Nonaktif'}</span>
                  <button onClick={() => handleEdit(selected)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1 border border-gray-300 rounded-lg hover:bg-white">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                  <button onClick={() => handleDeactivate(selected)}
                    className="text-xs px-2.5 py-1 border border-gray-300 rounded-lg hover:bg-white text-gray-600">
                    {selected.isAktif ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </div>
              <div className="mt-2 flex gap-4">
                <div className="text-center bg-white rounded-lg px-3 py-2 border border-gray-200">
                  <p className="text-xs text-gray-500">HPP per Unit</p>
                  <p className="font-bold text-primary text-sm">{formatRupiah(selected.hppPerUnit)}</p>
                </div>
                <div className="text-center bg-white rounded-lg px-3 py-2 border border-gray-200">
                  <p className="text-xs text-gray-500">HPP per Batch</p>
                  <p className="font-bold text-gray-800 text-sm">{formatRupiah(selected.hppPerUnit * selected.hasilPerBatch)}</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Komponen Bahan</h4>
              <table className="w-full text-sm border border-gray-200 rounded-xl overflow-hidden">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Bahan</th>
                    <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Jumlah</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Satuan</th>
                    <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Harga/Sat</th>
                    <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Subtotal HPP</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.komponenBahan.map((k, i) => {
                    const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)
                    const subtotal = k.jumlah * (bahan?.hargaBeli ?? 0)
                    return (
                      <tr key={i} className="border-b border-gray-100">
                        <td className="px-3 py-2 font-medium text-gray-900">{k.namaBahan}</td>
                        <td className="px-3 py-2 text-right text-gray-700">{k.jumlah}</td>
                        <td className="px-3 py-2 text-gray-500 text-xs">{k.satuan}</td>
                        <td className="px-3 py-2 text-right text-gray-500 text-xs">{bahan ? formatRupiah(bahan.hargaBeli) : '-'}</td>
                        <td className="px-3 py-2 text-right font-semibold text-gray-800">{formatRupiah(subtotal)}</td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot className="bg-gray-50 border-t border-gray-200">
                  <tr>
                    <td colSpan={4} className="px-3 py-2 text-sm font-semibold text-gray-700 text-right">Total HPP Batch</td>
                    <td className="px-3 py-2 text-right font-bold text-primary">
                      {formatRupiah(selected.komponenBahan.reduce((sum, k) => {
                        const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)
                        return sum + k.jumlah * (bahan?.hargaBeli ?? 0)
                      }, 0))}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={4} className="px-3 py-2 text-xs font-semibold text-gray-500 text-right">HPP per Unit (÷ {selected.hasilPerBatch})</td>
                    <td className="px-3 py-2 text-right font-bold text-green-700 text-sm">
                      {formatRupiah(selected.hppPerUnit)}
                    </td>
                  </tr>
                </tfoot>
              </table>
              {selected.catatan && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
                  <span className="font-medium">Catatan:</span> {selected.catatan}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {showModal && (
        <ResepFormModal
          editTarget={editTarget}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); rerender() }}
          onAdd={addResepProduksi}
          onUpdate={updateResepProduksi}
        />
      )}
    </div>
  )
}

function ResepFormModal({ editTarget, onClose, onSaved, onAdd, onUpdate }: {
  editTarget: ResepProduksi | null
  onClose: () => void
  onSaved: () => void
  onAdd: (data: Omit<ResepProduksi, 'id' | 'createdAt' | 'updatedAt'>) => void
  onUpdate: (id: string, data: Partial<ResepProduksi>) => void
}) {
  const produkAktif = db.produk.filter(p => p.aktif)
  const bahanAktif = db.bahanBaku.filter(b => b.status === 'AKTIF')

  const [produkId, setProdukId] = useState(editTarget?.produkId ?? (produkAktif[0]?.id ?? ''))
  const [hasilPerBatch, setHasilPerBatch] = useState(editTarget?.hasilPerBatch ?? 1)
  const [catatan, setCatatan] = useState(editTarget?.catatan ?? '')
  const [komponen, setKomponen] = useState<KomponenResep[]>(
    editTarget?.komponenBahan ?? []
  )

  function addKomponen() {
    const firstBahan = bahanAktif[0]
    if (!firstBahan) return
    setKomponen(prev => [...prev, {
      bahanBakuId: firstBahan.id,
      namaBahan: firstBahan.nama,
      jumlah: 1,
      satuan: firstBahan.satuan,
    }])
  }

  function removeKomponen(idx: number) {
    setKomponen(prev => prev.filter((_, i) => i !== idx))
  }

  function updateKomponen(idx: number, bahanBakuId: string, jumlah: number) {
    const bahan = db.bahanBaku.find(b => b.id === bahanBakuId)
    if (!bahan) return
    setKomponen(prev => prev.map((k, i) => i === idx
      ? { bahanBakuId, namaBahan: bahan.nama, jumlah, satuan: bahan.satuan }
      : k
    ))
  }

  const hppPreview = komponen.reduce((sum, k) => {
    const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)
    return sum + k.jumlah * (bahan?.hargaBeli ?? 0)
  }, 0)
  const hppPerUnit = hasilPerBatch > 0 ? Math.round(hppPreview / hasilPerBatch) : 0

  const selectedProduk = db.produk.find(p => p.id === produkId)

  function handleSubmit() {
    if (!produkId) return
    const payload = {
      produkId, namaProduk: selectedProduk?.nama ?? '',
      komponenBahan: komponen, hasilPerBatch,
      hppPerUnit, versi: editTarget ? editTarget.versi : 1,
      isAktif: editTarget?.isAktif ?? true, catatan: catatan || undefined,
      createdBy: 'staf-001',
    }
    if (editTarget) {
      onUpdate(editTarget.id, payload)
    } else {
      onAdd(payload)
    }
    onSaved()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-xl shadow-xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">{editTarget ? 'Edit Resep' : 'Buat Resep Baru'}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Produk</label>
            <select value={produkId} onChange={e => setProdukId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              {produkAktif.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Hasil per Batch (pcs)</label>
            <input type="number" min="1" value={hasilPerBatch}
              onChange={e => setHasilPerBatch(Math.max(1, Number(e.target.value)))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-gray-600">Komponen Bahan</label>
              <button onClick={addKomponen}
                className="flex items-center gap-1 text-xs text-primary hover:underline">
                <Plus className="w-3 h-3" /> Tambah Bahan
              </button>
            </div>
            <div className="space-y-2">
              {komponen.map((k, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <select value={k.bahanBakuId}
                    onChange={e => updateKomponen(idx, e.target.value, k.jumlah)}
                    className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                    {bahanAktif.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}
                  </select>
                  <input type="number" min="0.01" step="0.01" value={k.jumlah}
                    onChange={e => updateKomponen(idx, k.bahanBakuId, Number(e.target.value))}
                    className="w-20 border border-gray-200 rounded-lg px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  <span className="text-xs text-gray-500 w-12">{k.satuan as SatuanBahan}</span>
                  <button onClick={() => removeKomponen(idx)} className="text-red-400 hover:text-red-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {komponen.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-2">Belum ada komponen bahan</p>
              )}
            </div>
          </div>

          <div className="bg-primary-50 border border-primary-200 rounded-lg p-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Total HPP per Batch</span>
              <span className="font-semibold">{formatRupiah(hppPreview)}</span>
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-gray-600">HPP per Unit (÷ {hasilPerBatch})</span>
              <span className="font-bold text-primary">{formatRupiah(hppPerUnit)}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Catatan (opsional)</label>
            <textarea value={catatan} onChange={e => setCatatan(e.target.value)} rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        </div>
        <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
          <button onClick={handleSubmit} disabled={!produkId || komponen.length === 0}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">Simpan</button>
        </div>
      </div>
    </div>
  )
}
