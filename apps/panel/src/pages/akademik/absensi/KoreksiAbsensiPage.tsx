import { useState, useMemo } from 'react'
import { db } from '@shared/index'

const STATUS_LABEL: Record<string, string> = {
  HADIR: 'Hadir', SAKIT: 'Sakit', IZIN: 'Izin', ALPHA: 'Alpha', TERLAMBAT: 'Terlambat',
}

const STATUS_COLOR: Record<string, string> = {
  HADIR:     'bg-green-100 text-green-700',
  SAKIT:     'bg-blue-100 text-blue-700',
  IZIN:      'bg-amber-100 text-amber-700',
  ALPHA:     'bg-red-100 text-red-700',
  TERLAMBAT: 'bg-orange-100 text-orange-700',
}

const TIPE_LABEL: Record<string, string> = {
  GURU: 'Guru', WALI_KELAS: 'Wali Kelas', ADMIN: 'Admin',
}

export function KoreksiAbsensiPage() {
  const [filterKelasId, setFilterKelasId] = useState('')
  const [filterTipe, setFilterTipe] = useState('')
  const [search, setSearch] = useState('')

  const kelasList = db.kelas.filter(k => k.isActive)

  const koreksiList = useMemo(() => {
    return db.koreksiAbsensi.filter(kor => {
      if (filterTipe && kor.tipe !== filterTipe) return false
      // Filter kelas: cek lewat absensiRecord → slotJadwal → kelasId
      if (filterKelasId) {
        const rec = db.absensiRecord.find(a => a.id === kor.absensiRecordId)
        if (!rec) return false
        const slot = db.slotJadwal.find(s => s.id === rec.slotJadwalId)
        if (slot?.kelasId !== filterKelasId) return false
      }
      if (search) {
        const rec = db.absensiRecord.find(a => a.id === kor.absensiRecordId)
        if (!rec) return false
        const santri = db.masterSantri.find(s => s.id === rec.santriId)
        if (!santri?.nama_lengkap.toLowerCase().includes(search.toLowerCase())) return false
      }
      return true
    }).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [filterKelasId, filterTipe, search])

  function getRowInfo(absensiRecordId: string) {
    const rec = db.absensiRecord.find(a => a.id === absensiRecordId)
    if (!rec) return null
    const santri = db.masterSantri.find(s => s.id === rec.santriId)
    const slot = db.slotJadwal.find(s => s.id === rec.slotJadwalId)
    const pa = slot ? db.pengajaranAssignment.find(p => p.id === slot.pengajaranAssignmentId) : null
    const mapel = pa ? db.mataPelajaran.find(m => m.id === pa.mataPelajaranId) : null
    const kelas = slot ? db.kelas.find(k => k.id === slot.kelasId) : null
    return { santri, rec, mapel, kelas, slot }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900">Log Koreksi Absensi</h1>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Cari nama santri..."
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-48"
        />
        <select value={filterKelasId} onChange={e => setFilterKelasId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Kelas</option>
          {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
        <select value={filterTipe} onChange={e => setFilterTipe(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Tipe</option>
          <option value="GURU">Guru</option>
          <option value="WALI_KELAS">Wali Kelas</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {koreksiList.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">Belum ada log koreksi absensi</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Tanggal Koreksi</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Santri</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Kelas / Mapel</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Tanggal Absensi</th>
                <th className="text-center py-3 px-3 font-medium text-gray-500 text-xs">Sebelum</th>
                <th className="text-center py-3 px-2 font-medium text-gray-500 text-xs">→</th>
                <th className="text-center py-3 px-3 font-medium text-gray-500 text-xs">Sesudah</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Tipe</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Alasan</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Oleh</th>
              </tr>
            </thead>
            <tbody>
              {koreksiList.map(kor => {
                const info = getRowInfo(kor.absensiRecordId)
                const oleh = db.staf.find(s => s.id === kor.createdBy)
                return (
                  <tr key={kor.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-600 text-xs">
                      {new Date(kor.createdAt).toLocaleString('id-ID', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-800">{info?.santri?.nama_lengkap ?? '—'}</td>
                    <td className="py-3 px-4 text-gray-600 text-xs">
                      <div>{info?.kelas?.nama ?? '—'}</div>
                      <div className="text-gray-400">{info?.mapel?.nama ?? ''}</div>
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-xs">{info?.rec.tanggal ?? '—'}</td>
                    <td className="py-3 px-3 text-center">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_COLOR[kor.statusSebelum] ?? 'bg-gray-100 text-gray-500'}`}>
                        {STATUS_LABEL[kor.statusSebelum] ?? kor.statusSebelum}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center text-gray-400 text-xs">→</td>
                    <td className="py-3 px-3 text-center">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_COLOR[kor.statusSesudah] ?? 'bg-gray-100 text-gray-500'}`}>
                        {STATUS_LABEL[kor.statusSesudah] ?? kor.statusSesudah}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full font-medium">
                        {TIPE_LABEL[kor.tipe] ?? kor.tipe}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-xs max-w-xs">{kor.alasan}</td>
                    <td className="py-3 px-4 text-gray-500 text-xs">{oleh?.nama ?? kor.createdBy}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
