import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { BedDouble, Plus, ToggleLeft, ToggleRight, Users, ChevronDown } from 'lucide-react'
import type { Kamar } from '@shared/types'

const EMPTY_KAMAR = { asramaId: '', namaKamar: '', lantai: 1, kapasitas: 6, jumlahIsi: 0, isAktif: true }

export function KamarPage() {
  const { createKamar, updateKamar, toggleKamarAktif } = useBoardingStore()
  const [selectedAsrama, setSelectedAsrama] = useState<string>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingKamar, setEditingKamar] = useState<Kamar | null>(null)
  const [form, setForm] = useState(EMPTY_KAMAR)
  const [, forceUpdate] = useState(0)

  const asramaList = db.asrama.filter(a => a.isAktif)
  const kamarAll = db.kamar
  const kamarFiltered = selectedAsrama === 'all' ? kamarAll : kamarAll.filter(k => k.asramaId === selectedAsrama)

  function openCreate() { setEditingKamar(null); setForm(EMPTY_KAMAR); setModalOpen(true) }
  function openEdit(k: Kamar) {
    setEditingKamar(k)
    setForm({ asramaId: k.asramaId, namaKamar: k.namaKamar, lantai: k.lantai, kapasitas: k.kapasitas, jumlahIsi: k.jumlahIsi, isAktif: k.isAktif })
    setModalOpen(true)
  }

  function handleSubmit() {
    if (!form.namaKamar || !form.asramaId) return
    if (editingKamar) {
      updateKamar(editingKamar.id, { namaKamar: form.namaKamar, lantai: form.lantai, kapasitas: form.kapasitas, isAktif: form.isAktif })
    } else {
      createKamar(form)
    }
    setModalOpen(false)
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Manajemen Kamar</h1>
          <p className="text-sm text-gray-500">{kamarAll.filter(k => k.isAktif).length} kamar aktif</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Kamar
        </button>
      </div>

      {/* Filter Asrama */}
      <div className="flex items-center gap-2">
        <div className="relative">
          <select value={selectedAsrama} onChange={e => setSelectedAsrama(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm bg-white">
            <option value="all">Semua Asrama</option>
            {asramaList.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
        <span className="text-xs text-gray-500">{kamarFiltered.length} kamar ditampilkan</span>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Kamar</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Asrama</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Lantai</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600">Isi/Kapasitas</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {kamarFiltered.map(k => {
              const asrama = db.asrama.find(a => a.id === k.asramaId)
              const pct = k.kapasitas > 0 ? Math.round((k.jumlahIsi / k.kapasitas) * 100) : 0
              return (
                <tr key={k.id} className={`hover:bg-gray-50 ${!k.isAktif ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <BedDouble className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-gray-800">{k.namaKamar}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${asrama?.gender === 'PUTRA' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'}`}>
                      {asrama?.nama ?? '-'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">Lantai {k.lantai}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-sm font-medium text-gray-800">
                        <Users className="w-3.5 h-3.5 inline mr-1 text-gray-400" />
                        {k.jumlahIsi}/{k.kapasitas}
                      </span>
                      <div className="w-20 bg-gray-100 rounded-full h-1">
                        <div className={`h-1 rounded-full ${pct > 85 ? 'bg-red-400' : pct > 60 ? 'bg-amber-400' : 'bg-green-400'}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${k.isAktif ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {k.isAktif ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(k)} className="p-1.5 text-gray-400 hover:text-primary-600 rounded text-xs">Edit</button>
                      <button onClick={() => { toggleKamarAktif(k.id); forceUpdate(n => n + 1) }}
                        className="p-1.5 text-gray-400 hover:text-amber-600 rounded">
                        {k.isAktif ? <ToggleRight className="w-4 h-4 text-green-500" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {kamarFiltered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400 text-sm">Belum ada kamar</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">{editingKamar ? 'Edit Kamar' : 'Tambah Kamar'}</h2>
            </div>
            <div className="p-4 space-y-3">
              {!editingKamar && (
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Asrama</label>
                  <select value={form.asramaId} onChange={e => setForm(f => ({ ...f, asramaId: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <option value="">-- Pilih Asrama --</option>
                    {asramaList.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Nama Kamar</label>
                <input value={form.namaKamar} onChange={e => setForm(f => ({ ...f, namaKamar: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Kamar 1A" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Lantai</label>
                  <input type="number" value={form.lantai} onChange={e => setForm(f => ({ ...f, lantai: parseInt(e.target.value) || 1 }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" min={1} />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Kapasitas</label>
                  <input type="number" value={form.kapasitas} onChange={e => setForm(f => ({ ...f, kapasitas: parseInt(e.target.value) || 1 }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" min={1} />
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={handleSubmit} disabled={!form.namaKamar || (!editingKamar && !form.asramaId)}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
                {editingKamar ? 'Simpan' : 'Tambah'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
