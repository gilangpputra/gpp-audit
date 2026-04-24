import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { Package, Plus, Trash2, ChevronDown, AlertTriangle } from 'lucide-react'
import type { KondisiBarang } from '@shared/types'

const KONDISI_LABEL: Record<KondisiBarang, { label: string; cls: string }> = {
  BAIK: { label: 'Baik', cls: 'bg-green-50 text-green-700' },
  RUSAK_RINGAN: { label: 'Rusak Ringan', cls: 'bg-amber-50 text-amber-700' },
  RUSAK_BERAT: { label: 'Rusak Berat', cls: 'bg-red-50 text-red-700' },
}

export function InventarisKamarPage() {
  const { upsertInventaris, deleteInventaris, getInventarisByKamar } = useBoardingStore()
  const [selectedKamar, setSelectedKamar] = useState<string>('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ namaBarang: '', jumlah: 1, kondisi: 'BAIK' as KondisiBarang, keterangan: '' })
  const [, forceUpdate] = useState(0)

  const kamarList = db.kamar.filter(k => k.isAktif)
  const inventaris = selectedKamar ? getInventarisByKamar(selectedKamar) : []
  const selectedKamarData = db.kamar.find(k => k.id === selectedKamar)
  const selectedAsrama = selectedKamarData ? db.asrama.find(a => a.id === selectedKamarData.asramaId) : undefined

  function handleSubmit() {
    if (!form.namaBarang || !selectedKamar) return
    upsertInventaris(selectedKamar, form.namaBarang, form.jumlah, form.kondisi, form.keterangan || undefined, 'staf-015')
    setModalOpen(false)
    setForm({ namaBarang: '', jumlah: 1, kondisi: 'BAIK', keterangan: '' })
    forceUpdate(n => n + 1)
  }

  const allInventaris = db.inventarisKamar
  const rusak = allInventaris.filter(i => i.kondisi !== 'BAIK')

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Inventaris Kamar</h1>
        <p className="text-sm text-gray-500">{allInventaris.length} item total · {rusak.length} perlu perhatian</p>
      </div>

      {/* Alert rusak */}
      {rusak.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
          <div className="text-sm text-amber-800">
            <strong>{rusak.length} item</strong> dalam kondisi rusak.
            {' '}{rusak.filter(i => i.kondisi === 'RUSAK_BERAT').length} rusak berat memerlukan penggantian segera.
          </div>
        </div>
      )}

      {/* Pilih Kamar */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <select value={selectedKamar} onChange={e => setSelectedKamar(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm bg-white min-w-52">
            <option value="">-- Pilih Kamar --</option>
            {kamarList.map(k => {
              const a = db.asrama.find(as => as.id === k.asramaId)
              return <option key={k.id} value={k.id}>{k.namaKamar} ({a?.nama})</option>
            })}
          </select>
          <ChevronDown className="absolute right-2 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
        {selectedKamar && (
          <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
            <Plus className="w-4 h-4" /> Tambah Item
          </button>
        )}
      </div>

      {selectedKamar && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-800">
              {selectedKamarData?.namaKamar} — {selectedAsrama?.nama}
            </p>
            <p className="text-xs text-gray-500">{inventaris.length} item terdaftar</p>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600">Nama Barang</th>
                <th className="px-4 py-2.5 text-center text-xs font-semibold text-gray-600">Jumlah</th>
                <th className="px-4 py-2.5 text-center text-xs font-semibold text-gray-600">Kondisi</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600">Keterangan</th>
                <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {inventaris.map(inv => (
                <tr key={inv.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-gray-800">{inv.namaBarang}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center text-gray-700">{inv.jumlah}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${KONDISI_LABEL[inv.kondisi].cls}`}>
                      {KONDISI_LABEL[inv.kondisi].label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{inv.keterangan ?? '-'}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => { deleteInventaris(inv.id); forceUpdate(n => n + 1) }}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {inventaris.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400 text-sm">Belum ada inventaris di kamar ini</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {!selectedKamar && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          <Package className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p className="text-sm">Pilih kamar untuk melihat inventaris</p>
        </div>
      )}

      {/* Modal Tambah */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">Tambah / Update Inventaris</h2>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Nama Barang</label>
                <input value={form.namaBarang} onChange={e => setForm(f => ({ ...f, namaBarang: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Lemari Baju, Kasur, ..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Jumlah</label>
                  <input type="number" value={form.jumlah} onChange={e => setForm(f => ({ ...f, jumlah: parseInt(e.target.value) || 1 }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" min={1} />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Kondisi</label>
                  <select value={form.kondisi} onChange={e => setForm(f => ({ ...f, kondisi: e.target.value as KondisiBarang }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <option value="BAIK">Baik</option>
                    <option value="RUSAK_RINGAN">Rusak Ringan</option>
                    <option value="RUSAK_BERAT">Rusak Berat</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Keterangan</label>
                <input value={form.keterangan} onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Opsional" />
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={handleSubmit} disabled={!form.namaBarang}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
