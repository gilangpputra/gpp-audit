import { useState } from 'react'
import { db } from '@shared/index'
import { generateId, persistDb } from '@shared/index'
import type { TamuAsrama } from '@shared/types'
import { UserPlus, Check } from 'lucide-react'

export function TamuKeamananPage() {
  const [asramaFilter, setAsramaFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [tamu, setTamu] = useState(db.tamuAsrama)
  const [form, setForm] = useState({
    asramaId: db.asrama[0]?.id ?? '',
    santriId: '',
    namaTamu: '',
    hubungan: '',
    tujuan: '',
    tanggalKunjungan: new Date().toISOString().slice(0, 10),
    jamMasuk: new Date().toTimeString().slice(0, 5),
  })

  const asramaList = db.asrama.filter(a => a.isAktif)

  const filtered = tamu.filter(t =>
    (asramaFilter === 'all' || t.asramaId === asramaFilter) &&
    (statusFilter === 'all' || t.status === statusFilter)
  )

  const santriOptions = db.masterSantri.filter(s => !form.asramaId ||
    db.alokasiKamar.some(a => a.santriId === s.id && a.status === 'AKTIF' &&
      db.kamar.find(k => k.id === a.kamarId)?.asramaId === form.asramaId)
  )

  function handleCatat(e: React.FormEvent) {
    e.preventDefault()
    if (!form.santriId || !form.namaTamu || !form.hubungan || !form.tujuan) return
    const now = new Date().toISOString()
    const newTamu: TamuAsrama = {
      id: generateId('tamu'),
      asramaId: form.asramaId,
      santriId: form.santriId,
      namaTamu: form.namaTamu,
      hubungan: form.hubungan,
      tujuan: form.tujuan,
      tanggalKunjungan: form.tanggalKunjungan,
      jamMasuk: form.jamMasuk,
      status: 'DALAM_KUNJUNGAN',
      petugasId: 'staf-016',
      createdAt: now,
      updatedAt: now,
    }
    db.tamuAsrama.push(newTamu)
    persistDb()
    setTamu([...db.tamuAsrama])
    setShowForm(false)
    setForm(f => ({ ...f, santriId: '', namaTamu: '', hubungan: '', tujuan: '' }))
  }

  function handleSelesai(id: string) {
    const idx = db.tamuAsrama.findIndex(t => t.id === id)
    if (idx === -1) return
    const now = new Date().toISOString()
    db.tamuAsrama[idx] = {
      ...db.tamuAsrama[idx],
      status: 'SUDAH_SELESAI',
      jamKeluar: new Date().toTimeString().slice(0, 5),
      updatedAt: now,
    }
    persistDb()
    setTamu([...db.tamuAsrama])
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Tamu & Keamanan</h1>
          <p className="text-sm text-gray-500 mt-0.5">Buku tamu kunjungan ke asrama</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
          <UserPlus className="w-4 h-4" /> Catat Tamu
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-3">
        <select value={asramaFilter} onChange={e => setAsramaFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="all">Semua Asrama</option>
          {asramaList.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="all">Semua Status</option>
          <option value="DALAM_KUNJUNGAN">Dalam Kunjungan</option>
          <option value="SUDAH_SELESAI">Sudah Selesai</option>
        </select>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Tamu</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Mengunjungi</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Tujuan</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Waktu</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map(t => {
              const santri = db.masterSantri.find(s => s.id === t.santriId)
              const asrama = db.asrama.find(a => a.id === t.asramaId)
              return (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{t.namaTamu}</p>
                    <p className="text-xs text-gray-400">{t.hubungan}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-gray-800">{santri?.nama_lengkap ?? t.santriId}</p>
                    <p className="text-xs text-gray-400">{asrama?.nama}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{t.tujuan}</td>
                  <td className="px-4 py-3 text-center">
                    <p className="text-gray-700">{t.tanggalKunjungan}</p>
                    <p className="text-xs text-gray-400">
                      {t.jamMasuk}{t.jamKeluar ? ` – ${t.jamKeluar}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      t.status === 'DALAM_KUNJUNGAN' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {t.status === 'DALAM_KUNJUNGAN' ? 'Dalam Kunjungan' : 'Selesai'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {t.status === 'DALAM_KUNJUNGAN' && (
                      <button onClick={() => handleSelesai(t.id)}
                        className="flex items-center gap-1 bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded hover:bg-gray-200 mx-auto">
                        <Check className="w-3 h-3" /> Keluar
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">Belum ada data tamu</div>
        )}
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Catat Tamu Masuk</h2>
            <form onSubmit={handleCatat} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Asrama</label>
                  <select value={form.asramaId} onChange={e => setForm(f => ({ ...f, asramaId: e.target.value, santriId: '' }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                    {asramaList.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Santri yang Dikunjungi</label>
                  <select value={form.santriId} onChange={e => setForm(f => ({ ...f, santriId: e.target.value }))}
                    required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option value="">Pilih santri</option>
                    {santriOptions.map(s => <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
                  </select>
                </div>
              </div>
              {[
                { key: 'namaTamu', label: 'Nama Tamu', placeholder: 'Bapak/Ibu...' },
                { key: 'hubungan', label: 'Hubungan', placeholder: 'Orang Tua / Saudara / ...' },
                { key: 'tujuan', label: 'Tujuan Kunjungan', placeholder: 'Mengantar kebutuhan...' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>
                  <input
                    value={form[key as keyof typeof form]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder} required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Tanggal</label>
                  <input type="date" value={form.tanggalKunjungan}
                    onChange={e => setForm(f => ({ ...f, tanggalKunjungan: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Jam Masuk</label>
                  <input type="time" value={form.jamMasuk}
                    onChange={e => setForm(f => ({ ...f, jamMasuk: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">
                  Batal
                </button>
                <button type="submit"
                  className="flex-1 bg-primary-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
                  Catat Tamu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
