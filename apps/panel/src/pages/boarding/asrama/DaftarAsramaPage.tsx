import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { Building2, Plus, Edit2, ToggleLeft, ToggleRight, Users, BedDouble } from 'lucide-react'
import type { Asrama } from '@shared/types'

const EMPTY: Omit<Asrama, 'id' | 'createdAt' | 'updatedAt'> = {
  nama: '', gender: 'PUTRA', kapasitas: 30, musyrifId: '', musyrifNama: '', lokasi: '', fasilitas: '', isAktif: true,
}

export function DaftarAsramaPage() {
  const { createAsrama, updateAsrama, toggleAsramaAktif, getAlokasiAktif } = useBoardingStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Asrama | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [, forceUpdate] = useState(0)

  const asramaList = db.asrama
  const alokasiAktif = getAlokasiAktif()
  const stafList = db.staf.filter(s => s.aktif && (s.role.includes('MUSYRIF') || s.role.includes('KEPALA_ASRAMA')))

  function openCreate() { setEditing(null); setForm(EMPTY); setModalOpen(true) }
  function openEdit(a: Asrama) {
    setEditing(a)
    setForm({ nama: a.nama, gender: a.gender, kapasitas: a.kapasitas, musyrifId: a.musyrifId, musyrifNama: a.musyrifNama, lokasi: a.lokasi, fasilitas: a.fasilitas ?? '', isAktif: a.isAktif })
    setModalOpen(true)
  }

  function handleSubmit() {
    if (!form.nama || !form.musyrifId) return
    if (editing) {
      updateAsrama(editing.id, { ...form, musyrifNama: db.staf.find(s => s.id === form.musyrifId)?.nama ?? form.musyrifNama })
    } else {
      createAsrama({ ...form, musyrifNama: db.staf.find(s => s.id === form.musyrifId)?.nama ?? '' })
    }
    setModalOpen(false)
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Daftar Asrama</h1>
          <p className="text-sm text-gray-500">{asramaList.filter(a => a.isAktif).length} asrama aktif</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Asrama
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {asramaList.map(a => {
          const kamarAsrama = db.kamar.filter(k => k.asramaId === a.id && k.isAktif)
          const penghuni = alokasiAktif.filter(al => al.asramaId === a.id).length
          const pct = a.kapasitas > 0 ? Math.round((penghuni / a.kapasitas) * 100) : 0
          return (
            <div key={a.id} className={`bg-white rounded-xl border p-5 ${!a.isAktif ? 'opacity-60 border-gray-200' : 'border-gray-200 hover:border-primary-200'}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${a.gender === 'PUTRA' ? 'bg-blue-50' : 'bg-pink-50'}`}>
                    <Building2 className={`w-5 h-5 ${a.gender === 'PUTRA' ? 'text-blue-600' : 'text-pink-600'}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{a.nama}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${a.gender === 'PUTRA' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>
                      {a.gender}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(a)} className="p-1.5 text-gray-400 hover:text-primary-600 rounded">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => { toggleAsramaAktif(a.id); forceUpdate(n => n + 1) }} className="p-1.5 text-gray-400 hover:text-amber-600 rounded">
                    {a.isAktif ? <ToggleRight className="w-5 h-5 text-green-500" /> : <ToggleLeft className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span>{penghuni}/{a.kapasitas} santri</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <BedDouble className="w-4 h-4 text-gray-400" />
                  <span>{kamarAsrama.length} kamar</span>
                </div>
              </div>

              <div className="w-full bg-gray-100 rounded-full h-1.5 mb-1">
                <div
                  className={`h-1.5 rounded-full ${pct > 85 ? 'bg-red-400' : pct > 60 ? 'bg-amber-400' : 'bg-green-400'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-xs text-gray-400">{pct}% terisi</p>

              <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 space-y-0.5">
                <p>Musyrif: {a.musyrifNama}</p>
                <p>Lokasi: {a.lokasi}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-5 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">{editing ? 'Edit Asrama' : 'Tambah Asrama Baru'}</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Nama Asrama</label>
                <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Asrama Putra Al-Amin" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Gender</label>
                  <select value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value as 'PUTRA' | 'PUTRI' }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <option value="PUTRA">Putra</option>
                    <option value="PUTRI">Putri</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Kapasitas</label>
                  <input type="number" value={form.kapasitas} onChange={e => setForm(f => ({ ...f, kapasitas: parseInt(e.target.value) || 0 }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Musyrif / Kepala Asrama</label>
                <select value={form.musyrifId} onChange={e => setForm(f => ({ ...f, musyrifId: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="">-- Pilih Musyrif --</option>
                  {stafList.map(s => <option key={s.id} value={s.id}>{s.nama} ({s.role.join(', ')})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Lokasi</label>
                <input value={form.lokasi} onChange={e => setForm(f => ({ ...f, lokasi: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Gedung A, Blok Barat" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Fasilitas</label>
                <textarea value={form.fasilitas} onChange={e => setForm(f => ({ ...f, fasilitas: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows={2} placeholder="Kamar mandi, WiFi, ..." />
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={handleSubmit} disabled={!form.nama || !form.musyrifId}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
                {editing ? 'Simpan Perubahan' : 'Tambah Asrama'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
