import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { Settings, Plus, Shield } from 'lucide-react'
import type { KategoriPelanggaran } from '@shared/types'

const KATEGORI_COLOR: Record<KategoriPelanggaran, string> = {
  RINGAN: 'bg-yellow-100 text-yellow-700',
  SEDANG: 'bg-orange-100 text-orange-700',
  BERAT: 'bg-red-100 text-red-700',
}

export function KategoriPelanggaranPage() {
  const { getKategoriPelanggaran, createKategoriPelanggaran, updateKategoriPelanggaran, toggleKategoriAktif } = useBoardingStore()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [, forceUpdate] = useState(0)

  const list = getKategoriPelanggaran()

  const initForm = { nama: '', deskripsi: '', kategori: 'RINGAN' as KategoriPelanggaran, poin: 5, isAktif: true }
  const [form, setForm] = useState(initForm)

  function openAdd() { setForm(initForm); setEditId(null); setShowForm(true) }
  function openEdit(id: string) {
    const k = list.find(x => x.id === id)
    if (!k) return
    setForm({ nama: k.nama, deskripsi: k.deskripsi, kategori: k.kategori, poin: k.poin, isAktif: k.isAktif })
    setEditId(id); setShowForm(true)
  }

  function handleSave() {
    if (!form.nama.trim()) return
    if (editId) {
      updateKategoriPelanggaran(editId, form)
    } else {
      createKategoriPelanggaran(form)
    }
    setShowForm(false)
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Kategori Pelanggaran</h1>
          <p className="text-sm text-gray-500">Konfigurasi jenis pelanggaran dan poin sanksi</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Kategori
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <Settings className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-semibold text-gray-700">{list.length} kategori terdaftar</span>
        </div>
        <div className="divide-y divide-gray-50">
          {list.map(k => (
            <div key={k.id} className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-gray-400 shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-800">{k.nama}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${KATEGORI_COLOR[k.kategori]}`}>{k.kategori}</span>
                    {!k.isAktif && <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Nonaktif</span>}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{k.deskripsi}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-red-600">-{k.poin} poin</span>
                <button onClick={() => openEdit(k.id)} className="text-xs text-primary-600 hover:underline">Edit</button>
                <button onClick={() => { toggleKategoriAktif(k.id); forceUpdate(n => n + 1) }}
                  className="text-xs text-gray-500 hover:underline">
                  {k.isAktif ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-900">{editId ? 'Edit' : 'Tambah'} Kategori Pelanggaran</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Nama Pelanggaran</label>
                <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="misal: Tidak Shalat Berjamaah" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Deskripsi</label>
                <textarea value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Kategori</label>
                  <select value={form.kategori} onChange={e => setForm(f => ({ ...f, kategori: e.target.value as KategoriPelanggaran }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <option value="RINGAN">Ringan</option>
                    <option value="SEDANG">Sedang</option>
                    <option value="BERAT">Berat</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Poin Pengurangan</label>
                  <input type="number" min={1} value={form.poin} onChange={e => setForm(f => ({ ...f, poin: Number(e.target.value) }))}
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
