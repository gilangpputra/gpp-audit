import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { addJurnalKelas, updateJurnalKelas } from '../../../store/academicStoreLanjutan'

function getProgress(kelasId: string, semesterId: string) {
  const semester = db.tahunAjaran.flatMap(ta => ta.semesters).find(s => s.id === semesterId)
  if (!semester) return { done: 0, target: 0 }
  const liburDates = new Set(
    db.eventKalender
      .filter(e => e.isLibur && e.semesterId === semesterId)
      .flatMap(e => {
        const dates: string[] = []
        const d = new Date(e.tanggalMulai)
        const end = new Date(e.tanggalSelesai)
        while (d <= end) { dates.push(d.toISOString().slice(0, 10)); d.setDate(d.getDate() + 1) }
        return dates
      })
  )
  const mulai = new Date(semester.tanggalMulai)
  const selesai = new Date(semester.tanggalSelesai)
  let weekCount = 0
  const d = new Date(mulai)
  while (d <= selesai) {
    if (d.getDay() === 1) weekCount++
    d.setDate(d.getDate() + 1)
  }
  const liburWeeks = Math.floor(liburDates.size / 5)
  const efektifWeeks = Math.max(weekCount - liburWeeks, 0)
  const slots = db.slotJadwal.filter(s => s.semesterId === semesterId && s.kelasId === kelasId)
  const totalJam = slots.length
  const target = totalJam * efektifWeeks
  const done = db.jurnalKelas.filter(j => {
    const s = db.slotJadwal.find(sl => sl.id === j.slotJadwalId)
    return s?.kelasId === kelasId && s?.semesterId === semesterId
  }).length
  return { done, target }
}

export function JurnalKelasPage() {
  const semuaSemester = db.tahunAjaran.flatMap(ta => ta.semesters)
  const semuaKelas = db.kelas.filter(k => k.isActive)

  const [selectedSemId, setSelectedSemId] = useState(semuaSemester.find(s => s.status === 'AKTIF')?.id ?? '')
  const [selectedKelasId, setSelectedKelasId] = useState(semuaKelas[0]?.id ?? '')
  const [selectedMapelId, setSelectedMapelId] = useState('')
  const [filterBulan, setFilterBulan] = useState('')

  // Form state
  const [form, setForm] = useState({
    slotId: '', tanggal: new Date().toISOString().slice(0, 10),
    materi: '', kegiatan: '', catatan: '', hadir: 30, absen: 0,
  })
  const [editId, setEditId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ materi: '', kegiatan: '', catatan: '' })
  const [liburWarning, setLiburWarning] = useState(false)

  const slotOptions = useMemo(() => {
    if (!selectedSemId || !selectedKelasId) return []
    return db.slotJadwal.filter(s => s.semesterId === selectedSemId && s.kelasId === selectedKelasId)
      .map(s => {
        const pa = db.pengajaranAssignment.find(p => p.id === s.pengajaranAssignmentId)
        const mapel = db.mataPelajaran.find(m => m.id === pa?.mataPelajaranId)
        const guru = db.staf.find(g => g.id === pa?.guruId)
        return { id: s.id, label: `${s.hari} Jam ${s.jamKe} — ${mapel?.nama ?? ''} — ${guru?.nama ?? ''}`, mapelId: pa?.mataPelajaranId }
      })
  }, [selectedSemId, selectedKelasId])

  function checkLibur(tanggal: string) {
    const isLibur = db.eventKalender.some(e => e.isLibur && tanggal >= e.tanggalMulai && tanggal <= e.tanggalSelesai)
    setLiburWarning(isLibur)
  }

  const riwayat = useMemo(() => {
    return db.jurnalKelas
      .filter(j => {
        const s = db.slotJadwal.find(sl => sl.id === j.slotJadwalId)
        if (!s) return false
        if (s.kelasId !== selectedKelasId || s.semesterId !== selectedSemId) return false
        if (selectedMapelId) {
          const pa = db.pengajaranAssignment.find(p => p.id === s.pengajaranAssignmentId)
          if (pa?.mataPelajaranId !== selectedMapelId) return false
        }
        if (filterBulan && !j.tanggal.startsWith(filterBulan)) return false
        return true
      })
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
  }, [selectedKelasId, selectedSemId, selectedMapelId, filterBulan])

  const progress = getProgress(selectedKelasId, selectedSemId)

  function handleSubmit() {
    if (!form.slotId || !form.materi || !form.kegiatan) return
    addJurnalKelas({
      slotJadwalId: form.slotId,
      tanggal: form.tanggal,
      materiDiajarkan: form.materi,
      kegiatanPembelajaran: form.kegiatan,
      catatanKelas: form.catatan || undefined,
      jumlahHadir: form.hadir,
      jumlahAbsen: form.absen,
      createdBy: 'staf-003',
    })
    setForm(f => ({ ...f, slotId: '', materi: '', kegiatan: '', catatan: '', hadir: 30, absen: 0 }))
  }

  const isToday = (d: string) => d === new Date().toISOString().slice(0, 10)
  const isYesterday = (d: string) => {
    const y = new Date(); y.setDate(y.getDate() - 1)
    return d === y.toISOString().slice(0, 10)
  }
  const canEdit = (d: string) => isToday(d) || isYesterday(d)

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-800">Jurnal Kelas</h1>

      {/* Filter + Progress */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Semester</label>
            <select value={selectedSemId} onChange={e => setSelectedSemId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              {semuaSemester.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Kelas</label>
            <select value={selectedKelasId} onChange={e => setSelectedKelasId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              {semuaKelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Mata Pelajaran (filter)</label>
            <select value={selectedMapelId} onChange={e => setSelectedMapelId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Semua Mapel --</option>
              {slotOptions.map(s => <option key={s.mapelId} value={s.mapelId ?? ''}>
                {db.mataPelajaran.find(m => m.id === s.mapelId)?.nama ?? ''}
              </option>)}
            </select>
          </div>
        </div>
        {progress.target > 0 && (
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progres Pertemuan</span>
              <span>{progress.done} / {progress.target} ({Math.round(progress.done / progress.target * 100)}%)</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full">
              <div className="h-2 bg-primary-500 rounded-full transition-all"
                style={{ width: `${Math.min(progress.done / progress.target * 100, 100)}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* Form Input Jurnal Baru */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h2 className="font-semibold text-gray-700 mb-3">Input Jurnal Baru</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Slot Jadwal</label>
            <select value={form.slotId} onChange={e => setForm(f => ({ ...f, slotId: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Pilih Slot --</option>
              {slotOptions.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Tanggal</label>
            <input type="date" value={form.tanggal}
              onChange={e => { setForm(f => ({ ...f, tanggal: e.target.value })); checkLibur(e.target.value) }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            {liburWarning && <p className="text-xs text-orange-500 mt-1">⚠ Hari ini adalah hari libur akademik.</p>}
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-gray-500 mb-1">Materi Diajarkan <span className="text-red-400">*</span></label>
            <input type="text" value={form.materi} onChange={e => setForm(f => ({ ...f, materi: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Mis: Persamaan Linear Satu Variabel" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-gray-500 mb-1">Kegiatan Pembelajaran <span className="text-red-400">*</span></label>
            <textarea rows={2} value={form.kegiatan} onChange={e => setForm(f => ({ ...f, kegiatan: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Ceramah, latihan soal, diskusi..." />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-gray-500 mb-1">Catatan Kelas (opsional)</label>
            <textarea rows={2} value={form.catatan} onChange={e => setForm(f => ({ ...f, catatan: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Catatan kondisi kelas, kejadian khusus..." />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Jumlah Hadir</label>
            <input type="number" min={0} value={form.hadir} onChange={e => setForm(f => ({ ...f, hadir: Number(e.target.value) }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Jumlah Absen</label>
            <input type="number" min={0} value={form.absen} onChange={e => setForm(f => ({ ...f, absen: Number(e.target.value) }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>
        <button onClick={handleSubmit}
          disabled={!form.slotId || !form.materi || !form.kegiatan}
          className="mt-3 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-40">
          Simpan Jurnal
        </button>
      </div>

      {/* Riwayat */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-700">Riwayat Jurnal ({riwayat.length})</h2>
          <input type="month" value={filterBulan} onChange={e => setFilterBulan(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm" />
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-xs">
            <tr>
              <th className="px-3 py-2 text-left">Tanggal</th>
              <th className="px-3 py-2 text-left">Mapel</th>
              <th className="px-3 py-2 text-left">Materi</th>
              <th className="px-3 py-2 text-center">Hadir/Absen</th>
              <th className="px-3 py-2 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {riwayat.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400">Belum ada jurnal.</td></tr>
            ) : riwayat.map(j => {
              const slot = db.slotJadwal.find(s => s.id === j.slotJadwalId)
              const pa = db.pengajaranAssignment.find(p => p.id === slot?.pengajaranAssignmentId)
              const mapel = db.mataPelajaran.find(m => m.id === pa?.mataPelajaranId)
              return (
                <tr key={j.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2 text-gray-600 text-xs whitespace-nowrap">{j.tanggal}</td>
                  <td className="px-3 py-2 text-gray-700">{mapel?.nama ?? '—'}</td>
                  <td className="px-3 py-2">
                    {editId === j.id ? (
                      <input value={editForm.materi} onChange={e => setEditForm(f => ({ ...f, materi: e.target.value }))}
                        className="border border-gray-200 rounded px-2 py-1 text-xs w-full" />
                    ) : (
                      <div className="text-gray-700">{j.materiDiajarkan}</div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-center text-xs">
                    <span className="text-green-600">{j.jumlahHadir}</span>/<span className="text-red-500">{j.jumlahAbsen}</span>
                  </td>
                  <td className="px-3 py-2 text-center">
                    {canEdit(j.tanggal) && (
                      editId === j.id ? (
                        <div className="flex gap-1">
                          <button onClick={() => {
                            updateJurnalKelas(j.id, { materiDiajarkan: editForm.materi })
                            setEditId(null)
                          }} className="text-xs bg-green-600 text-white px-2 py-1 rounded">Simpan</button>
                          <button onClick={() => setEditId(null)} className="text-xs border border-gray-200 px-2 py-1 rounded">Batal</button>
                        </div>
                      ) : (
                        <button onClick={() => { setEditId(j.id); setEditForm({ materi: j.materiDiajarkan, kegiatan: j.kegiatanPembelajaran, catatan: j.catatanKelas ?? '' }) }}
                          className="text-xs text-primary-600 hover:underline">Edit</button>
                      )
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
