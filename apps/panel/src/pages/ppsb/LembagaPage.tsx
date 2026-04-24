import { useState, useEffect } from 'react'
import { Plus, Pencil, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react'
import { listLembagaAll, createLembaga, updateLembaga, toggleLembaga } from '../../lib/ppsbApi'
import type { LembagaItem } from '../../lib/ppsbApi'

interface FormState { nama: string; kode: string; jenjang: string }
const EMPTY: FormState = { nama: '', kode: '', jenjang: '' }

export function LembagaPage() {
  const [rows, setRows] = useState<LembagaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState<LembagaItem | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await listLembagaAll()
      setRows(res.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  function openCreate() {
    setEditTarget(null)
    setForm(EMPTY)
    setShowModal(true)
  }

  function openEdit(item: LembagaItem) {
    setEditTarget(item)
    setForm({ nama: item.nama, kode: item.kode, jenjang: item.jenjang })
    setShowModal(true)
  }

  async function handleSave() {
    if (!form.nama || !form.kode || !form.jenjang) {
      setError('Nama, kode, dan jenjang wajib diisi')
      return
    }
    setSaving(true)
    setError('')
    try {
      if (editTarget) {
        await updateLembaga(editTarget.id, form)
      } else {
        await createLembaga(form)
      }
      setShowModal(false)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  async function handleToggle(item: LembagaItem) {
    setTogglingId(item.id)
    try {
      await toggleLembaga(item.id)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengubah status')
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Data Lembaga</h1>
          <p className="text-sm text-gray-500">{rows.length} lembaga terdaftar</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-1.5 text-sm bg-primary-600 text-white rounded-lg px-3 py-2 hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Lembaga
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2">{error}</div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-gray-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Memuat...
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Nama</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Kode</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Jenjang</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.length === 0 ? (
                <tr><td colSpan={5} className="text-center text-gray-400 py-10">Belum ada lembaga.</td></tr>
              ) : rows.map(r => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{r.nama}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{r.kode}</td>
                  <td className="px-4 py-3 text-gray-600">{r.jenjang}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {r.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openEdit(r)} className="p-1 text-gray-400 hover:text-primary-600">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleToggle(r)} disabled={togglingId === r.id}
                        className="p-1 text-gray-400 hover:text-primary-600 disabled:opacity-50">
                        {togglingId === r.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : r.isActive ? (
                          <ToggleRight className="w-4 h-4 text-green-500" />
                        ) : (
                          <ToggleLeft className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">{editTarget ? 'Edit Lembaga' : 'Tambah Lembaga'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
            </div>
            <div className="px-6 py-4 space-y-4">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">{error}</div>}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nama Lembaga *</label>
                <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Madrasah Tsanawiyah" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kode *</label>
                <input value={form.kode} onChange={e => setForm(f => ({ ...f, kode: e.target.value.toUpperCase() }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="MTS" maxLength={20} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Jenjang *</label>
                <select value={form.jenjang} onChange={e => setForm(f => ({ ...f, jenjang: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option value="">-- Pilih Jenjang --</option>
                  <option value="MI">MI (Madrasah Ibtidaiyah)</option>
                  <option value="MTs">MTs (Madrasah Tsanawiyah)</option>
                  <option value="MA">MA (Madrasah Aliyah)</option>
                  <option value="RA">RA (Raudhatul Athfal)</option>
                  <option value="SD">SD</option>
                  <option value="SMP">SMP</option>
                  <option value="SMA">SMA</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg">Batal</button>
              <button onClick={handleSave} disabled={saving}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center gap-1.5">
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
