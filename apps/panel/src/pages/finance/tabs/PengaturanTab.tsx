import { useState } from 'react'
import { Plus, Trash2, Info } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'

const BULAN_NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export function PengaturanTab() {
  const now = new Date()
  const [newKatNama, setNewKatNama]         = useState('')
  const [angBulan, setAngBulan]             = useState(now.getMonth() + 1)
  const [angTahun, setAngTahun]             = useState(now.getFullYear())
  const [angValues, setAngValues]           = useState<Record<string, number>>({})
  const [savedAnggaran, setSavedAnggaran]   = useState(false)
  const [, forceUpdate]                     = useState(0)
  const [deletingKategoriId, setDeletingKategoriId] = useState<string | null>(null)
  const refresh = () => forceUpdate(n => n + 1)

  const periodeKey = `${angTahun}-${String(angBulan).padStart(2,'0')}`

  function handleTambahKategori() {
    if (!newKatNama.trim()) return
    db.kategoriPengeluaran.push({ id: generateId('katpel'), nama: newKatNama.trim(), isDefault: false })
    persistDb()
    setNewKatNama('')
    refresh()
  }

  function handleHapusKategori(id: string) {
    const dipakai = db.pengeluaran.some(p => p.kategoriId === id)
    if (dipakai) { setDeletingKategoriId('blocked'); return }
    setDeletingKategoriId(id)
  }

  function confirmHapusKategori() {
    const idx = db.kategoriPengeluaran.findIndex(k => k.id === deletingKategoriId)
    if (idx !== -1) db.kategoriPengeluaran.splice(idx, 1)
    persistDb(); setDeletingKategoriId(null); refresh()
  }

  function getAnggaran(katId: string): number {
    if (angValues[katId] !== undefined) return angValues[katId]
    return db.anggaranBulanan.find(a => a.kategoriId === katId && a.periode === periodeKey)?.anggaran ?? 0
  }

  function handleAnggaranChange(katId: string, val: number) {
    setAngValues(prev => ({ ...prev, [katId]: val }))
    setSavedAnggaran(false)
  }

  function handleSimpanAnggaran() {
    Object.entries(angValues).forEach(([katId, anggaran]) => {
      const existing = db.anggaranBulanan.findIndex(a => a.kategoriId === katId && a.periode === periodeKey)
      if (existing !== -1) {
        db.anggaranBulanan[existing].anggaran = anggaran
      } else {
        db.anggaranBulanan.push({ id: generateId('ang'), periode: periodeKey, kategoriId: katId, anggaran })
      }
    })
    persistDb()
    setAngValues({})
    setSavedAnggaran(true)
    setTimeout(() => setSavedAnggaran(false), 3000)
  }

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Section 1: Kategori Pengeluaran */}
      <section>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Kategori Pengeluaran</h2>
        <div className="space-y-1.5 mb-3">
          {db.kategoriPengeluaran.map(k => (
            <div key={k.id} className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-800">{k.nama}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${k.isDefault ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                  {k.isDefault ? 'Default' : 'Custom'}
                </span>
              </div>
              {!k.isDefault && (
                deletingKategoriId === k.id ? (
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-gray-600">Hapus?</span>
                    <button onClick={confirmHapusKategori} className="px-2 py-0.5 bg-red-600 text-white rounded hover:bg-red-700">Ya</button>
                    <button onClick={() => setDeletingKategoriId(null)} className="px-2 py-0.5 border border-gray-200 rounded hover:bg-gray-50">Batal</button>
                  </div>
                ) : (
                  <button onClick={() => handleHapusKategori(k.id)} className="text-red-400 hover:text-red-600 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )
              )}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newKatNama}
            onChange={e => setNewKatNama(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleTambahKategori()}
            placeholder="Nama kategori baru..."
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
          <button onClick={handleTambahKategori} className="flex items-center gap-1 px-3 py-2 bg-primary-600 text-white rounded-xl text-sm hover:bg-primary-700">
            <Plus className="w-4 h-4" /> Tambah
          </button>
        </div>
        {deletingKategoriId === 'blocked' && (
          <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
            Kategori ini tidak dapat dihapus karena sudah digunakan di data pengeluaran.
            <button onClick={() => setDeletingKategoriId(null)} className="underline ml-1">Tutup</button>
          </p>
        )}
      </section>

      {/* Section 2: Anggaran Bulanan */}
      <section>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Anggaran Bulanan</h2>
        <p className="text-xs text-gray-500 mb-3">Data anggaran digunakan di Tab Laporan untuk perbandingan realisasi.</p>
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 text-xs text-blue-700 mb-3">
          Nilai anggaran di sini bisa diisi langsung atau dihasilkan otomatis dari <strong>Laporan → Anggaran Tahunan</strong>.
          Input manual di sini akan override nilai dari anggaran tahunan.
        </div>

        <div className="flex gap-2 mb-3">
          <select value={angBulan} onChange={e => { setAngBulan(Number(e.target.value)); setAngValues({}) }} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
            {BULAN_NAMES.map((b,i) => <option key={i+1} value={i+1}>{b}</option>)}
          </select>
          <select value={angTahun} onChange={e => { setAngTahun(Number(e.target.value)); setAngValues({}) }} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
            {[2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-2 text-left">Kategori</th>
                <th className="px-4 py-2 text-right">Anggaran (Rp)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {db.kategoriPengeluaran.map(k => (
                <tr key={k.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-gray-700">{k.nama}</td>
                  <td className="px-4 py-2 text-right">
                    <input
                      type="number"
                      value={getAnggaran(k.id) || ''}
                      onChange={e => handleAnggaranChange(k.id, Number(e.target.value))}
                      placeholder="0"
                      className="w-40 border border-gray-200 rounded-lg px-2 py-1 text-right text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50">
              <tr>
                <td className="px-4 py-2 font-semibold text-gray-700">Total Anggaran</td>
                <td className="px-4 py-2 text-right font-semibold text-gray-900">
                  {formatRupiah(db.kategoriPengeluaran.reduce((s, k) => s + getAnggaran(k.id), 0))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="flex items-center justify-between mt-3">
          {savedAnggaran && <p className="text-sm text-green-600">Anggaran berhasil disimpan.</p>}
          <div className="ml-auto">
            <button onClick={handleSimpanAnggaran} className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm hover:bg-primary-700">
              Simpan Anggaran
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: Info */}
      <section>
        <div className="flex gap-3 bg-gray-50 rounded-2xl p-4 border border-gray-100">
          <Info className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
          <div className="text-sm text-gray-500 space-y-1">
            <p className="font-medium text-gray-700">Fitur Lanjutan</p>
            <p>Integrasi payment gateway, laporan terjadwal, dan konfigurasi lanjutan tersedia setelah integrasi backend.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
