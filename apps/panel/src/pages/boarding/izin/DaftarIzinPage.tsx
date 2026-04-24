import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { LogOut, Plus, Check, X, Clock, ChevronDown } from 'lucide-react'
import type { IzinSantri, JenisIzin } from '@shared/types'

const STATUS_BADGE: Record<IzinSantri['status'], { label: string; cls: string }> = {
  MENUNGGU: { label: 'Menunggu', cls: 'bg-amber-100 text-amber-700' },
  DISETUJUI: { label: 'Disetujui', cls: 'bg-blue-100 text-blue-700' },
  DITOLAK: { label: 'Ditolak', cls: 'bg-red-100 text-red-700' },
  DIBATALKAN: { label: 'Dibatalkan', cls: 'bg-gray-100 text-gray-500' },
  KELUAR: { label: 'Sedang Keluar', cls: 'bg-orange-100 text-orange-700' },
  KEMBALI: { label: 'Kembali', cls: 'bg-green-100 text-green-700' },
  OVERDUE: { label: 'Overdue', cls: 'bg-red-100 text-red-700' },
}

const JENIS_LABEL: Record<JenisIzin, string> = {
  PULANG: 'Pulang', KELUAR_SEBENTAR: 'Keluar Sebentar', SAKIT: 'Sakit', KEPERLUAN_LAIN: 'Keperluan Lain',
}

export function DaftarIzinPage() {
  const { createIzin, updateStatusIzin, konfirmasiKembali, getIzinSantri } = useBoardingStore()
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<{ santriId: string; jenis: JenisIzin; tujuan: string; keterangan: string; tanggalKeluar: string; tanggalKembali: string }>({
    santriId: '', jenis: 'PULANG', tujuan: '', keterangan: '', tanggalKeluar: '', tanggalKembali: '',
  })
  const [, forceUpdate] = useState(0)

  const izinList = getIzinSantri()
  const filtered = filterStatus === 'all' ? izinList : izinList.filter(i => i.status === filterStatus)
  const menunggu = izinList.filter(i => i.status === 'MENUNGGU').length

  const santriAktif = db.masterSantri.filter(s => s.status === 'AKTIF')

  function handleSubmit() {
    if (!form.santriId || !form.tujuan || !form.tanggalKeluar || !form.tanggalKembali) return
    const asramaId = db.alokasiKamar.find(a => a.santriId === form.santriId && a.status === 'AKTIF')?.asramaId ?? ''
    createIzin({
      santriId: form.santriId, asramaId, jenis: form.jenis, pengaju: 'MUSYRIF',
      tujuan: form.tujuan, keterangan: form.keterangan || undefined,
      tanggalKeluar: form.tanggalKeluar, tanggalKembali: form.tanggalKembali,
      status: 'MENUNGGU',
    })
    setModalOpen(false)
    setForm({ santriId: '', jenis: 'PULANG', tujuan: '', keterangan: '', tanggalKeluar: '', tanggalKembali: '' })
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Daftar Izin</h1>
          <p className="text-sm text-gray-500">{izinList.length} total · {menunggu} menunggu persetujuan</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Buat Izin
        </button>
      </div>

      {menunggu > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-2 text-sm text-amber-800">
          <Clock className="w-4 h-4 shrink-0" />
          <strong>{menunggu} izin</strong> menunggu persetujuan musyrif.
        </div>
      )}

      {/* Filter */}
      <div className="relative inline-block">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm bg-white">
          <option value="all">Semua Status</option>
          {Object.entries(STATUS_BADGE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <ChevronDown className="absolute right-2 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Santri</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Jenis</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Tujuan</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Tgl Keluar</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Tgl Kembali</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(izin => {
              const santri = db.masterSantri.find(s => s.id === izin.santriId)
              const badge = STATUS_BADGE[izin.status]
              return (
                <tr key={izin.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{santri?.nama_lengkap ?? izin.santriId}</p>
                    <p className="text-xs text-gray-400">{santri?.kelas}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{JENIS_LABEL[izin.jenis]}</td>
                  <td className="px-4 py-3 text-gray-600 max-w-32 truncate">{izin.tujuan}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{izin.tanggalKeluar}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{izin.tanggalKembali}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.cls}`}>{badge.label}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {izin.status === 'MENUNGGU' && (
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { updateStatusIzin(izin.id, 'DISETUJUI', { disetujuiOleh: 'staf-015', disetujuiAt: new Date().toISOString() }); forceUpdate(n => n + 1) }}
                          className="p-1.5 text-green-600 hover:bg-green-50 rounded" title="Setujui">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={() => { updateStatusIzin(izin.id, 'DITOLAK'); forceUpdate(n => n + 1) }}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="Tolak">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    {(izin.status === 'DISETUJUI' || izin.status === 'KELUAR') && (
                      <button onClick={() => { konfirmasiKembali(izin.id); forceUpdate(n => n + 1) }}
                        className="flex items-center gap-1 px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded ml-auto">
                        <LogOut className="w-3.5 h-3.5" /> Konfirmasi Kembali
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">Tidak ada izin ditemukan</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Buat Izin */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">Buat Izin Baru</h2>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Santri</label>
                <select value={form.santriId} onChange={e => setForm(f => ({ ...f, santriId: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="">-- Pilih Santri --</option>
                  {santriAktif.map(s => <option key={s.id} value={s.id}>{s.nama_lengkap} ({s.kelas})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Jenis Izin</label>
                  <select value={form.jenis} onChange={e => setForm(f => ({ ...f, jenis: e.target.value as JenisIzin }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    {Object.entries(JENIS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Tgl Keluar</label>
                  <input type="date" value={form.tanggalKeluar} onChange={e => setForm(f => ({ ...f, tanggalKeluar: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Tgl Kembali</label>
                <input type="date" value={form.tanggalKembali} onChange={e => setForm(f => ({ ...f, tanggalKembali: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Tujuan</label>
                <input value={form.tujuan} onChange={e => setForm(f => ({ ...f, tujuan: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Rumah orang tua, RS, ..." />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Keterangan (opsional)</label>
                <textarea value={form.keterangan} onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows={2} />
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={handleSubmit} disabled={!form.santriId || !form.tujuan || !form.tanggalKeluar || !form.tanggalKembali}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
