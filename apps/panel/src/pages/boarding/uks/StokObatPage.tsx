import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { Package, AlertTriangle, Plus, Minus } from 'lucide-react'

export function StokObatPage() {
  const { getStokObat, updateStokObat, upsertStokObat } = useBoardingStore()
  const [showForm, setShowForm] = useState(false)
  const [adjustId, setAdjustId] = useState<string | null>(null)
  const [adjustDelta, setAdjustDelta] = useState(0)
  const [, forceUpdate] = useState(0)

  const stokList = getStokObat()
  const kritis = stokList.filter(o => o.stok <= o.stokMinimum)

  const initForm = { namaObat: '', satuan: 'tablet', stok: 0, stokMinimum: 10, kadaluarsa: '', updatedBy: 'staf-019' }
  const [form, setForm] = useState(initForm)

  function handleSave() {
    if (!form.namaObat.trim()) return
    upsertStokObat(form)
    setShowForm(false)
    setForm(initForm)
    forceUpdate(n => n + 1)
  }

  function handleAdjust(id: string) {
    if (adjustDelta === 0) return
    updateStokObat(id, adjustDelta, 'staf-019')
    setAdjustId(null)
    setAdjustDelta(0)
    forceUpdate(n => n + 1)
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Stok Obat UKS</h1>
          <p className="text-sm text-gray-500">Pantau dan kelola persediaan obat-obatan UKS</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Obat
        </button>
      </div>

      {kritis.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700 mb-1">Stok kritis — perlu segera diisi ulang</p>
            <ul className="text-xs text-red-600 space-y-0.5">
              {kritis.map(o => <li key={o.id}>• {o.namaObat} — sisa {o.stok} {o.satuan} (min. {o.stokMinimum})</li>)}
            </ul>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <Package className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-semibold text-gray-700">{stokList.length} jenis obat</span>
        </div>
        <div className="divide-y divide-gray-50">
          {stokList.map(o => {
            const isKritis = o.stok <= o.stokMinimum
            const isKadaluarsa = o.kadaluarsa && o.kadaluarsa <= today
            return (
              <div key={o.id} className={`px-4 py-3 ${isKritis ? 'bg-red-50' : ''}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-800">{o.namaObat}</p>
                      {isKritis && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Kritis</span>}
                      {isKadaluarsa && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">Kadaluarsa</span>}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Stok: <span className={`font-semibold ${isKritis ? 'text-red-600' : 'text-gray-700'}`}>{o.stok} {o.satuan}</span>
                      {' '}· Min: {o.stokMinimum}
                      {o.kadaluarsa && <span className="ml-2">· Exp: {o.kadaluarsa}</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {adjustId === o.id ? (
                      <div className="flex items-center gap-1">
                        <button onClick={() => setAdjustDelta(d => d - 1)} className="p-1 hover:bg-gray-100 rounded"><Minus className="w-3.5 h-3.5" /></button>
                        <span className={`text-sm font-mono w-8 text-center ${adjustDelta > 0 ? 'text-green-600' : adjustDelta < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                          {adjustDelta > 0 ? '+' : ''}{adjustDelta}
                        </span>
                        <button onClick={() => setAdjustDelta(d => d + 1)} className="p-1 hover:bg-gray-100 rounded"><Plus className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleAdjust(o.id)} className="text-xs text-primary-600 hover:underline ml-1">OK</button>
                        <button onClick={() => { setAdjustId(null); setAdjustDelta(0) }} className="text-xs text-gray-500 hover:underline">Batal</button>
                      </div>
                    ) : (
                      <button onClick={() => { setAdjustId(o.id); setAdjustDelta(0) }}
                        className="text-xs text-primary-600 hover:underline">Sesuaikan</button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-900">Tambah/Update Obat</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Nama Obat</label>
                <input value={form.namaObat} onChange={e => setForm(f => ({ ...f, namaObat: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Satuan</label>
                  <input value={form.satuan} onChange={e => setForm(f => ({ ...f, satuan: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Stok Awal</label>
                  <input type="number" min={0} value={form.stok} onChange={e => setForm(f => ({ ...f, stok: Number(e.target.value) }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Stok Minimum</label>
                  <input type="number" min={1} value={form.stokMinimum} onChange={e => setForm(f => ({ ...f, stokMinimum: Number(e.target.value) }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Kadaluarsa</label>
                  <input type="date" value={form.kadaluarsa} onChange={e => setForm(f => ({ ...f, kadaluarsa: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={handleSave} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
