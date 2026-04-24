import { useState } from 'react'
import { db, formatRupiah, persistDb, generateId } from '@shared/index'
import type { Pelanggan, TipePelanggan, SegmenHarga } from '@shared/types'
import { Plus, X, User, Phone, ShoppingBag, Search } from 'lucide-react'

const TIPE_OPTIONS: TipePelanggan[]   = ['SANTRI', 'GURU', 'UMUM']
const SEGMEN_OPTIONS: SegmenHarga[]   = ['REGULER', 'SANTRI', 'GURU', 'VIP']

const SEGMEN_COLOR: Record<SegmenHarga, string> = {
  REGULER: 'bg-gray-100 text-gray-600',
  SANTRI:  'bg-blue-100 text-blue-700',
  GURU:    'bg-green-100 text-green-700',
  VIP:     'bg-purple-100 text-purple-700',
}

interface PelangganForm {
  nama: string; tipe: TipePelanggan; noHp: string; email: string; segmenHarga: SegmenHarga
}
const EMPTY_FORM: PelangganForm = { nama: '', tipe: 'UMUM', noHp: '', email: '', segmenHarga: 'REGULER' }

function PelangganModal({ editData, onClose, onSave }: {
  editData: Pelanggan | null
  onClose: () => void
  onSave: (form: PelangganForm) => void
}) {
  const [form, setForm] = useState<PelangganForm>(editData ? {
    nama: editData.nama, tipe: editData.tipe, noHp: editData.noHp,
    email: editData.email, segmenHarga: editData.segmenHarga,
  } : EMPTY_FORM)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm z-10">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900 text-sm">{editData ? 'Edit Pelanggan' : 'Tambah Pelanggan'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
        </div>
        <div className="px-5 py-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nama <span className="text-red-500">*</span></label>
            <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              placeholder="Nama pelanggan..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Tipe</label>
              <select value={form.tipe} onChange={e => setForm(f => ({ ...f, tipe: e.target.value as TipePelanggan }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                {TIPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Segmen Harga</label>
              <select value={form.segmenHarga} onChange={e => setForm(f => ({ ...f, segmenHarga: e.target.value as SegmenHarga }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                {SEGMEN_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">No HP</label>
            <input value={form.noHp} onChange={e => setForm(f => ({ ...f, noHp: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              placeholder="08xx..." />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Email (opsional)</label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              placeholder="email@..." />
          </div>
        </div>
        <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
          <button onClick={() => onSave(form)} disabled={!form.nama.trim()}
            className="px-4 py-2 text-sm font-semibold bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors">
            {editData ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function PelangganPage() {
  const [search, setSearch]       = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editData, setEditData]   = useState<Pelanggan | null>(null)
  const [activeTab, setActiveTab] = useState<'info' | 'riwayat'>('info')
  const [, forceUpdate]           = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  const list = db.pelanggan.filter(p =>
    p.isActive &&
    (p.nama.toLowerCase().includes(search.toLowerCase()) || p.noHp.includes(search))
  )
  const selected = selectedId ? db.pelanggan.find(p => p.id === selectedId) ?? null : null

  function handleSave(form: PelangganForm) {
    if (editData) {
      const idx = db.pelanggan.findIndex(p => p.id === editData.id)
      if (idx !== -1) db.pelanggan[idx] = { ...db.pelanggan[idx], ...form }
    } else {
      const newP: Pelanggan = {
        id: generateId('plg'), ...form,
        totalPembelian: 0, terakhirBeli: null,
        isActive: true, createdAt: new Date().toISOString(),
      }
      db.pelanggan.push(newP)
      setSelectedId(newP.id)
    }
    persistDb()
    setShowModal(false)
    setEditData(null)
    refresh()
  }

  function handleNonaktifkan(id: string) {
    if (!confirm('Nonaktifkan pelanggan ini? Data riwayat tetap tersimpan.')) return
    const idx = db.pelanggan.findIndex(p => p.id === id)
    if (idx !== -1) { db.pelanggan[idx].isActive = false; persistDb() }
    if (selectedId === id) setSelectedId(null)
    refresh()
  }

  const riwayatTrx = selected
    ? db.transaksiPOS.filter(t => t.pelangganId === selected.id).sort((a, b) => b.created_at.localeCompare(a.created_at))
    : []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Manajemen Pelanggan</h2>
          <p className="text-xs text-gray-500 mt-0.5">{db.pelanggan.filter(p => p.isActive).length} pelanggan aktif</p>
        </div>
        <button onClick={() => { setEditData(null); setShowModal(true) }}
          className="flex items-center gap-1.5 bg-primary-600 text-white text-sm font-semibold px-3 py-2 rounded-xl hover:bg-primary-700 transition-colors">
          <Plus className="w-4 h-4" /> Tambah Pelanggan
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Left: Table */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari nama atau no HP..."
              className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>
          <div className="border border-gray-100 rounded-xl overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2.5 text-gray-500 font-semibold">Nama</th>
                  <th className="text-left px-3 py-2.5 text-gray-500 font-semibold">Segmen</th>
                  <th className="text-right px-3 py-2.5 text-gray-500 font-semibold">Total Beli</th>
                </tr>
              </thead>
              <tbody>
                {list.map(p => (
                  <tr key={p.id} onClick={() => { setSelectedId(p.id); setActiveTab('info') }}
                    className={`border-t border-gray-50 cursor-pointer transition-colors ${selectedId === p.id ? 'bg-primary-50' : 'hover:bg-gray-50'}`}>
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-gray-900">{p.nama}</p>
                      <p className="text-gray-400">{p.noHp || '-'}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`px-1.5 py-0.5 rounded-full text-xs font-semibold ${SEGMEN_COLOR[p.segmenHarga]}`}>{p.segmenHarga}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-gray-900">{formatRupiah(p.totalPembelian)}</td>
                  </tr>
                ))}
                {list.length === 0 && (
                  <tr><td colSpan={3} className="px-3 py-8 text-center text-gray-400">Tidak ada pelanggan ditemukan</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Detail */}
        {selected ? (
          <div className="border border-gray-100 rounded-2xl overflow-hidden">
            <div className="p-4 bg-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                  <User className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{selected.nama}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${SEGMEN_COLOR[selected.segmenHarga]}`}>
                    {selected.tipe} · {selected.segmenHarga}
                  </span>
                </div>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => { setEditData(selected); setShowModal(true) }}
                  className="text-xs text-primary-600 border border-primary-200 px-2.5 py-1 rounded-lg hover:bg-primary-50">Edit</button>
                <button onClick={() => handleNonaktifkan(selected.id)}
                  className="text-xs text-red-600 border border-red-200 px-2.5 py-1 rounded-lg hover:bg-red-50">Nonaktifkan</button>
              </div>
            </div>
            <div className="flex border-b border-gray-100">
              {(['info', 'riwayat'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${activeTab === tab ? 'text-primary-700 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'}`}>
                  {tab === 'riwayat' ? 'Riwayat Pembelian' : 'Info Profil'}
                </button>
              ))}
            </div>
            <div className="p-4">
              {activeTab === 'info' ? (
                <div className="space-y-3 text-sm">
                  {selected.noHp && (
                    <div className="flex items-center gap-2 text-gray-600 text-xs">
                      <Phone className="w-3.5 h-3.5 shrink-0" />{selected.noHp}
                    </div>
                  )}
                  {selected.email && <p className="text-xs text-gray-500">{selected.email}</p>}
                  <div className="space-y-1.5 pt-2 border-t border-gray-50">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Bergabung</span>
                      <span>{new Date(selected.createdAt).toLocaleDateString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Total Pembelian</span>
                      <span className="font-bold text-gray-900">{formatRupiah(selected.totalPembelian)}</span>
                    </div>
                    {selected.terakhirBeli && (
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Terakhir Beli</span>
                        <span>{new Date(selected.terakhirBeli).toLocaleDateString('id-ID')}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  {riwayatTrx.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-xs">
                      <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-gray-200" />
                      Belum ada riwayat pembelian
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {riwayatTrx.map(t => (
                        <div key={t.id} className="flex justify-between text-xs py-1.5 border-b border-gray-50 last:border-0">
                          <span className="text-gray-500">{new Date(t.created_at).toLocaleDateString('id-ID')}</span>
                          <span className="font-semibold text-gray-900">{formatRupiah(t.total)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="border border-dashed border-gray-200 rounded-2xl flex items-center justify-center text-gray-400 text-sm min-h-48">
            Pilih pelanggan untuk melihat detail
          </div>
        )}
      </div>

      {showModal && (
        <PelangganModal
          editData={editData}
          onClose={() => { setShowModal(false); setEditData(null) }}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
