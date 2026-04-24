import { useState } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import type { MetodePembayaranPGConfig, MetodePembayaranPG } from '@shared/types'
import { Plus, Edit2, CheckCircle, XCircle, Wifi } from 'lucide-react'

type FormState = Omit<MetodePembayaranPGConfig, 'id' | 'createdAt' | 'updatedAt'>

const emptyForm = (): FormState => ({
  nama: '', kode: 'VA_BCA', tipe: 'VA', isAktif: true, sortOrder: 1,
  simulasiParams: { durasiMenit: 60, instruksi: '' },
})

export function MetodePGPage() {
  const [methods, setMethods] = useState([...db.metodePembayaranPG])
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm())
  const [testModal, setTestModal] = useState<{ open: boolean; loading: boolean; result: string | null }>({ open: false, loading: false, result: null })

  const kodeOptions: MetodePembayaranPG[] = ['VA_BCA', 'VA_MANDIRI', 'VA_BRI', 'QRIS', 'GOPAY', 'OVO', 'DANA']

  function openAdd() { setEditId(null); setForm(emptyForm()); setShowModal(true) }
  function openEdit(m: MetodePembayaranPGConfig) {
    setEditId(m.id)
    setForm({ nama: m.nama, kode: m.kode, tipe: m.tipe, isAktif: m.isAktif, sortOrder: m.sortOrder, simulasiParams: { ...m.simulasiParams } })
    setShowModal(true)
  }

  function save() {
    if (!form.nama || !form.simulasiParams.instruksi) return
    const now = new Date().toISOString()
    if (editId) {
      const idx = db.metodePembayaranPG.findIndex(m => m.id === editId)
      if (idx >= 0) { db.metodePembayaranPG[idx] = { ...db.metodePembayaranPG[idx], ...form, updatedAt: now } }
    } else {
      db.metodePembayaranPG.push({ id: generateId('pg-met'), ...form, createdAt: now, updatedAt: now })
    }
    persistDb()
    setMethods([...db.metodePembayaranPG])
    setShowModal(false)
  }

  function toggleAktif(m: MetodePembayaranPGConfig) {
    const pending = db.transaksiPG.filter(t => t.metodeId === m.id && t.status === 'MENUNGGU')
    if (m.isAktif && pending.length > 0) {
      if (!confirm(`Ada ${pending.length} transaksi MENUNGGU. Tetap nonaktifkan?`)) return
    }
    const idx = db.metodePembayaranPG.findIndex(x => x.id === m.id)
    db.metodePembayaranPG[idx].isAktif = !m.isAktif
    db.metodePembayaranPG[idx].updatedAt = new Date().toISOString()
    persistDb()
    setMethods([...db.metodePembayaranPG])
  }

  function testKoneksi() {
    setTestModal({ open: true, loading: true, result: null })
    setTimeout(() => setTestModal({ open: true, loading: false, result: '✅ Gateway simulasi merespon normal. Latensi: 120ms' }), 1500)
  }

  const tipeColor: Record<string, string> = {
    VA: 'bg-blue-100 text-blue-700',
    QRIS: 'bg-purple-100 text-purple-700',
    EWALLET: 'bg-green-100 text-green-700',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Metode Pembayaran</h1>
          <p className="text-gray-500 text-sm mt-1">Konfigurasi metode payment gateway yang tersedia</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Metode
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="text-left p-3">Sort</th>
              <th className="text-left p-3">Nama</th>
              <th className="text-left p-3">Kode</th>
              <th className="text-left p-3">Tipe</th>
              <th className="text-left p-3">Durasi (mnt)</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {methods.sort((a, b) => a.sortOrder - b.sortOrder).map(m => (
              <tr key={m.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="p-3 text-gray-500">{m.sortOrder}</td>
                <td className="p-3 font-medium text-gray-900">{m.nama}</td>
                <td className="p-3 font-mono text-xs text-gray-600">{m.kode}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${tipeColor[m.tipe]}`}>{m.tipe}</span></td>
                <td className="p-3">{m.simulasiParams.durasiMenit}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${m.isAktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {m.isAktif ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(m)} className="text-gray-400 hover:text-primary-600"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => toggleAktif(m)} className={`${m.isAktif ? 'text-gray-400 hover:text-red-600' : 'text-gray-400 hover:text-green-600'}`}>
                      {m.isAktif ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                    </button>
                    <button onClick={testKoneksi} className="text-gray-400 hover:text-blue-600"><Wifi className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Form Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-semibold">{editId ? 'Edit' : 'Tambah'} Metode</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-700">Nama</label>
                <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-700">Kode</label>
                  <select value={form.kode} onChange={e => setForm(f => ({ ...f, kode: e.target.value as MetodePembayaranPG }))}
                    className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    {kodeOptions.map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Tipe</label>
                  <select value={form.tipe} onChange={e => setForm(f => ({ ...f, tipe: e.target.value as 'VA' | 'QRIS' | 'EWALLET' }))}
                    className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    <option value="VA">VA</option><option value="QRIS">QRIS</option><option value="EWALLET">EWALLET</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-700">Sort Order</label>
                  <input type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: +e.target.value }))}
                    className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Durasi (menit)</label>
                  <input type="number" value={form.simulasiParams.durasiMenit} onChange={e => setForm(f => ({ ...f, simulasiParams: { ...f.simulasiParams, durasiMenit: +e.target.value } }))}
                    className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Prefix Nomor (opsional)</label>
                <input value={form.simulasiParams.prefixNomor ?? ''} onChange={e => setForm(f => ({ ...f, simulasiParams: { ...f.simulasiParams, prefixNomor: e.target.value } }))}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Instruksi Pembayaran</label>
                <textarea value={form.simulasiParams.instruksi} onChange={e => setForm(f => ({ ...f, simulasiParams: { ...f.simulasiParams, instruksi: e.target.value } }))}
                  rows={2} className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isAktif} onChange={e => setForm(f => ({ ...f, isAktif: e.target.checked }))} />
                Aktif
              </label>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={save} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* Test Modal */}
      {testModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6 text-center space-y-4">
            {testModal.loading ? (
              <>
                <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-gray-600">Menghubungi gateway...</p>
              </>
            ) : (
              <>
                <p className="text-green-600 font-semibold text-lg">{testModal.result}</p>
                <button onClick={() => setTestModal({ open: false, loading: false, result: null })}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">Tutup</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
