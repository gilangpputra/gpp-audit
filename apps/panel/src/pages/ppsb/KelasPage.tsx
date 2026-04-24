import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Loader2, Check, X } from 'lucide-react'
import { listKelas, createKelas, updateKelas, deleteKelas } from '../../lib/ppsbApi'
import type { KelasItem } from '../../lib/ppsbApi'

export default function KelasPage() {
  const [kelas, setKelas] = useState<KelasItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Form state
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [nama, setNama] = useState('')
  const [lembaga, setLembaga] = useState('')
  const [tahunAjaranId, setTahunAjaranId] = useState('2024/2025') // Default simple placeholder

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await listKelas()
      setKelas(res.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  function resetForm() {
    setNama('')
    setLembaga('')
    setTahunAjaranId('2024/2025')
    setEditId(null)
    setShowForm(false)
  }

  async function handleSubmit() {
    if (!nama || !lembaga) return
    setSaving(true)
    setError('')
    try {
      if (editId) {
        await updateKelas(editId, { nama, lembaga, tahunAjaranId })
      } else {
        await createKelas({ nama, lembaga, tahunAjaranId })
      }
      await load()
      resetForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus kelas ini?')) return
    try {
      await deleteKelas(id)
      await load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal menghapus')
    }
  }

  async function toggleActive(k: KelasItem) {
    try {
      await updateKelas(k.id, { isActive: !k.isActive })
      await load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal update')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola Kelas</h1>
          <p className="text-sm text-gray-500 text-sm">Data pendukung kelas untuk pendaftaran santri baru.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah Kelas
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2">
          {error}
        </div>
      )}

      {showForm && (
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-gray-900">{editId ? 'Edit Kelas' : 'Tambah Kelas Baru'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Nama Kelas</label>
              <input
                value={nama}
                onChange={e => setNama(e.target.value)}
                placeholder="Misal: Kelas 7A, Intensif 1, dll"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Lembaga</label>
              <select
                value={lembaga}
                onChange={e => setLembaga(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Pilih Lembaga...</option>
                <option value="SMP">SMP</option>
                <option value="SMA">SMA</option>
                <option value="SD">SD</option>
                <option value="MADRASAH">Madrasah</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Tahun Ajaran</label>
              <input
                value={tahunAjaranId}
                onChange={e => setTahunAjaranId(e.target.value)}
                placeholder="2024/2025"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={resetForm}
              className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
            >
              Batal
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving || !nama || !lembaga}
              className="flex items-center gap-2 bg-primary-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Simpan
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left text-xs text-gray-500 font-medium px-6 py-3 uppercase tracking-wider">Nama Kelas</th>
              <th className="text-left text-xs text-gray-500 font-medium px-6 py-3 uppercase tracking-wider">Lembaga</th>
              <th className="text-left text-xs text-gray-500 font-medium px-6 py-3 uppercase tracking-wider">Tahun Ajaran</th>
              <th className="text-center text-xs text-gray-500 font-medium px-6 py-3 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-gray-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                  Memuat data...
                </td>
              </tr>
            ) : kelas.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-gray-400">
                  Belum ada data kelas. Klik "Tambah Kelas" untuk memulai.
                </td>
              </tr>
            ) : (
              kelas.map(k => (
                <tr key={k.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4 font-medium text-gray-900">{k.nama}</td>
                  <td className="px-6 py-4 text-gray-600">
                    <span className="bg-primary-50 text-primary-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                      {k.lembaga}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{k.tahunAjaranId}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <button
                        onClick={() => toggleActive(k)}
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border transition-all ${
                          k.isActive 
                            ? 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100' 
                            : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                        }`}
                      >
                        {k.isActive ? 'AKTIF' : 'NONAKTIF'}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          setEditId(k.id)
                          setNama(k.nama)
                          setLembaga(k.lembaga)
                          setTahunAjaranId(k.tahunAjaranId)
                          setShowForm(true)
                        }}
                        className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(k.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
