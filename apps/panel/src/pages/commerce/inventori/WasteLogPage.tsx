import { useState } from 'react'
import { Trash2, Plus, X, Check, AlertCircle } from 'lucide-react'
import { db, generateId, persistDb, formatTanggal } from '@shared/index'
import type { WasteLog, AlasanWaste } from '@shared/types'

const ALASAN_OPTIONS: { value: AlasanWaste; label: string; cls: string }[] = [
  { value: 'KADALUARSA',   label: 'Kadaluarsa',   cls: 'bg-red-100 text-red-700' },
  { value: 'TIDAK_TERJUAL', label: 'Tidak Terjual', cls: 'bg-orange-100 text-orange-700' },
  { value: 'RUSAK',        label: 'Rusak',         cls: 'bg-amber-100 text-amber-700' },
  { value: 'LAINNYA',      label: 'Lainnya',       cls: 'bg-gray-100 text-gray-600' },
]

function getAlasanBadge(alasan: AlasanWaste) {
  return ALASAN_OPTIONS.find(a => a.value === alasan) ?? { label: alasan, cls: 'bg-gray-100 text-gray-600' }
}

interface FormState {
  produkId: string
  outletId: string
  jumlah: string
  alasan: AlasanWaste
  keterangan: string
}

const emptyForm: FormState = {
  produkId: '', outletId: db.outlet[0]?.id ?? '', jumlah: '1', alasan: 'KADALUARSA', keterangan: '',
}

export function WasteLogPage() {
  const [outletFilter, setOutletFilter] = useState<string>('semua')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [error, setError] = useState('')
  const [, forceRender] = useState(0)

  const filtered = db.wasteLog.filter(w =>
    outletFilter === 'semua' || w.outletId === outletFilter
  ).sort((a, b) => b.tanggal.localeCompare(a.tanggal))

  const availableProduk = db.produk.filter(p => p.outlet_id === form.outletId && p.aktif)

  function validate() {
    if (!form.produkId) return 'Pilih produk'
    const jumlah = parseInt(form.jumlah)
    if (!jumlah || jumlah <= 0) return 'Jumlah harus lebih dari 0'
    const produk = db.produk.find(p => p.id === form.produkId)
    if (produk && jumlah > produk.stok) return `Jumlah melebihi stok (stok saat ini: ${produk.stok})`
    if (!form.keterangan.trim()) return 'Keterangan wajib diisi'
    return ''
  }

  function handleSave() {
    const err = validate()
    if (err) { setError(err); return }
    setError('')

    const jumlah = parseInt(form.jumlah)

    // Decrease stok
    const produkIdx = db.produk.findIndex(p => p.id === form.produkId)
    if (produkIdx !== -1) {
      db.produk[produkIdx].stok = Math.max(0, db.produk[produkIdx].stok - jumlah)
    }

    // Add waste log entry
    const produk = db.produk.find(p => p.id === form.produkId)
    const entry: WasteLog = {
      id: generateId('waste'),
      produkId: form.produkId,
      outletId: form.outletId,
      jumlah,
      alasan: form.alasan,
      keterangan: form.keterangan.trim(),
      dicatatOleh: 'staf-001',
      tanggal: new Date().toISOString(),
    }
    db.wasteLog.push(entry)

    // Add mutasi stok
    if (produk && produkIdx !== -1) {
      const stokSesudah = db.produk[produkIdx].stok
      db.mutasiStok.push({
        id: generateId('ms'),
        produkId: form.produkId,
        outletId: form.outletId,
        jenis: 'KELUAR',
        jumlah,
        stokSebelum: stokSesudah + jumlah,
        stokSesudah,
        keterangan: `Waste: ${form.alasan} — ${form.keterangan}`,
        dicatatOleh: 'staf-001',
        tanggal: new Date().toISOString(),
      })
    }

    persistDb()
    setShowModal(false)
    setForm(emptyForm)
    forceRender(n => n + 1)
  }

  // Summary stats
  const totalWasteItem = db.wasteLog.reduce((s, w) => s + w.jumlah, 0)
  const wasteByAlasan = ALASAN_OPTIONS.map(a => ({
    ...a,
    count: db.wasteLog.filter(w => w.alasan === a.value).reduce((s, w) => s + w.jumlah, 0),
  }))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <Trash2 className="w-4 h-4" /> Waste Log
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Catat produk yang tidak terjual, kadaluarsa, atau rusak</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setError(''); setShowModal(true) }}
          className="flex items-center gap-1.5 bg-primary-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Catat Waste
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white border border-gray-200 rounded-xl p-3">
          <p className="text-xs text-gray-500">Total Item Waste</p>
          <p className="text-xl font-bold text-gray-900 mt-0.5">{totalWasteItem}</p>
        </div>
        {wasteByAlasan.slice(0, 3).map(a => (
          <div key={a.value} className="bg-white border border-gray-200 rounded-xl p-3">
            <p className="text-xs text-gray-500">{a.label}</p>
            <p className="text-xl font-bold text-gray-900 mt-0.5">{a.count}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 items-center">
        <select value={outletFilter} onChange={e => setOutletFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="semua">Semua Outlet</option>
          {db.outlet.map(o => <option key={o.id} value={o.id}>{o.nama}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr className="text-left text-xs text-gray-500">
              <th className="px-4 py-2.5 font-medium">Tanggal</th>
              <th className="px-4 py-2.5 font-medium">Produk</th>
              <th className="px-4 py-2.5 font-medium">Outlet</th>
              <th className="px-4 py-2.5 font-medium text-center">Jumlah</th>
              <th className="px-4 py-2.5 font-medium">Alasan</th>
              <th className="px-4 py-2.5 font-medium">Keterangan</th>
              <th className="px-4 py-2.5 font-medium">Dicatat Oleh</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(w => {
              const produk = db.produk.find(p => p.id === w.produkId)
              const outlet = db.outlet.find(o => o.id === w.outletId)
              const staf = db.staf.find(s => s.id === w.dicatatOleh)
              const badge = getAlasanBadge(w.alasan)
              return (
                <tr key={w.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{formatTanggal(w.tanggal)}</td>
                  <td className="px-4 py-2.5 font-medium text-gray-900">{produk?.nama ?? w.produkId}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-600">{outlet?.nama ?? w.outletId}</td>
                  <td className="px-4 py-2.5 text-center font-bold text-gray-900">{w.jumlah}</td>
                  <td className="px-4 py-2.5">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${badge.cls}`}>{badge.label}</span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-500 max-w-[200px] truncate">{w.keterangan}</td>
                  <td className="px-4 py-2.5 text-xs text-gray-500">{staf?.nama ?? w.dicatatOleh}</td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-400">Belum ada catatan waste.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-bold text-gray-900">Catat Waste</p>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-700">Outlet</label>
                <select value={form.outletId}
                  onChange={e => setForm(f => ({ ...f, outletId: e.target.value, produkId: '' }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400">
                  {db.outlet.map(o => <option key={o.id} value={o.id}>{o.nama}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Produk</label>
                <select value={form.produkId} onChange={e => setForm(f => ({ ...f, produkId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400">
                  <option value="">Pilih produk...</option>
                  {availableProduk.map(p => (
                    <option key={p.id} value={p.id}>{p.nama} (stok: {p.stok})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-700">Jumlah</label>
                  <input type="number" min="1" value={form.jumlah}
                    onChange={e => setForm(f => ({ ...f, jumlah: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Alasan</label>
                  <select value={form.alasan} onChange={e => setForm(f => ({ ...f, alasan: e.target.value as AlasanWaste }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400">
                    {ALASAN_OPTIONS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Keterangan</label>
                <textarea value={form.keterangan} onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))}
                  rows={2} placeholder="Jelaskan kondisi produk..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none" />
              </div>
            </div>
            {error && (
              <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={() => setShowModal(false)}
                className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm text-gray-600 hover:bg-gray-50">Batal</button>
              <button onClick={handleSave}
                className="flex-1 bg-primary-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-primary-700 flex items-center justify-center gap-1">
                <Check className="w-4 h-4" /> Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
