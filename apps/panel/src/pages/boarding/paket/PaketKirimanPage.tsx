import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { Package, Plus, Clock, CheckCircle } from 'lucide-react'
import type { StatusPaket } from '@shared/types'

const STATUS_COLOR: Record<StatusPaket, string> = {
  MENUNGGU_PENGAMBILAN: 'bg-yellow-100 text-yellow-700',
  SUDAH_DIAMBIL: 'bg-green-100 text-green-700',
  DIKEMBALIKAN: 'bg-gray-100 text-gray-600',
}

export function PaketKirimanPage() {
  const { getPaketByAsrama, createPaket, konfirmasiPengambilan } = useBoardingStore()
  const [filterAsrama, setFilterAsrama] = useState(db.asrama[0]?.id ?? '')
  const [showForm, setShowForm] = useState(false)
  const [konfirmasiId, setKonfirmasiId] = useState<string | null>(null)
  const [diambilOleh, setDiambilOleh] = useState('')
  const [, forceUpdate] = useState(0)

  const paketList = getPaketByAsrama(filterAsrama)
  const menunggu = paketList.filter(p => p.status === 'MENUNGGU_PENGAMBILAN')

  const santriAsrama = db.alokasiKamar
    .filter(a => a.asramaId === filterAsrama && a.status === 'AKTIF')
    .map(a => db.masterSantri.find(s => s.id === a.santriId))
    .filter(Boolean)

  const initForm = {
    santriId: '', pengirim: '', deskripsi: '',
    tanggalTiba: new Date().toISOString().slice(0, 10),
    status: 'MENUNGGU_PENGAMBILAN' as StatusPaket,
    petugasId: 'staf-016',
  }
  const [form, setForm] = useState(initForm)

  function handleSave() {
    if (!form.santriId || !form.pengirim || !form.deskripsi) return
    createPaket({ ...form, asramaId: filterAsrama })
    setShowForm(false)
    setForm(initForm)
    forceUpdate(n => n + 1)
  }

  function handleKonfirmasi(id: string) {
    if (!diambilOleh.trim()) return
    konfirmasiPengambilan(id, diambilOleh)
    setKonfirmasiId(null)
    setDiambilOleh('')
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Paket Kiriman</h1>
          <p className="text-sm text-gray-500">Kelola paket kiriman untuk santri dari keluarga</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Catat Paket Masuk
        </button>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-600">Asrama:</label>
        <select value={filterAsrama} onChange={e => setFilterAsrama(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
          {db.asrama.filter(a => a.isAktif).map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {[
          { label: 'Menunggu Pengambilan', value: menunggu.length, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
          { label: 'Total Paket Masuk', value: paketList.length, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
        ].map(card => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
            <div className={`p-2 rounded-lg ${card.bg}`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <div>
              <p className="text-xs text-gray-500">{card.label}</p>
              <p className="text-xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-700">Daftar Paket</p>
        </div>
        <div className="divide-y divide-gray-50">
          {paketList.length === 0 && <div className="px-4 py-8 text-center text-sm text-gray-400">Belum ada paket kiriman</div>}
          {paketList.map(p => {
            const santri = db.masterSantri.find(s => s.id === p.santriId)
            return (
              <div key={p.id} className="px-4 py-3">
                <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                    <Package className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-medium text-gray-800">{santri?.nama_lengkap}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[p.status]}`}>
                          {p.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">Dari: {p.pengirim}</p>
                      <p className="text-xs text-gray-500">{p.deskripsi}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Tiba: {p.tanggalTiba}
                        {p.tanggalDiambil && <span> · Diambil: {p.tanggalDiambil}</span>}
                      </p>
                    </div>
                  </div>
                  {p.status === 'MENUNGGU_PENGAMBILAN' && (
                    <button onClick={() => { setKonfirmasiId(p.id); setDiambilOleh('') }}
                      className="flex items-center gap-1 text-xs text-green-600 hover:underline ml-4">
                      <CheckCircle className="w-3.5 h-3.5" /> Konfirmasi Ambil
                    </button>
                  )}
                </div>
                {konfirmasiId === p.id && (
                  <div className="mt-2 flex gap-2">
                    <input value={diambilOleh} onChange={e => setDiambilOleh(e.target.value)}
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-xs" placeholder="Nama santri yang mengambil..." />
                    <button onClick={() => handleKonfirmasi(p.id)} className="px-3 py-1 bg-green-600 text-white rounded text-xs">OK</button>
                    <button onClick={() => setKonfirmasiId(null)} className="text-xs text-gray-500 hover:underline">Batal</button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-900">Catat Paket Masuk</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Santri Penerima</label>
                <select value={form.santriId} onChange={e => setForm(f => ({ ...f, santriId: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="">-- Pilih Santri --</option>
                  {santriAsrama.map(s => s && <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Pengirim</label>
                <input value={form.pengirim} onChange={e => setForm(f => ({ ...f, pengirim: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Nama pengirim / hubungan..." />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Isi / Deskripsi Paket</label>
                <textarea value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows={2} />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal Tiba</label>
                <input type="date" value={form.tanggalTiba} onChange={e => setForm(f => ({ ...f, tanggalTiba: e.target.value }))}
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
