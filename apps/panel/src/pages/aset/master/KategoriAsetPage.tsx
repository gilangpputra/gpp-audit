import { useState } from 'react'
import { db } from '@shared/index'
import { useAsetStore } from '../../../store/asetStore'
import { Plus, Edit2, ToggleLeft, ToggleRight, X } from 'lucide-react'
import type { MetodePenyusutan } from '@shared/types'

export function KategoriAsetPage() {
  const { addKategoriAset, updateKategoriAset, toggleKategoriAset } = useAsetStore()
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [, forceUpdate] = useState(0)

  const [form, setForm] = useState({
    nama: '', kodeKategori: '', deskripsi: '',
    masaManfaatDefault: '5', metodePenyusutan: 'GARIS_LURUS' as MetodePenyusutan,
  })

  function openAdd() {
    setEditId(null)
    setForm({ nama: '', kodeKategori: '', deskripsi: '', masaManfaatDefault: '5', metodePenyusutan: 'GARIS_LURUS' })
    setShowModal(true)
  }

  function openEdit(id: string) {
    const k = db.kategoriAset.find(k => k.id === id)!
    setEditId(id)
    setForm({ nama: k.nama, kodeKategori: k.kodeKategori, deskripsi: k.deskripsi ?? '', masaManfaatDefault: String(k.masaManfaatDefault), metodePenyusutan: k.metodePenyusutan })
    setShowModal(true)
  }

  function handleSave() {
    const data = {
      nama: form.nama, kodeKategori: form.kodeKategori.toUpperCase(), deskripsi: form.deskripsi || undefined,
      masaManfaatDefault: Number(form.masaManfaatDefault), metodePenyusutan: form.metodePenyusutan,
      isAktif: true, createdBy: 'staf-001',
    }
    if (editId) {
      updateKategoriAset(editId, data)
    } else {
      addKategoriAset(data)
    }
    setShowModal(false)
    forceUpdate(n => n + 1)
  }

  function handleToggle(id: string) {
    setError('')
    try {
      toggleKategoriAset(id)
      forceUpdate(n => n + 1)
    } catch (e: any) {
      setError(e.message)
    }
  }

  const getAsetCount = (id: string) => db.aset.filter(a => a.kategoriId === id).length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Kategori Aset</h1>
          <p className="text-sm text-gray-500">{db.kategoriAset.length} kategori terdaftar</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus size={16} /> Tambah Kategori
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 flex items-center justify-between">
          {error}
          <button onClick={() => setError('')}><X size={14} /></button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Nama Kategori','Kode','Masa Manfaat Default','Metode Penyusutan','Jumlah Aset','Status','Aksi'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {db.kategoriAset.map(k => (
              <tr key={k.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{k.nama}</td>
                <td className="px-4 py-3 font-mono text-xs text-gray-600">{k.kodeKategori}</td>
                <td className="px-4 py-3 text-gray-600">{k.masaManfaatDefault} tahun</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${k.metodePenyusutan === 'GARIS_LURUS' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                    {k.metodePenyusutan === 'GARIS_LURUS' ? 'Garis Lurus' : 'Saldo Menurun'}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-700 font-medium">{getAsetCount(k.id)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${k.isAktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {k.isAktif ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(k.id)} className="text-gray-400 hover:text-primary-600">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleToggle(k.id)} title={k.isAktif ? 'Nonaktifkan' : 'Aktifkan'}
                      className={`${k.isAktif ? 'text-green-500 hover:text-red-500' : 'text-gray-400 hover:text-green-500'}`}>
                      {k.isAktif ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[420px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-900">{editId ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
              <button onClick={() => setShowModal(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nama Kategori</label>
                <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kode Kategori (3 huruf)</label>
                <input value={form.kodeKategori} onChange={e => setForm(f => ({ ...f, kodeKategori: e.target.value.toUpperCase().slice(0, 3) }))}
                  maxLength={3} placeholder="Contoh: FRN"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 font-mono" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Masa Manfaat Default (tahun)</label>
                <input type="number" value={form.masaManfaatDefault} onChange={e => setForm(f => ({ ...f, masaManfaatDefault: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Metode Penyusutan</label>
                <select value={form.metodePenyusutan} onChange={e => setForm(f => ({ ...f, metodePenyusutan: e.target.value as MetodePenyusutan }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="GARIS_LURUS">Garis Lurus</option>
                  <option value="SALDO_MENURUN">Saldo Menurun</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Deskripsi (opsional)</label>
                <textarea value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))} rows={2}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50">Batal</button>
              <button onClick={handleSave} disabled={!form.nama || !form.kodeKategori}
                className="flex-1 bg-primary-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
