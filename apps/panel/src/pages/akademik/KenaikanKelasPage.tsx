import { useState, useMemo } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import { addRekorKenaikanKelas } from '../../store/academicStoreLanjutan'
import type { StatusKenaikanKelas, LembagaId } from '@shared/types'

type ModalState = { santriId: string; nama: string } | null

function getAvgNilai(santriId: string, kelasId: string, semesterId: string) {
  const records = db.nilaiSantri.filter(
    n => n.santriId === santriId && n.kelasId === kelasId && n.semesterId === semesterId
  )
  if (!records.length) return null
  const avg = records.reduce((sum, n) => sum + n.nilaiAkhir, 0) / records.length
  return Math.round(avg * 10) / 10
}

function getKehadiran(santriId: string, kelasId: string, semesterId: string) {
  const slotIds = db.slotJadwal
    .filter(s => s.kelasId === kelasId && s.semesterId === semesterId)
    .map(s => s.id)
  const records = db.absensiRecord.filter(
    a => a.santriId === santriId && slotIds.includes(a.slotJadwalId)
  )
  if (!records.length) return null
  const hadir = records.filter(a => a.status === 'HADIR' || a.status === 'TERLAMBAT').length
  return Math.round((hadir / records.length) * 100)
}

function getRemedialCount(santriId: string, semesterId: string) {
  return db.remedialRecord.filter(
    r => r.santriId === santriId && r.semesterId === semesterId &&
      (r.status === 'PERLU_REMEDIAL' || r.status === 'REMEDIAL_DIJADWALKAN')
  ).length
}

export function KenaikanKelasPage() {
  const tahunAjaranList = db.tahunAjaran
  const kelasList = db.kelas

  const [taId, setTaId] = useState(tahunAjaranList.find(t => t.status === 'AKTIF')?.id ?? tahunAjaranList[0]?.id ?? '')
  const [kelasId, setKelasId] = useState(kelasList[0]?.id ?? '')
  const [modal, setModal] = useState<ModalState>(null)
  const [modalStatus, setModalStatus] = useState<StatusKenaikanKelas>('NAIK')
  const [modalKelasTujuan, setModalKelasTujuan] = useState('')
  const [modalAlasan, setModalAlasan] = useState('')
  const [toast, setToast] = useState('')
  const [tick, setTick] = useState(0)

  const ta = tahunAjaranList.find(t => t.id === taId)
  const semesterId = ta?.semesters.find(s => s.status === 'AKTIF')?.id ?? ta?.semesters[ta.semesters.length - 1]?.id ?? ''

  const kelasSantri = useMemo(() => {
    const kelasObj = db.kelas.find(k => k.id === kelasId)
    if (!kelasObj) return []
    return db.masterSantri.filter(s => s.kelas === kelasObj.nama && s.status === 'AKTIF')
  }, [kelasId, tick])

  const rows = useMemo(() => kelasSantri.map(s => {
    const avg = getAvgNilai(s.id, kelasId, semesterId)
    const kehadiran = getKehadiran(s.id, kelasId, semesterId)
    const remedialCount = getRemedialCount(s.id, semesterId)
    const rekomendasi: StatusKenaikanKelas =
      (avg !== null && avg >= 70 && kehadiran !== null && kehadiran >= 75) ? 'NAIK' : 'TINGGAL'
    const diputuskan = db.rekorKenaikanKelas.find(
      r => r.santriId === s.id && r.tahunAjaranId === taId
    )
    return { santri: s, avg, kehadiran, remedialCount, rekomendasi, diputuskan }
  }), [kelasSantri, kelasId, semesterId, taId, tick])

  const summary = {
    total: rows.length,
    naik: rows.filter(r => r.diputuskan?.status === 'NAIK').length,
    tinggal: rows.filter(r => r.diputuskan?.status === 'TINGGAL').length,
    belum: rows.filter(r => !r.diputuskan).length,
  }

  function handlePutuskan() {
    if (!modal) return
    const now = new Date().toISOString()
    const today = now.slice(0, 10)

    addRekorKenaikanKelas({
      santriId: modal.santriId,
      kelasAsal: kelasId,
      kelasTujuan: modalStatus === 'NAIK' ? modalKelasTujuan : undefined,
      tahunAjaranId: taId,
      status: modalStatus,
      alasan: modalAlasan || undefined,
      diputuskanOleh: 'Admin Akademik',
      diputuskanAt: now,
    })

    // ── Write-back ke MasterSantri (Aturan #1 — via db langsung) ──
    const santriIdx = db.masterSantri.findIndex(s => s.id === modal.santriId)
    if (santriIdx !== -1) {
      const santri = db.masterSantri[santriIdx]

      if (modalStatus === 'NAIK' && modalKelasTujuan) {
        const kelasBaru = db.kelas.find(k => k.id === modalKelasTujuan)
        if (kelasBaru) {
          db.riwayatKelas.push({
            id: generateId('rk'),
            santri_id: santri.id,
            kelas_lama: santri.kelas,
            lembaga_id_lama: santri.lembaga_id,
            kelas_baru: kelasBaru.nama,
            lembaga_id_baru: kelasBaru.lembagaId as LembagaId,
            tanggal: today,
            diubah_oleh: 'Admin Akademik',
            alasan: `Kenaikan Kelas — ${ta?.nama ?? taId}`,
          })
          db.masterSantri[santriIdx] = { ...santri, kelas: kelasBaru.nama, lembaga_id: kelasBaru.lembagaId as LembagaId }
        }
      }

      if (modalStatus === 'LULUS') {
        db.masterSantri[santriIdx] = { ...santri, status: 'LULUS', tanggal_keluar: today }
      }

      if (modalStatus === 'MUTASI') {
        if (santri.kamar_id) {
          const kamar = db.kamar.find(k => k.id === santri.kamar_id)
          if (kamar) kamar.jumlahIsi = Math.max(0, kamar.jumlahIsi - 1)
        }
        db.masterSantri[santriIdx] = { ...santri, status: 'PINDAH', tanggal_keluar: today, asrama_id: undefined, kamar_id: undefined, kamar_asrama: undefined }
      }

      if (modalStatus === 'KELUAR') {
        if (santri.kamar_id) {
          const kamar = db.kamar.find(k => k.id === santri.kamar_id)
          if (kamar) kamar.jumlahIsi = Math.max(0, kamar.jumlahIsi - 1)
        }
        db.masterSantri[santriIdx] = { ...santri, status: 'DIKELUARKAN', tanggal_keluar: today, asrama_id: undefined, kamar_id: undefined, kamar_asrama: undefined }
      }
      // TINGGAL: tidak ada perubahan di MasterSantri
    }

    setTick(t => t + 1)
    persistDb()
    showToast(`Status ${modal.nama} disimpan: ${modalStatus}`)
    setModal(null)
    setModalAlasan('')
    setModalKelasTujuan('')
  }

  function handleBulkRekomendasi() {
    if (!confirm('Putuskan semua santri sesuai rekomendasi sistem?')) return
    const undecided = rows.filter(r => !r.diputuskan)
    if (undecided.length === 0) { showToast('Semua santri sudah diputuskan.'); return }
    const now = new Date().toISOString()
    undecided.forEach(r => {
      addRekorKenaikanKelas({
        santriId: r.santri.id,
        kelasAsal: kelasId,
        tahunAjaranId: taId,
        status: r.rekomendasi,
        alasan: r.rekomendasi === 'TINGGAL' ? 'Tidak memenuhi syarat kenaikan kelas' : undefined,
        diputuskanOleh: 'Admin Akademik (Bulk)',
        diputuskanAt: now,
      })
      // Bulk hanya tulis rekorKenaikanKelas — write-back ke Buku Induk via tombol "Putuskan" per santri
    })
    setTick(t => t + 1)
    persistDb()
    showToast(`${undecided.length} santri diputuskan. Untuk update Kelas di Buku Induk, buka tiap santri dan pilih Kelas Tujuan.`)
  }

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const kenaikanTargetKelas = db.kelas.filter(k => k.id !== kelasId)

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm">
          {toast}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Kenaikan Kelas</h1>
          <p className="text-sm text-gray-500">Evaluasi dan putuskan status kenaikan kelas santri</p>
        </div>
        <button
          onClick={handleBulkRekomendasi}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 transition-colors">
          Putuskan Semua Sesuai Rekomendasi
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-3 flex-wrap">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Tahun Ajaran</label>
          <select value={taId} onChange={e => setTaId(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
            {tahunAjaranList.map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Kelas</label>
          <select value={kelasId} onChange={e => setKelasId(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
            {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Santri', value: summary.total, color: 'bg-gray-50 text-gray-700' },
          { label: 'Naik Kelas', value: summary.naik, color: 'bg-green-50 text-green-700' },
          { label: 'Tinggal Kelas', value: summary.tinggal, color: 'bg-red-50 text-red-700' },
          { label: 'Belum Diputuskan', value: summary.belum, color: 'bg-yellow-50 text-yellow-700' },
        ].map(c => (
          <div key={c.label} className={`rounded-xl p-4 ${c.color}`}>
            <p className="text-xs font-medium opacity-70">{c.label}</p>
            <p className="text-2xl font-bold mt-1">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Santri</th>
              <th className="px-4 py-3 text-center">Rata-rata Nilai</th>
              <th className="px-4 py-3 text-center">% Kehadiran</th>
              <th className="px-4 py-3 text-center">Remedial</th>
              <th className="px-4 py-3 text-center">Rekomendasi</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {rows.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Tidak ada santri di kelas ini</td></tr>
            ) : rows.map(row => {
              const { santri, avg, kehadiran, remedialCount, rekomendasi, diputuskan } = row
              const rowBg = diputuskan
                ? diputuskan.status === 'NAIK' ? 'bg-green-50/40' : diputuskan.status === 'TINGGAL' ? 'bg-red-50/40' : ''
                : ''
              return (
                <tr key={santri.id} className={rowBg}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{santri.nama_lengkap}</p>
                    <p className="text-xs text-gray-400">{santri.nis}</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {avg !== null ? (
                      <span className={`font-medium ${avg >= 70 ? 'text-green-600' : 'text-red-500'}`}>{avg}</span>
                    ) : <span className="text-gray-400">—</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {kehadiran !== null ? (
                      <span className={`font-medium ${kehadiran >= 75 ? 'text-green-600' : 'text-red-500'}`}>{kehadiran}%</span>
                    ) : <span className="text-gray-400">—</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {remedialCount > 0 ? (
                      <span className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-full">{remedialCount} mapel</span>
                    ) : <span className="text-gray-400">—</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      rekomendasi === 'NAIK' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>{rekomendasi}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {diputuskan ? (
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        diputuskan.status === 'NAIK' ? 'bg-green-100 text-green-700' :
                        diputuskan.status === 'TINGGAL' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>{diputuskan.status}</span>
                    ) : <span className="text-yellow-600 text-xs">Belum Diputuskan</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => {
                        setModal({ santriId: santri.id, nama: santri.nama_lengkap })
                        setModalStatus(rekomendasi)
                        setModalAlasan('')
                        setModalKelasTujuan('')
                      }}
                      className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                      {diputuskan ? 'Ubah' : 'Putuskan'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-900">Putuskan Kenaikan Kelas</h2>
            <p className="text-sm text-gray-600">Santri: <span className="font-medium">{modal.nama}</span></p>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Status</label>
              <div className="grid grid-cols-3 gap-2">
                {(['NAIK', 'TINGGAL', 'LULUS', 'MUTASI', 'KELUAR'] as StatusKenaikanKelas[]).map(s => (
                  <button key={s}
                    onClick={() => setModalStatus(s)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                      modalStatus === s
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}>{s}</button>
                ))}
              </div>
            </div>

            {modalStatus === 'NAIK' && (
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kelas Tujuan</label>
                <select value={modalKelasTujuan} onChange={e => setModalKelasTujuan(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                  <option value="">— Pilih Kelas —</option>
                  {kenaikanTargetKelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
                </select>
              </div>
            )}

            {(modalStatus === 'TINGGAL' || modalStatus === 'KELUAR' || modalStatus === 'MUTASI') && (
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Alasan <span className="text-red-500">*</span>
                </label>
                <textarea value={modalAlasan} onChange={e => setModalAlasan(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none"
                  rows={3} placeholder="Jelaskan alasan keputusan..." />
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button onClick={() => setModal(null)}
                className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                Batal
              </button>
              <button
                onClick={handlePutuskan}
                disabled={
                  (modalStatus === 'NAIK' && !modalKelasTujuan) ||
                  ((modalStatus === 'TINGGAL' || modalStatus === 'KELUAR') && !modalAlasan)
                }
                className="flex-1 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50">
                Simpan Keputusan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
