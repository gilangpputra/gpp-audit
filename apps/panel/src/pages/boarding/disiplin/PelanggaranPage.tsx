import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { AlertTriangle, Plus, CheckCircle, XCircle } from 'lucide-react'
import type { KategoriPelanggaran, StatusSanksi } from '@shared/types'

const KATEGORI_COLOR: Record<KategoriPelanggaran, string> = {
  RINGAN: 'bg-yellow-100 text-yellow-700',
  SEDANG: 'bg-orange-100 text-orange-700',
  BERAT: 'bg-red-100 text-red-700',
}
const SANKSI_COLOR: Record<StatusSanksi, string> = {
  AKTIF: 'bg-red-100 text-red-700',
  SELESAI: 'bg-green-100 text-green-700',
  DIBATALKAN: 'bg-gray-100 text-gray-500',
}

export function PelanggaranPage() {
  const { getPelanggaranByAsrama, getKategoriPelanggaran, createPelanggaran, updateStatusSanksi } = useBoardingStore()
  const [filterAsrama, setFilterAsrama] = useState(db.asrama[0]?.id ?? '')
  const [showForm, setShowForm] = useState(false)
  const [, forceUpdate] = useState(0)

  const kategoriList = getKategoriPelanggaran().filter(k => k.isAktif)
  const pelanggaranList = getPelanggaranByAsrama(filterAsrama)
  const santriAsrama = db.alokasiKamar
    .filter(a => a.asramaId === filterAsrama && a.status === 'AKTIF')
    .map(a => db.masterSantri.find(s => s.id === a.santriId))
    .filter(Boolean)

  const initForm = { santriId: '', kategoriId: '', deskripsi: '', tanggal: new Date().toISOString().slice(0, 10), sanksi: '', musyrifId: 'staf-013' }
  const [form, setForm] = useState(initForm)

  function handleSave() {
    if (!form.santriId || !form.kategoriId || !form.deskripsi) return
    const kat = kategoriList.find(k => k.id === form.kategoriId)
    if (!kat) return
    createPelanggaran({
      santriId: form.santriId,
      asramaId: filterAsrama,
      kategoriId: form.kategoriId,
      deskripsi: form.deskripsi,
      poin: kat.poin,
      tanggal: form.tanggal,
      musyrifId: form.musyrifId,
      sanksi: form.sanksi || undefined,
      statusSanksi: 'AKTIF',
    })
    setShowForm(false)
    setForm(initForm)
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Catatan Pelanggaran</h1>
          <p className="text-sm text-gray-500">Rekam dan kelola pelanggaran tata tertib santri</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Catat Pelanggaran
        </button>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-600">Asrama:</label>
        <select value={filterAsrama} onChange={e => setFilterAsrama(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
          {db.asrama.filter(a => a.isAktif).map(a => (
            <option key={a.id} value={a.id}>{a.nama}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500" />
          <span className="text-sm font-semibold text-gray-700">{pelanggaranList.length} catatan pelanggaran</span>
        </div>
        <div className="divide-y divide-gray-50">
          {pelanggaranList.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-gray-400">Belum ada catatan pelanggaran</div>
          )}
          {pelanggaranList.map(p => {
            const santri = db.masterSantri.find(s => s.id === p.santriId)
            const kat = db.kategoriPelanggaranConfig.find(k => k.id === p.kategoriId)
            return (
              <div key={p.id} className="px-4 py-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-gray-800">{santri?.nama_lengkap ?? p.santriId}</p>
                      {kat && <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${KATEGORI_COLOR[kat.kategori]}`}>{kat.nama}</span>}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${SANKSI_COLOR[p.statusSanksi]}`}>{p.statusSanksi}</span>
                    </div>
                    <p className="text-xs text-gray-600">{p.deskripsi}</p>
                    {p.sanksi && <p className="text-xs text-orange-600 mt-0.5">Sanksi: {p.sanksi}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">{p.tanggal} · -{p.poin} poin</p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {p.statusSanksi === 'AKTIF' && (
                      <>
                        <button onClick={() => { updateStatusSanksi(p.id, 'SELESAI'); forceUpdate(n => n + 1) }}
                          className="flex items-center gap-1 text-xs text-green-600 hover:underline">
                          <CheckCircle className="w-3.5 h-3.5" /> Selesai
                        </button>
                        <button onClick={() => { updateStatusSanksi(p.id, 'DIBATALKAN'); forceUpdate(n => n + 1) }}
                          className="flex items-center gap-1 text-xs text-gray-500 hover:underline">
                          <XCircle className="w-3.5 h-3.5" /> Batal
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-900">Catat Pelanggaran</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Santri</label>
                <select value={form.santriId} onChange={e => setForm(f => ({ ...f, santriId: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="">-- Pilih Santri --</option>
                  {santriAsrama.map(s => s && <option key={s.id} value={s.id}>{s.nama_lengkap} — {s.kelas}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Jenis Pelanggaran</label>
                <select value={form.kategoriId} onChange={e => setForm(f => ({ ...f, kategoriId: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="">-- Pilih Kategori --</option>
                  {kategoriList.map(k => <option key={k.id} value={k.id}>{k.nama} (-{k.poin} poin)</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Deskripsi Kejadian</label>
                <textarea value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows={2} />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Sanksi (opsional)</label>
                <input value={form.sanksi} onChange={e => setForm(f => ({ ...f, sanksi: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Tindak lanjut..." />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal</label>
                <input type="date" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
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
