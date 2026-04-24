import { useState } from 'react'
import { Plus, X, Pencil, Ban, CheckCircle } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { JenisTagihan } from '@shared/types'

type FormState = {
  nama: string
  frekuensi: JenisTagihan['frekuensi']
  nominalDefault: string
  wajibSemua: boolean
  keterangan: string
}

const EMPTY_FORM: FormState = {
  nama: '', frekuensi: 'Bulanan', nominalDefault: '', wajibSemua: false, keterangan: '',
}

const FREKUENSI_BADGE: Record<string, string> = {
  Bulanan:    'bg-blue-100 text-blue-700',
  Tahunan:    'bg-purple-100 text-purple-700',
  Insidental: 'bg-amber-100 text-amber-700',
}

function Modal({
  editTarget, onClose, onSave,
}: {
  editTarget: JenisTagihan | null
  onClose: () => void
  onSave: (form: FormState) => void
}) {
  const [form, setForm] = useState<FormState>(
    editTarget
      ? {
          nama: editTarget.nama,
          frekuensi: editTarget.frekuensi,
          nominalDefault: String(editTarget.nominalDefault),
          wajibSemua: editTarget.wajibSemua,
          keterangan: editTarget.keterangan ?? '',
        }
      : EMPTY_FORM
  )
  const [error, setError] = useState('')

  function handleSubmit() {
    if (!form.nama.trim())              return setError('Nama jenis tagihan wajib diisi.')
    if (!form.nominalDefault || Number(form.nominalDefault) <= 0)
                                        return setError('Nominal default harus lebih dari 0.')
    setError('')
    onSave(form)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">{editTarget ? 'Edit' : 'Tambah'} Jenis Tagihan</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600">Nama Jenis Tagihan *</label>
            <input
              className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              value={form.nama}
              onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
              placeholder="cth: SPP Bulanan"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Frekuensi</label>
            <select
              className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              value={form.frekuensi}
              onChange={e => setForm(f => ({ ...f, frekuensi: e.target.value as JenisTagihan['frekuensi'] }))}>
              <option value="Bulanan">Bulanan</option>
              <option value="Tahunan">Tahunan</option>
              <option value="Insidental">Insidental</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Nominal Default (Rp) *</label>
            <input
              type="number" min={0}
              className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              value={form.nominalDefault}
              onChange={e => setForm(f => ({ ...f, nominalDefault: e.target.value }))}
              placeholder="750000"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="wajib" type="checkbox" checked={form.wajibSemua}
              onChange={e => setForm(f => ({ ...f, wajibSemua: e.target.checked }))}
              className="rounded"
            />
            <label htmlFor="wajib" className="text-sm text-gray-700">Wajib untuk semua santri</label>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Keterangan (opsional)</label>
            <textarea
              rows={2}
              className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
              value={form.keterangan}
              onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))}
              placeholder="Keterangan tambahan..."
            />
          </div>
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}

        <div className="flex gap-2 justify-end pt-1">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Batal</button>
          <button onClick={handleSubmit} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700">Simpan</button>
        </div>
      </div>
    </div>
  )
}

export function JenisTagihanPage() {
  const [, forceUpdate] = useState(0)
  const [showModal, setShowModal]   = useState(false)
  const [editTarget, setEditTarget] = useState<JenisTagihan | null>(null)

  const items = db.jenisTagihan

  function openAdd()                     { setEditTarget(null); setShowModal(true) }
  function openEdit(jt: JenisTagihan)    { setEditTarget(jt);   setShowModal(true) }
  function closeModal()                  { setShowModal(false);  setEditTarget(null) }

  function toggleStatus(jt: JenisTagihan) {
    jt.status = jt.status === 'Aktif' ? 'Nonaktif' : 'Aktif'
    persistDb()
    forceUpdate(n => n + 1)
  }

  function handleSave(form: FormState) {
    if (editTarget) {
      editTarget.nama           = form.nama
      editTarget.frekuensi      = form.frekuensi
      editTarget.nominalDefault = Number(form.nominalDefault)
      editTarget.wajibSemua     = form.wajibSemua
      editTarget.keterangan     = form.keterangan || undefined
    } else {
      db.jenisTagihan.push({
        id: generateId('jt'),
        nama: form.nama,
        frekuensi: form.frekuensi,
        nominalDefault: Number(form.nominalDefault),
        wajibSemua: form.wajibSemua,
        keterangan: form.keterangan || undefined,
        status: 'Aktif',
        createdAt: new Date().toISOString(),
      })
    }
    persistDb()
    forceUpdate(n => n + 1)
    closeModal()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Jenis Tagihan</h2>
          <p className="text-xs text-gray-500 mt-0.5">Konfigurasi jenis dan nominal tagihan santri</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-1.5 px-3 py-2 bg-primary-600 text-white text-sm rounded-xl hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Jenis
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-100">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500">
            <tr>
              <th className="px-4 py-3 text-left">Nama</th>
              <th className="px-4 py-3 text-left">Frekuensi</th>
              <th className="px-4 py-3 text-right">Nominal Default</th>
              <th className="px-4 py-3 text-center">Wajib</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map(jt => (
              <tr key={jt.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{jt.nama}</p>
                  {jt.keterangan && <p className="text-xs text-gray-400">{jt.keterangan}</p>}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${FREKUENSI_BADGE[jt.frekuensi]}`}>
                    {jt.frekuensi}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-medium">{formatRupiah(jt.nominalDefault)}</td>
                <td className="px-4 py-3 text-center">
                  {jt.wajibSemua
                    ? <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Ya</span>
                    : <span className="text-xs text-gray-400">—</span>}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${jt.status === 'Aktif' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {jt.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 justify-end">
                    <button onClick={() => openEdit(jt)} title="Edit"
                      className="text-gray-400 hover:text-primary-600">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => toggleStatus(jt)}
                      title={jt.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                      className={jt.status === 'Aktif' ? 'text-gray-400 hover:text-red-500' : 'text-gray-400 hover:text-green-600'}>
                      {jt.status === 'Aktif' ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && <Modal editTarget={editTarget} onClose={closeModal} onSave={handleSave} />}
    </div>
  )
}
