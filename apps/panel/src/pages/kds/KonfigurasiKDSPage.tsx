import { useState } from 'react'
import { db } from '@shared/index'
import { useKDSStore } from '../../store/kdsStore'
import { useAuthPanel } from '../../store/authStore'
import { generateId } from '@shared/index'
import type { TipeOrderKDS } from '@shared/types'
import { Plus, Save } from 'lucide-react'

// ─── Simulasi Order Baru ──────────────────────────────────────────────────────

function SimulasiOrderSection() {
  const { addOrderKDS } = useKDSStore()
  const [tipe, setTipe] = useState<TipeOrderKDS>('DINE_IN')
  const [catatan, setCatatan] = useState('')
  const [itemRows, setItemRows] = useState([{ nama: '', jumlah: 1, catatan: '' }])
  const [stasiunId, setStasiunId] = useState(db.stasiunDapur[0]?.id ?? '')
  const [success, setSuccess] = useState(false)

  function addRow() { setItemRows(r => [...r, { nama: '', jumlah: 1, catatan: '' }]) }
  function removeRow(i: number) { setItemRows(r => r.filter((_, idx) => idx !== i)) }
  function updateRow(i: number, field: string, val: string | number) {
    setItemRows(r => r.map((row, idx) => idx === i ? { ...row, [field]: val } : row))
  }

  function handleKirim() {
    const validItems = itemRows.filter(r => r.nama.trim())
    if (!validItems.length || !stasiunId) return

    addOrderKDS(
      {
        outletId: 'outlet-001', stasiunDapurId: stasiunId,
        tipeOrder: tipe, status: 'PENDING', pendingSync: false,
        waktuMasuk: new Date().toISOString(), catatanKasir: catatan || undefined,
      },
      validItems.map(r => ({
        produkId: generateId('prod-sim'),
        namaProduk: r.nama,
        jumlah: r.jumlah,
        catatan: r.catatan || undefined,
        status: 'PENDING',
      })),
    )

    setItemRows([{ nama: '', jumlah: 1, catatan: '' }])
    setCatatan('')
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
      <h3 className="font-semibold text-gray-800">Simulasi Order Baru ke Dapur</h3>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Stasiun Dapur</label>
          <select value={stasiunId} onChange={e => setStasiunId(e.target.value)}
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2">
            {db.stasiunDapur.filter(s => s.isAktif).map(s => (
              <option key={s.id} value={s.id}>{s.nama}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Tipe Order</label>
          <select value={tipe} onChange={e => setTipe(e.target.value as TipeOrderKDS)}
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2">
            <option value="DINE_IN">Dine-in</option>
            <option value="TAKE_AWAY">Take Away</option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs text-gray-500 mb-1 block">Catatan Kasir</label>
        <input value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="mis. Meja 5, ekstra pedas..."
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2" />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-gray-500">Item Menu</label>
          <button onClick={addRow} className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800">
            <Plus className="w-3 h-3" /> Tambah Item
          </button>
        </div>
        {itemRows.map((row, i) => (
          <div key={i} className="flex gap-2">
            <input value={row.nama} onChange={e => updateRow(i, 'nama', e.target.value)}
              placeholder="Nama produk" className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2" />
            <input type="number" min={1} value={row.jumlah} onChange={e => updateRow(i, 'jumlah', Number(e.target.value))}
              className="w-16 text-sm border border-gray-200 rounded-lg px-3 py-2 text-center" />
            <input value={row.catatan} onChange={e => updateRow(i, 'catatan', e.target.value)}
              placeholder="Catatan" className="w-32 text-sm border border-gray-200 rounded-lg px-3 py-2" />
            {itemRows.length > 1 && (
              <button onClick={() => removeRow(i)} className="text-red-400 hover:text-red-600 px-1">✕</button>
            )}
          </div>
        ))}
      </div>

      <button onClick={handleKirim}
        className="w-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
        Kirim ke Dapur
      </button>
      {success && <p className="text-xs text-green-600 text-center">✓ Order berhasil dikirim ke antrian dapur!</p>}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function KonfigurasiKDSPage() {
  const { addStasiunDapur, updateStasiunDapur, updateKonfigurasiKDS } = useKDSStore()
  const session = useAuthPanel(s => s.session)

  // Form tambah stasiun
  const [showForm, setShowForm] = useState(false)
  const [newNama, setNewNama]   = useState('')
  const [newKode, setNewKode]   = useState('')
  const [newTipe, setNewTipe]   = useState<'PRODUKSI' | 'PACKING' | 'BAR'>('PRODUKSI')

  // Form konfigurasi display
  const cfg = db.konfigurasiKDS[0]
  const [font, setFont]     = useState<'KECIL' | 'SEDANG' | 'BESAR'>(cfg?.displayLayout.ukuranFont ?? 'SEDANG')
  const [urutan, setUrutan] = useState<'WAKTU_MASUK' | 'PRIORITAS'>(cfg?.displayLayout.urutan ?? 'WAKTU_MASUK')
  const [suara, setSuara]   = useState(cfg?.notifikasiSuara ?? true)
  const [saved, setSaved]   = useState(false)

  function handleTambahStasiun() {
    if (!newNama.trim() || !newKode.trim()) return
    addStasiunDapur({
      outletId: 'outlet-001', nama: newNama, kodeStasiun: newKode,
      tipeStasiun: newTipe, isAktif: true, status: 'AKTIF',
    })
    setNewNama(''); setNewKode(''); setShowForm(false)
  }

  function handleSaveConfig() {
    if (!cfg) return
    updateKonfigurasiKDS(cfg.id, {
      displayLayout: { ...cfg.displayLayout, ukuranFont: font, urutan },
      notifikasiSuara: suara,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-gray-900">Konfigurasi KDS</h2>

      {/* Section 1: Stasiun Dapur */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 text-sm">Stasiun Dapur</h3>
          <button onClick={() => setShowForm(f => !f)}
            className="flex items-center gap-1.5 text-xs bg-primary-600 text-white px-3 py-1.5 rounded-lg hover:bg-primary-700">
            <Plus className="w-3.5 h-3.5" /> Tambah Stasiun
          </button>
        </div>

        {showForm && (
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 grid grid-cols-3 gap-3">
            <input value={newNama} onChange={e => setNewNama(e.target.value)} placeholder="Nama stasiun"
              className="text-sm border border-gray-200 rounded-lg px-3 py-2" />
            <input value={newKode} onChange={e => setNewKode(e.target.value)} placeholder="Kode (mis. STN-003)"
              className="text-sm border border-gray-200 rounded-lg px-3 py-2" />
            <div className="flex gap-2">
              <select value={newTipe} onChange={e => setNewTipe(e.target.value as typeof newTipe)}
                className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2">
                <option value="PRODUKSI">Produksi</option>
                <option value="PACKING">Packing</option>
                <option value="BAR">Bar</option>
              </select>
              <button onClick={handleTambahStasiun}
                className="px-3 py-2 bg-primary-600 text-white text-xs rounded-lg hover:bg-primary-700">
                Simpan
              </button>
            </div>
          </div>
        )}

        <table className="w-full text-sm">
          <thead><tr className="bg-gray-50 text-xs text-gray-500">
            <th className="px-4 py-2.5 text-left">Nama</th>
            <th className="px-4 py-2.5 text-left">Kode</th>
            <th className="px-4 py-2.5 text-left">Tipe</th>
            <th className="px-4 py-2.5 text-left">Status</th>
            <th className="px-4 py-2.5 text-left">Aksi</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-50">
            {db.stasiunDapur.map(s => (
              <tr key={s.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3 font-medium text-gray-900">{s.nama}</td>
                <td className="px-4 py-3 text-gray-600 font-mono text-xs">{s.kodeStasiun}</td>
                <td className="px-4 py-3 text-gray-600">{s.tipeStasiun}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.status === 'AKTIF' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => updateStasiunDapur(s.id, { isAktif: !s.isAktif, status: s.isAktif ? 'TUTUP' : 'AKTIF' })}
                    className="text-xs text-gray-500 hover:text-primary-600">
                    {s.isAktif ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Section 2: Tampilan KDS */}
      <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
        <h3 className="font-semibold text-gray-800 text-sm">Tampilan KDS</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Ukuran Font</label>
            <select value={font} onChange={e => setFont(e.target.value as typeof font)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2">
              <option value="KECIL">Kecil</option>
              <option value="SEDANG">Sedang</option>
              <option value="BESAR">Besar</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Urutan Kartu</label>
            <select value={urutan} onChange={e => setUrutan(e.target.value as typeof urutan)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2">
              <option value="WAKTU_MASUK">Waktu Masuk</option>
              <option value="PRIORITAS">Prioritas</option>
            </select>
          </div>
          <div className="flex flex-col justify-end">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" checked={suara} onChange={e => setSuara(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300" />
              Notifikasi Suara
            </label>
          </div>
        </div>
        <button onClick={handleSaveConfig}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
          <Save className="w-4 h-4" /> Simpan Konfigurasi
        </button>
        {saved && <p className="text-xs text-green-600">✓ Konfigurasi disimpan</p>}
      </div>

      {/* Section 3: Simulasi Order */}
      <SimulasiOrderSection />
    </div>
  )
}
