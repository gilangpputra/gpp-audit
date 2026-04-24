import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { Heart, Plus, AlertTriangle } from 'lucide-react'
import type { KategoriSakit, StatusKunjunganUKS } from '@shared/types'

const KATEGORI_COLOR: Record<KategoriSakit, string> = {
  RINGAN: 'bg-green-100 text-green-700',
  SEDANG: 'bg-yellow-100 text-yellow-700',
  BERAT: 'bg-red-100 text-red-700',
}
const STATUS_COLOR: Record<StatusKunjunganUKS, string> = {
  SEDANG_DITANGANI: 'bg-blue-100 text-blue-700',
  DIRUJUK: 'bg-purple-100 text-purple-700',
  SUDAH_PULANG: 'bg-gray-100 text-gray-600',
}

export function KunjunganUKSPage() {
  const { getKunjunganByAsrama, createKunjungan, updateStatusKunjungan } = useBoardingStore()
  const [filterAsrama, setFilterAsrama] = useState(db.asrama[0]?.id ?? '')
  const [showForm, setShowForm] = useState(false)
  const [rujukanId, setRujukanId] = useState<string | null>(null)
  const [rujukanKe, setRujukanKe] = useState('')
  const [, forceUpdate] = useState(0)

  const kunjunganList = getKunjunganByAsrama(filterAsrama)
  const aktif = kunjunganList.filter(k => k.status === 'SEDANG_DITANGANI')

  const initForm = {
    santriId: '', keluhan: '', diagnosa: '', penanganan: '',
    kategori: 'RINGAN' as KategoriSakit, petugasId: 'staf-019',
    tanggal: new Date().toISOString().slice(0, 10), status: 'SEDANG_DITANGANI' as StatusKunjunganUKS,
  }
  const [form, setForm] = useState(initForm)

  const santriAsrama = db.alokasiKamar
    .filter(a => a.asramaId === filterAsrama && a.status === 'AKTIF')
    .map(a => db.masterSantri.find(s => s.id === a.santriId))
    .filter(Boolean)

  function handleSave() {
    if (!form.santriId || !form.keluhan || !form.penanganan) return
    createKunjungan({ ...form, asramaId: filterAsrama })
    setShowForm(false)
    setForm(initForm)
    forceUpdate(n => n + 1)
  }

  function handleRujuk(id: string) {
    if (!rujukanKe.trim()) return
    updateStatusKunjungan(id, 'DIRUJUK', rujukanKe)
    setRujukanId(null)
    setRujukanKe('')
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Kunjungan UKS</h1>
          <p className="text-sm text-gray-500">Rekam kunjungan dan penanganan kesehatan santri</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Catat Kunjungan
        </button>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-600">Asrama:</label>
        <select value={filterAsrama} onChange={e => setFilterAsrama(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
          {db.asrama.filter(a => a.isAktif).map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
      </div>

      {aktif.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-blue-600 shrink-0" />
          <p className="text-sm text-blue-800 font-medium">{aktif.length} santri sedang dalam penanganan UKS</p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <Heart className="w-4 h-4 text-red-500" />
          <span className="text-sm font-semibold text-gray-700">{kunjunganList.length} riwayat kunjungan</span>
        </div>
        <div className="divide-y divide-gray-50">
          {kunjunganList.length === 0 && <div className="px-4 py-8 text-center text-sm text-gray-400">Belum ada kunjungan UKS</div>}
          {kunjunganList.map(k => {
            const santri = db.masterSantri.find(s => s.id === k.santriId)
            return (
              <div key={k.id} className="px-4 py-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-gray-800">{santri?.nama_lengkap}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${KATEGORI_COLOR[k.kategori]}`}>{k.kategori}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[k.status]}`}>{k.status.replace('_', ' ')}</span>
                    </div>
                    <p className="text-xs text-gray-600">Keluhan: {k.keluhan}</p>
                    <p className="text-xs text-gray-500 mt-0.5">Penanganan: {k.penanganan}</p>
                    {k.rujukanKe && <p className="text-xs text-purple-600 mt-0.5">Dirujuk ke: {k.rujukanKe}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">{k.tanggal}</p>
                  </div>
                  {k.status === 'SEDANG_DITANGANI' && (
                    <div className="flex gap-2 ml-4">
                      <button onClick={() => { updateStatusKunjungan(k.id, 'SUDAH_PULANG'); forceUpdate(n => n + 1) }}
                        className="text-xs text-green-600 hover:underline">Pulang</button>
                      <button onClick={() => setRujukanId(k.id)}
                        className="text-xs text-purple-600 hover:underline">Rujuk</button>
                    </div>
                  )}
                </div>
                {rujukanId === k.id && (
                  <div className="mt-2 flex gap-2">
                    <input value={rujukanKe} onChange={e => setRujukanKe(e.target.value)}
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-xs" placeholder="Nama RS / Puskesmas tujuan..." />
                    <button onClick={() => handleRujuk(k.id)} className="px-3 py-1 bg-purple-600 text-white rounded text-xs">Konfirmasi</button>
                    <button onClick={() => setRujukanId(null)} className="text-xs text-gray-500 hover:underline">Batal</button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-base font-semibold text-gray-900">Catat Kunjungan UKS</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Santri</label>
                <select value={form.santriId} onChange={e => setForm(f => ({ ...f, santriId: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="">-- Pilih Santri --</option>
                  {santriAsrama.map(s => s && <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Keluhan</label>
                <textarea value={form.keluhan} onChange={e => setForm(f => ({ ...f, keluhan: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows={2} />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Diagnosa (opsional)</label>
                <input value={form.diagnosa} onChange={e => setForm(f => ({ ...f, diagnosa: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Penanganan</label>
                <textarea value={form.penanganan} onChange={e => setForm(f => ({ ...f, penanganan: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows={2} />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Kategori</label>
                <select value={form.kategori} onChange={e => setForm(f => ({ ...f, kategori: e.target.value as KategoriSakit }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="RINGAN">Ringan</option>
                  <option value="SEDANG">Sedang</option>
                  <option value="BERAT">Berat</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={handleSave} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
