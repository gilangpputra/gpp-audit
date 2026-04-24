import { useState } from 'react'
import { db } from '@shared/index'
import { useCommerceStore } from '../../../store/commerceStore'
import type { TipeOutlet } from '@shared/types'
import { Plus, Store, MapPin, X } from 'lucide-react'

const TIPE_OPTIONS: TipeOutlet[] = ['KANTIN', 'KOPERASI', 'WARUNG', 'LAINNYA']

interface OutletForm {
  nama: string
  tipe: TipeOutlet
  lokasi: string
  deskripsi: string
  status: 'BUKA' | 'TUTUP'
}

const EMPTY_FORM: OutletForm = {
  nama: '', tipe: 'KANTIN', lokasi: '', deskripsi: '', status: 'BUKA',
}

export function OutletPage() {
  const { addOutlet, updateOutlet } = useCommerceStore()
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<OutletForm>(EMPTY_FORM)
  const [, forceUpdate] = useState(0)

  function openAdd() {
    setEditId(null)
    setForm(EMPTY_FORM)
    setShowModal(true)
  }

  function openEdit(id: string) {
    const o = db.outlet.find(x => x.id === id)
    if (!o) return
    setEditId(id)
    setForm({
      nama: o.nama,
      tipe: o.tipe,
      lokasi: o.lokasi,
      deskripsi: o.deskripsi ?? '',
      status: o.status ?? 'BUKA',
    })
    setShowModal(true)
  }

  function handleSave() {
    if (!form.nama.trim() || !form.lokasi.trim()) return
    if (editId) {
      updateOutlet(editId, {
        nama: form.nama,
        tipe: form.tipe,
        lokasi: form.lokasi,
        deskripsi: form.deskripsi,
        status: form.status,
        aktif: form.status === 'BUKA',
      })
    } else {
      addOutlet({
        nama: form.nama,
        tipe: form.tipe,
        lokasi: form.lokasi,
        deskripsi: form.deskripsi,
        status: form.status,
        aktif: form.status === 'BUKA',
      })
    }
    setShowModal(false)
    forceUpdate(n => n + 1)
  }

  const outlets = db.outlet

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Manajemen Outlet</h2>
          <p className="text-xs text-gray-500 mt-0.5">{outlets.length} outlet terdaftar</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-1.5 bg-primary-600 text-white text-sm font-semibold px-3 py-2 rounded-xl hover:bg-primary-700 transition-colors">
          <Plus className="w-4 h-4" />
          Tambah Outlet
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {outlets.map(o => {
          const jumlahProduk = db.produk.filter(p => p.outlet_id === o.id && p.aktif).length
          const kasir = o.kasirAktif ? db.staf?.find?.((s: { id: string }) => s.id === o.kasirAktif) : null
          return (
            <div key={o.id} className="bg-white border border-gray-100 rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                    <Store className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{o.nama}</p>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{o.tipe}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    (o.status ?? (o.aktif ? 'BUKA' : 'TUTUP')) === 'BUKA'
                      ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {o.status ?? (o.aktif ? 'BUKA' : 'TUTUP')}
                  </span>
                  <button onClick={() => openEdit(o.id)}
                    className="text-xs text-primary-600 hover:underline font-medium">
                    Edit
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                {o.lokasi}
              </div>

              {o.deskripsi && (
                <p className="text-xs text-gray-400">{o.deskripsi}</p>
              )}

              <div className="flex gap-4 pt-1 border-t border-gray-50 text-xs text-gray-500">
                <span><span className="font-semibold text-gray-900">{jumlahProduk}</span> produk aktif</span>
                {kasir && <span>Kasir: <span className="font-medium text-gray-700">{(kasir as { nama: string }).nama}</span></span>}
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md z-10">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-sm">{editId ? 'Edit Outlet' : 'Tambah Outlet'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nama Outlet <span className="text-red-500">*</span></label>
                <input
                  value={form.nama}
                  onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                  placeholder="Nama outlet..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tipe</label>
                  <select
                    value={form.tipe}
                    onChange={e => setForm(f => ({ ...f, tipe: e.target.value as TipeOutlet }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                    {TIPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm(f => ({ ...f, status: e.target.value as 'BUKA' | 'TUTUP' }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                    <option value="BUKA">BUKA</option>
                    <option value="TUTUP">TUTUP</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Lokasi <span className="text-red-500">*</span></label>
                <input
                  value={form.lokasi}
                  onChange={e => setForm(f => ({ ...f, lokasi: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                  placeholder="Lokasi outlet..."
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea
                  value={form.deskripsi}
                  onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none"
                  placeholder="Deskripsi singkat (opsional)..."
                />
              </div>
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={!form.nama.trim() || !form.lokasi.trim()}
                className="px-4 py-2 text-sm font-semibold bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors">
                {editId ? 'Simpan' : 'Tambah'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
