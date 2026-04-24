import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Loader2, GitBranch } from 'lucide-react'
import { listJalur, createJalur, updateJalur, deleteJalur } from '../../lib/ppsbApi'
import type { JalurItem } from '../../lib/ppsbApi'

interface FormState { nama: string; kode: string; deskripsi: string }
const EMPTY: FormState = { nama: '', kode: '', deskripsi: '' }

export function JalurPage() {
  const [rows, setRows] = useState<JalurItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState<JalurItem | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await listJalur()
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

  function openEdit(item: JalurItem) {
    setEditTarget(item)
    setForm({ nama: item.nama, kode: item.kode, deskripsi: (item as any).deskripsi ?? '' })
    setShowModal(true)
  }

  async function handleSave() {
    if (!form.nama || !form.kode) {
      setError('Nama dan kode wajib diisi')
      return
    }
    setSaving(true)
    setError('')
    try {
      if (editTarget) {
        await updateJalur(editTarget.id, { nama: form.nama, kode: form.kode })
      } else {
        await createJalur({ nama: form.nama, kode: form.kode })
      }
      setShowModal(false)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus jalur ini? Pastikan belum ada pendaftaran yang menggunakan jalur ini.')) return
    setDeletingId(id)
    setError('')
    try {
      await deleteJalur(id)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menghapus')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Data Jalur Masuk</h1>
          <p className="text-sm text-gray-500">{rows.length} jalur terdaftar</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-1.5 text-sm bg-primary-600 text-white rounded-lg px-3 py-2 hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Jalur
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
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Nama Jalur</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Kode</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center py-16">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <GitBranch className="w-8 h-8 opacity-30" />
                      <p className="text-sm">Belum ada jalur masuk.</p>
                    </div>
                  </td>
                </tr>
              ) : rows.map(r => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{r.nama}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 bg-gray-50">
                    <span className="px-2 py-0.5 bg-gray-100 rounded">{r.kode}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openEdit(r)} className="p-1 text-gray-400 hover:text-primary-600">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(r.id)} disabled={deletingId === r.id}
                        className="p-1 text-gray-400 hover:text-red-600 disabled:opacity-50">
                        {deletingId === r.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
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
              <h2 className="font-semibold text-gray-900">{editTarget ? 'Edit Jalur' : 'Tambah Jalur'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
            </div>
            <div className="px-6 py-4 space-y-4">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">{error}</div>}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nama Jalur *</label>
                <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Jalur Reguler" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kode *</label>
                <input value={form.kode} onChange={e => setForm(f => ({ ...f, kode: e.target.value.toUpperCase() }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="REGULER" maxLength={20} />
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
