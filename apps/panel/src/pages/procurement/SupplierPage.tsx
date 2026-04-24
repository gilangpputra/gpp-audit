import { useState } from 'react'
import { db, generateId, persistDb, formatTanggal } from '@shared/index'
import type { Supplier, StatusSupplier } from '@shared/types'
import { Star } from 'lucide-react'

type ModalMode = 'add' | 'edit'
interface SupplierForm {
  nama: string; alamat: string; telepon: string; email: string
  npwp: string; kontakPerson: string; noRekening: string; namaBank: string
  keterangan: string; status: StatusSupplier; catatanInternal: string
}

const EMPTY_FORM: SupplierForm = {
  nama: '', alamat: '', telepon: '', email: '',
  npwp: '', kontakPerson: '', noRekening: '', namaBank: '',
  keterangan: '', status: 'AKTIF', catatanInternal: '',
}

type ConfirmType = 'nonaktifkan' | 'hapus' | 'hapus_blocked'

export function SupplierPage() {
  const [, forceUpdate] = useState(0)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<StatusSupplier | ''>('')
  const [modal, setModal] = useState<{ mode: ModalMode; id?: string } | null>(null)
  const [form, setForm] = useState<SupplierForm>(EMPTY_FORM)
  const [toast, setToast] = useState('')
  const [confirm, setConfirm] = useState<{ type: ConfirmType; id: string; nama: string } | null>(null)

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const list = db.supplier.filter(s => {
    const q = search.toLowerCase()
    const matchSearch = !search ||
      s.nama.toLowerCase().includes(q) ||
      s.kontakPerson.toLowerCase().includes(q) ||
      s.alamat.toLowerCase().includes(q) ||
      (s.keterangan ?? '').toLowerCase().includes(q) ||
      (s.email ?? '').toLowerCase().includes(q)
    const matchStatus = !filterStatus || s.status === filterStatus
    return matchSearch && matchStatus
  })

  // Compute rating rata-rata per supplier dari db.ratingSupplier
  function getRating(supplierId: string) {
    const ratings = db.ratingSupplier.filter(r => r.supplierId === supplierId)
    if (!ratings.length) return null
    const avg = ratings.reduce((s, r) => s + r.rataRata, 0) / ratings.length
    return Math.round(avg * 10) / 10
  }

  function openAdd() {
    setForm(EMPTY_FORM)
    setModal({ mode: 'add' })
  }

  function openEdit(sup: Supplier) {
    setForm({
      nama: sup.nama, alamat: sup.alamat, telepon: sup.telepon, email: sup.email,
      npwp: sup.npwp ?? '', kontakPerson: sup.kontakPerson,
      noRekening: sup.noRekening ?? '', namaBank: sup.namaBank ?? '',
      keterangan: sup.keterangan ?? '', status: sup.status,
      catatanInternal: sup.catatanInternal ?? '',
    })
    setModal({ mode: 'edit', id: sup.id })
  }

  function handleSave() {
    const now = new Date().toISOString()
    if (modal?.mode === 'add') {
      const newSup: Supplier = {
        id: generateId('sup'),
        nama: form.nama, alamat: form.alamat, telepon: form.telepon, email: form.email,
        npwp: form.npwp || undefined, kontakPerson: form.kontakPerson,
        noRekening: form.noRekening || undefined, namaBank: form.namaBank || undefined,
        keterangan: form.keterangan || undefined, status: form.status,
        catatanInternal: form.catatanInternal || undefined,
        createdAt: now, updatedAt: now,
      }
      db.supplier.push(newSup)
      showToast('Supplier berhasil ditambahkan')
    } else if (modal?.id) {
      const idx = db.supplier.findIndex(s => s.id === modal.id)
      if (idx !== -1) {
        Object.assign(db.supplier[idx], {
          ...form,
          npwp: form.npwp || undefined,
          noRekening: form.noRekening || undefined,
          namaBank: form.namaBank || undefined,
          keterangan: form.keterangan || undefined,
          catatanInternal: form.catatanInternal || undefined,
          updatedAt: now,
        })
        showToast('Supplier berhasil diperbarui')
      }
    }
    persistDb()
    setModal(null)
    forceUpdate(n => n + 1)
  }

  function askNonaktifkan(sup: Supplier) {
    setConfirm({ type: 'nonaktifkan', id: sup.id, nama: sup.nama })
  }

  function askHapus(sup: Supplier) {
    const hasPO = db.purchaseOrder.some(p => p.supplierId === sup.id)
    setConfirm({ type: hasPO ? 'hapus_blocked' : 'hapus', id: sup.id, nama: sup.nama })
  }

  function doConfirm() {
    if (!confirm) return
    if (confirm.type === 'nonaktifkan') {
      const idx = db.supplier.findIndex(s => s.id === confirm.id)
      if (idx !== -1) {
        db.supplier[idx].status = 'NONAKTIF'
        db.supplier[idx].updatedAt = new Date().toISOString()
        persistDb(); showToast('Supplier dinonaktifkan')
        forceUpdate(n => n + 1)
      }
    } else if (confirm.type === 'hapus') {
      const idx = db.supplier.findIndex(s => s.id === confirm.id)
      if (idx !== -1) {
        db.supplier.splice(idx, 1)
        persistDb(); showToast('Supplier dihapus')
        forceUpdate(n => n + 1)
      }
    }
    setConfirm(null)
  }

  const canDelete = (id: string) => !db.purchaseOrder.some(p => p.supplierId === id)

  return (
    <div className="space-y-4">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm">{toast}</div>
      )}

      {/* Inline confirm dialog */}
      {confirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 space-y-4">
            {confirm.type === 'hapus_blocked' ? (
              <>
                <p className="text-sm font-semibold text-red-700">Tidak bisa dihapus</p>
                <p className="text-sm text-gray-600">
                  Supplier <strong>{confirm.nama}</strong> sudah memiliki Purchase Order dan tidak bisa dihapus.
                  Nonaktifkan saja jika tidak ingin digunakan.
                </p>
                <button onClick={() => setConfirm(null)}
                  className="w-full py-2 bg-gray-100 rounded-lg text-sm text-gray-700 hover:bg-gray-200">
                  Tutup
                </button>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-gray-900">
                  {confirm.type === 'nonaktifkan' ? 'Nonaktifkan supplier?' : 'Hapus supplier?'}
                </p>
                <p className="text-sm text-gray-600">
                  Supplier <strong>{confirm.nama}</strong> akan {confirm.type === 'nonaktifkan' ? 'dinonaktifkan' : 'dihapus permanen'}.
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setConfirm(null)}
                    className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                    Batal
                  </button>
                  <button onClick={doConfirm}
                    className={`flex-1 py-2 rounded-lg text-sm text-white ${confirm.type === 'hapus' ? 'bg-red-600 hover:bg-red-700' : 'bg-yellow-600 hover:bg-yellow-700'}`}>
                    {confirm.type === 'nonaktifkan' ? 'Nonaktifkan' : 'Hapus'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Supplier</h1>
          <p className="text-sm text-gray-500">Kelola data supplier/vendor</p>
        </div>
        <button onClick={openAdd}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 transition-colors">
          + Tambah Supplier
        </button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Cari nama, kontak, kota, keterangan..."
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm flex-1 min-w-48" />
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusSupplier | '')}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="">Semua Status</option>
          <option value="AKTIF">Aktif</option>
          <option value="NONAKTIF">Nonaktif</option>
        </select>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Nama Supplier</th>
              <th className="px-4 py-3 text-left">Kontak Person</th>
              <th className="px-4 py-3 text-left">Telepon</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-center">Rating</th>
              <th className="px-4 py-3 text-left">Bergabung</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {list.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">Tidak ada data</td></tr>
            ) : list.map(sup => {
              const rating = getRating(sup.id)
              return (
                <tr key={sup.id} className={`hover:bg-gray-50/50 ${sup.status === 'NONAKTIF' ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{sup.nama}</p>
                    {sup.alamat && <p className="text-xs text-gray-400 truncate max-w-48">{sup.alamat}</p>}
                    {sup.catatanInternal && (
                      <p className="text-xs text-amber-600 truncate max-w-48 mt-0.5">📝 {sup.catatanInternal}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{sup.kontakPerson}</td>
                  <td className="px-4 py-3 text-gray-600">{sup.telepon}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{sup.email}</td>
                  <td className="px-4 py-3 text-center">
                    {rating !== null ? (
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-600">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {rating.toFixed(1)}
                        <span className="text-gray-400 font-normal">
                          ({db.ratingSupplier.filter(r => r.supplierId === sup.id).length}×)
                        </span>
                      </span>
                    ) : (
                      <span className="text-xs text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{formatTanggal(sup.createdAt)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      sup.status === 'AKTIF' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>{sup.status}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => openEdit(sup)}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium">Edit</button>
                      {sup.status === 'AKTIF' && (
                        <button onClick={() => askNonaktifkan(sup)}
                          className="text-xs text-yellow-600 hover:text-yellow-700 font-medium">Nonaktifkan</button>
                      )}
                      {canDelete(sup.id) && (
                        <button onClick={() => askHapus(sup)}
                          className="text-xs text-red-500 hover:text-red-600 font-medium">Hapus</button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Add/Edit */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-base font-semibold text-gray-900">
              {modal.mode === 'add' ? 'Tambah Supplier' : 'Edit Supplier'}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {([
                ['nama', 'Nama Supplier *', 'text', true],
                ['kontakPerson', 'Kontak Person *', 'text', true],
                ['telepon', 'Telepon *', 'text', true],
                ['email', 'Email *', 'email', true],
                ['alamat', 'Alamat', 'text', false],
                ['npwp', 'NPWP', 'text', false],
                ['noRekening', 'No. Rekening', 'text', false],
                ['namaBank', 'Nama Bank', 'text', false],
              ] as const).map(([key, label, type, req]) => (
                <div key={key} className={key === 'alamat' ? 'col-span-2' : ''}>
                  <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
                  <input
                    type={type}
                    value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm"
                    required={req}
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as StatusSupplier }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
                  <option value="AKTIF">Aktif</option>
                  <option value="NONAKTIF">Nonaktif</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
                <input value={form.keterangan} onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Catatan Internal</label>
                <input value={form.catatanInternal} onChange={e => setForm(f => ({ ...f, catatanInternal: e.target.value }))}
                  placeholder="Catatan internal procurement (tidak ditampilkan ke supplier)"
                  className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm" />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => setModal(null)}
                className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={!form.nama || !form.kontakPerson || !form.telepon || !form.email}
                className="flex-1 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
