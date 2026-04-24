import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import type { StatusSetoran, TipeSetoran } from '@shared/types'
import { addSetoranHafalan, updateStatusSetoran } from '../../../store/academicStoreLanjutan'

const STATUS_BADGE: Record<StatusSetoran, { label: string; cls: string }> = {
  PENDING:          { label: 'Pending',        cls: 'bg-yellow-100 text-yellow-700' },
  DISETUJUI:        { label: 'Disetujui',      cls: 'bg-green-100 text-green-700' },
  DITOLAK:          { label: 'Ditolak',        cls: 'bg-red-100 text-red-700' },
  PERLU_PERBAIKAN:  { label: 'Perlu Perbaikan',cls: 'bg-orange-100 text-orange-700' },
}

export function SetoranHafalanPage() {
  const semuaKelas   = db.kelas.filter(k => k.isActive)
  const semuaSemester = db.tahunAjaran.flatMap(ta => ta.semesters)

  const [selectedKelasId, setSelectedKelasId] = useState(semuaKelas[0]?.id ?? '')
  const [selectedSemId,   setSelectedSemId]   = useState(semuaSemester.find(s => s.status === 'AKTIF')?.id ?? '')
  const [selectedSantriId, setSelectedSantriId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'riwayat' | 'input'>('riwayat')

  // Filter riwayat
  const [filterTipe, setFilterTipe]     = useState<TipeSetoran | ''>('')
  const [filterStatus, setFilterStatus] = useState<StatusSetoran | ''>('')

  // Form input
  const [form, setForm] = useState({
    tipe: 'ZIYADAH' as TipeSetoran,
    surah: '', ayatMulai: 1, ayatSelesai: 1,
    tajwid: 80, kelancaran: 80, makhraj: 80,
    catatan: '', tanggal: new Date().toISOString().slice(0, 10),
  })

  const kelas = db.kelas.find(k => k.id === selectedKelasId)
  const santriList = useMemo(() => {
    return db.masterSantri.filter(s => s.status === 'AKTIF' && (s.kelas === kelas?.nama || s.kelas === selectedKelasId))
  }, [selectedKelasId, kelas])

  function getTotalAyat(santriId: string) {
    return db.setoranHafalan
      .filter(s => s.santriId === santriId && s.status === 'DISETUJUI' && s.semesterId === selectedSemId)
      .reduce((sum, s) => sum + s.jumlahAyat, 0)
  }

  const riwayat = useMemo(() => {
    if (!selectedSantriId) return []
    return db.setoranHafalan
      .filter(s => {
        if (s.santriId !== selectedSantriId || s.semesterId !== selectedSemId) return false
        if (filterTipe && s.tipe !== filterTipe) return false
        if (filterStatus && s.status !== filterStatus) return false
        return true
      })
      .sort((a, b) => b.tanggalSetoran.localeCompare(a.tanggalSetoran))
  }, [selectedSantriId, selectedSemId, filterTipe, filterStatus])

  const nilaiRataPreview = Math.round(((form.tajwid + form.kelancaran + form.makhraj) / 3) * 10) / 10

  function handleSubmit() {
    if (!selectedSantriId || !form.surah) return
    addSetoranHafalan({
      santriId: selectedSantriId,
      kelasId: selectedKelasId,
      semesterId: selectedSemId,
      tipe: form.tipe,
      surah: form.surah,
      ayatMulai: form.ayatMulai,
      ayatSelesai: form.ayatSelesai,
      jumlahAyat: Math.abs(form.ayatSelesai - form.ayatMulai) + 1,
      nilaiTajwid: form.tajwid,
      nilaiKelancaran: form.kelancaran,
      nilaiMakhraj: form.makhraj,
      nilaiRata: nilaiRataPreview,
      status: 'PENDING',
      catatanGuru: form.catatan || undefined,
      tanggalSetoran: form.tanggal,
      createdBy: 'staf-010',
    })
    setForm(f => ({ ...f, surah: '', ayatMulai: 1, ayatSelesai: 1, catatan: '' }))
    setActiveTab('riwayat')
  }

  const selectedSantri = santriList.find(s => s.id === selectedSantriId)

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-800">Setoran Hafalan</h1>

      {/* Filter kelas + semester */}
      <div className="bg-white rounded-xl border border-gray-200 p-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Kelas</label>
            <select value={selectedKelasId} onChange={e => { setSelectedKelasId(e.target.value); setSelectedSantriId(null) }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              {semuaKelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Semester</label>
            <select value={selectedSemId} onChange={e => setSelectedSemId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              {semuaSemester.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="flex gap-4" style={{ minHeight: 560 }}>
        {/* Panel Kiri */}
        <div className="w-56 shrink-0 bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col">
          <div className="px-3 py-2 border-b border-gray-100 text-xs font-semibold text-gray-500">Santri</div>
          <div className="flex-1 overflow-y-auto">
            {santriList.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-8">Tidak ada santri.</p>
            ) : santriList.map(s => (
              <button key={s.id}
                onClick={() => setSelectedSantriId(s.id)}
                className={`w-full text-left px-3 py-2.5 border-b border-gray-50 hover:bg-gray-50 ${selectedSantriId === s.id ? 'bg-primary-50' : ''}`}>
                <div className={`text-sm font-medium ${selectedSantriId === s.id ? 'text-primary-700' : 'text-gray-700'}`}>
                  {s.nama_lengkap}
                </div>
                <div className="text-xs text-gray-400">{getTotalAyat(s.id)} ayat disetujui</div>
              </button>
            ))}
          </div>
        </div>

        {/* Panel Kanan */}
        <div className="flex-1 flex flex-col gap-3">
          {!selectedSantriId ? (
            <div className="flex-1 bg-white rounded-xl border border-gray-200 flex items-center justify-center">
              <p className="text-gray-400">Pilih santri untuk melihat setoran</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="bg-white rounded-xl border border-gray-200 px-4 py-3">
                <div className="font-semibold">{selectedSantri?.nama_lengkap}</div>
                <div className="text-xs text-gray-400">Total: {getTotalAyat(selectedSantriId)} ayat disetujui</div>
              </div>

              {/* Tab bar */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden flex-1 flex flex-col">
                <div className="flex border-b border-gray-100">
                  {(['riwayat', 'input'] as const).map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === tab ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500'
                      }`}>
                      {tab === 'riwayat' ? 'Riwayat' : 'Input Setoran'}
                    </button>
                  ))}
                </div>

                {activeTab === 'riwayat' && (
                  <div className="flex-1 overflow-auto">
                    <div className="px-4 pt-3 pb-2 flex gap-2">
                      <select value={filterTipe} onChange={e => setFilterTipe(e.target.value as TipeSetoran | '')}
                        className="border border-gray-200 rounded-lg px-2 py-1 text-xs">
                        <option value="">Semua Tipe</option>
                        <option value="ZIYADAH">Ziyadah</option>
                        <option value="MUROJAAH">Murojaah</option>
                      </select>
                      <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusSetoran | '')}
                        className="border border-gray-200 rounded-lg px-2 py-1 text-xs">
                        <option value="">Semua Status</option>
                        {(Object.keys(STATUS_BADGE) as StatusSetoran[]).map(s => (
                          <option key={s} value={s}>{STATUS_BADGE[s].label}</option>
                        ))}
                      </select>
                    </div>
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 text-gray-600 text-xs">
                        <tr>
                          <th className="px-3 py-2 text-left">Tanggal</th>
                          <th className="px-3 py-2 text-left">Tipe</th>
                          <th className="px-3 py-2 text-left">Surah</th>
                          <th className="px-3 py-2 text-center">Ayat</th>
                          <th className="px-3 py-2 text-center">Nilai</th>
                          <th className="px-3 py-2 text-center">Status</th>
                          <th className="px-3 py-2 text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {riwayat.length === 0 ? (
                          <tr><td colSpan={7} className="text-center py-6 text-gray-400">Belum ada setoran.</td></tr>
                        ) : riwayat.map(s => (
                          <tr key={s.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-3 py-2 text-xs">{s.tanggalSetoran}</td>
                            <td className="px-3 py-2 text-xs">
                              <span className={`px-1.5 py-0.5 rounded text-xs ${s.tipe === 'ZIYADAH' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'}`}>
                                {s.tipe}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-gray-700">{s.surah}</td>
                            <td className="px-3 py-2 text-center text-xs text-gray-500">{s.ayatMulai}–{s.ayatSelesai}</td>
                            <td className="px-3 py-2 text-center font-bold">{s.nilaiRata}</td>
                            <td className="px-3 py-2 text-center">
                              <span className={`text-xs px-1.5 py-0.5 rounded-full ${STATUS_BADGE[s.status].cls}`}>
                                {STATUS_BADGE[s.status].label}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-center">
                              {s.status === 'PENDING' && (
                                <div className="flex gap-1 justify-center">
                                  <button onClick={() => updateStatusSetoran(s.id, 'DISETUJUI')}
                                    className="text-xs bg-green-600 text-white px-1.5 py-0.5 rounded">✓</button>
                                  <button onClick={() => updateStatusSetoran(s.id, 'PERLU_PERBAIKAN', 'Perlu diperbaiki')}
                                    className="text-xs bg-orange-500 text-white px-1.5 py-0.5 rounded">~</button>
                                  <button onClick={() => updateStatusSetoran(s.id, 'DITOLAK')}
                                    className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded">✕</button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'input' && (
                  <div className="p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Tipe</label>
                        <select value={form.tipe} onChange={e => setForm(f => ({ ...f, tipe: e.target.value as TipeSetoran }))}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                          <option value="ZIYADAH">Ziyadah (Hafalan Baru)</option>
                          <option value="MUROJAAH">Murojaah (Mengulang)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Surah</label>
                        <input type="text" value={form.surah} onChange={e => setForm(f => ({ ...f, surah: e.target.value }))}
                          placeholder="Mis: Al-Mulk"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Ayat Mulai</label>
                        <input type="number" min={1} value={form.ayatMulai} onChange={e => setForm(f => ({ ...f, ayatMulai: Number(e.target.value) }))}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Ayat Selesai</label>
                        <input type="number" min={1} value={form.ayatSelesai} onChange={e => setForm(f => ({ ...f, ayatSelesai: Number(e.target.value) }))}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                      </div>
                      {[
                        { key: 'tajwid', label: 'Nilai Tajwid', val: form.tajwid },
                        { key: 'kelancaran', label: 'Nilai Kelancaran', val: form.kelancaran },
                        { key: 'makhraj', label: 'Nilai Makhraj', val: form.makhraj },
                      ].map(n => (
                        <div key={n.key}>
                          <label className="block text-xs text-gray-500 mb-1">{n.label}</label>
                          <input type="number" min={0} max={100} value={n.val}
                            onChange={e => setForm(f => ({ ...f, [n.key]: Number(e.target.value) }))}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                        </div>
                      ))}
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Nilai Rata-rata</label>
                        <div className="w-full border border-gray-100 bg-gray-50 rounded-lg px-3 py-2 text-sm font-bold text-primary-700">
                          {nilaiRataPreview}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Tanggal Setoran</label>
                        <input type="date" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs text-gray-500 mb-1">Catatan Guru (opsional)</label>
                        <input type="text" value={form.catatan} onChange={e => setForm(f => ({ ...f, catatan: e.target.value }))}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                          placeholder="Catatan tambahan..." />
                      </div>
                    </div>
                    <button onClick={handleSubmit} disabled={!form.surah}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-40">
                      Simpan Setoran
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
