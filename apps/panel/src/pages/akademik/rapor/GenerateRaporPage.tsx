import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import type { StatusRaporSantri } from '@shared/types'
import { updateStatusRapor, generateRapor, initStatusRapor } from '../../../store/academicStoreLanjutan'

const STATUS_BADGE: Record<StatusRaporSantri, { label: string; cls: string }> = {
  BELUM_GENERATE: { label: 'Belum', cls: 'bg-gray-100 text-gray-500' },
  DRAFT:          { label: 'Draft', cls: 'bg-yellow-100 text-yellow-700' },
  SIAP:           { label: 'Siap',  cls: 'bg-green-100 text-green-700' },
  DIBLOKIR:       { label: 'Diblokir', cls: 'bg-red-100 text-red-700' },
}

// ─── Cek blokir langsung dari db.tagihan — JANGAN import financeStore ─────────
function cekBlokir(santriId: string): boolean {
  const today = new Date()
  const threshold = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)
  return db.tagihan.some(t =>
    t.santri_id === santriId &&
    t.status === 'UNPAID' &&
    new Date(t.jatuh_tempo) < threshold
  )
}

// ─── Modal Preview Rapor ──────────────────────────────────────────────────────
function PreviewRaporModal({ santriId, semesterId, onClose }: { santriId: string; semesterId: string; onClose: () => void }) {
  const santri = db.masterSantri.find(s => s.id === santriId)
  const kelas = db.kelas.find(k => k.nama === santri?.kelas)
  const nilaiList = db.nilaiSantri.filter(n => n.santriId === santriId && n.semesterId === semesterId)
  const mapelMap = Object.fromEntries(db.mataPelajaran.map(m => [m.id, m]))

  const absensiList = db.absensiRecord.filter(a => a.santriId === santriId)
  const hadir = absensiList.filter(a => a.status === 'HADIR').length
  const sakit = absensiList.filter(a => a.status === 'SAKIT').length
  const izin  = absensiList.filter(a => a.status === 'IZIN').length
  const alpha = absensiList.filter(a => a.status === 'ALPHA').length

  const nilaiEkskulList = db.nilaiEkskul.filter(n => n.santriId === santriId && n.semesterId === semesterId)
  const totalAyat = db.setoranHafalan.filter(s => s.santriId === santriId && s.status === 'DISETUJUI')
    .reduce((sum, s) => sum + s.jumlahAyat, 0)

  const statusRec = db.statusRaporSantri.find(s => s.santriId === santriId && s.semesterId === semesterId)

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">Preview Rapor</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
        </div>
        <div className="p-6 space-y-4">
          {/* Identitas */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-gray-700">
            <div><span className="text-gray-400">Nama:</span> {santri?.nama_lengkap}</div>
            <div><span className="text-gray-400">NIS:</span> {santri?.nis}</div>
            <div><span className="text-gray-400">Kelas:</span> {santri?.kelas}</div>
            <div><span className="text-gray-400">Semester:</span> {db.tahunAjaran.flatMap(ta => ta.semesters).find(s => s.id === semesterId)?.nama}</div>
          </div>

          {/* Nilai */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Nilai Akademik</h4>
            <table className="w-full text-sm border border-gray-100 rounded-lg overflow-hidden">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-3 py-2 text-left">Mata Pelajaran</th>
                  <th className="px-3 py-2 text-center">Nilai Akhir</th>
                  <th className="px-3 py-2 text-center">Huruf</th>
                  <th className="px-3 py-2 text-center">Predikat</th>
                </tr>
              </thead>
              <tbody>
                {nilaiList.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-4 text-gray-400 text-xs">Belum ada nilai.</td></tr>
                ) : nilaiList.map(n => (
                  <tr key={n.id} className="border-t border-gray-50">
                    <td className="px-3 py-2">{mapelMap[n.mataPelajaranId]?.nama ?? n.mataPelajaranId}</td>
                    <td className="px-3 py-2 text-center font-bold">{n.nilaiAkhir}</td>
                    <td className="px-3 py-2 text-center font-bold text-primary-700">{n.nilaiHuruf}</td>
                    <td className="px-3 py-2 text-center text-gray-500 text-xs">{n.predikat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Absensi */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Kehadiran</h4>
            <div className="flex gap-4 text-sm">
              <span className="text-green-600">Hadir: <strong>{hadir}</strong></span>
              <span className="text-blue-600">Sakit: <strong>{sakit}</strong></span>
              <span className="text-yellow-600">Izin: <strong>{izin}</strong></span>
              <span className="text-red-600">Alpha: <strong>{alpha}</strong></span>
            </div>
          </div>

          {/* Ekskul */}
          {nilaiEkskulList.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Ekskul</h4>
              <div className="flex gap-3 flex-wrap">
                {nilaiEkskulList.map(ne => {
                  const ekskul = db.ekskul.find(e => e.id === ne.ekskulId)
                  return (
                    <span key={ne.id} className="text-xs bg-purple-50 text-purple-700 px-3 py-1 rounded-full">
                      {ekskul?.nama}: {ne.nilaiAkhir} ({ne.predikat})
                    </span>
                  )
                })}
              </div>
            </div>
          )}

          {/* Tahfidz */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-1">Capaian Hafalan</h4>
            <p className="text-sm text-gray-600">{totalAyat} ayat disetujui</p>
          </div>

          {/* Catatan Wali Kelas */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-1">Catatan Wali Kelas</h4>
            <p className="text-sm text-gray-500 italic">{statusRec?.catatanWaliKelas || '(belum ada catatan)'}</p>
          </div>

          <p className="text-xs text-center text-gray-400 mt-2">
            🖨 PDF Export — Segera Hadir
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── GenerateRaporPage ────────────────────────────────────────────────────────

export function GenerateRaporPage() {
  const semuaSemester = db.tahunAjaran.flatMap(ta => ta.semesters)
  const semuaKelas = db.kelas.filter(k => k.isActive)

  const [selectedSemId, setSelectedSemId] = useState(semuaSemester.find(s => s.status === 'AKTIF')?.id ?? '')
  const [selectedKelasId, setSelectedKelasId] = useState(semuaKelas[0]?.id ?? '')
  const [previewSantriId, setPreviewSantriId] = useState<string | null>(null)
  const [editCatatanId, setEditCatatanId] = useState<string | null>(null)
  const [editCatatan, setEditCatatan] = useState('')

  const kelas = db.kelas.find(k => k.id === selectedKelasId)
  const santriList = useMemo(() => {
    return db.masterSantri.filter(s => s.status === 'AKTIF' && (s.kelas === kelas?.nama || s.kelas === selectedKelasId))
  }, [selectedKelasId, kelas])

  const rows = useMemo(() => {
    return santriList.map(s => {
      const terblokir = cekBlokir(s.id)
      const statusRec = db.statusRaporSantri.find(r => r.santriId === s.id && r.semesterId === selectedSemId)
      const status: StatusRaporSantri = terblokir ? 'DIBLOKIR' : statusRec?.status ?? 'BELUM_GENERATE'
      return { santri: s, status, statusRec, terblokir }
    })
  }, [santriList, selectedSemId])

  function handleGenerate(santriId: string) {
    const stafId = 'staf-003'
    initStatusRapor(santriId, selectedKelasId, selectedSemId)
    generateRapor(santriId, selectedSemId, stafId)
  }

  function handleGenerateAll() {
    if (!confirm('Generate semua rapor? Santri yang diblokir akan dilewati.')) return
    rows.filter(r => !r.terblokir).forEach(r => handleGenerate(r.santri.id))
  }

  function handleSaveCatatan(statusId: string) {
    updateStatusRapor(statusId, { catatanWaliKelas: editCatatan })
    setEditCatatanId(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800">Generate Rapor</h1>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 border border-dashed border-gray-300 px-2 py-1 rounded">PDF Export — Segera Hadir</span>
          <button onClick={handleGenerateAll}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700">
            Generate Semua
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Kelas</label>
            <select value={selectedKelasId} onChange={e => setSelectedKelasId(e.target.value)}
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

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-xs">
            <tr>
              <th className="px-3 py-2 text-left">Nama</th>
              <th className="px-3 py-2 text-left">NIS</th>
              <th className="px-3 py-2 text-center">Status Rapor</th>
              <th className="px-3 py-2 text-left">Alasan Blokir</th>
              <th className="px-3 py-2 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400">Tidak ada santri.</td></tr>
            ) : rows.map(row => {
              const badge = STATUS_BADGE[row.status]
              return (
                <tr key={row.santri.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2 font-medium">{row.santri.nama_lengkap}</td>
                  <td className="px-3 py-2 text-gray-500 text-xs">{row.santri.nis}</td>
                  <td className="px-3 py-2 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${badge.cls}`}>{badge.label}</span>
                  </td>
                  <td className="px-3 py-2 text-xs text-red-500">
                    {row.status === 'DIBLOKIR' ? (row.statusRec?.alasanBlokir ?? 'Tunggak SPP > 3 bulan') : '—'}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <div className="flex gap-1 justify-center">
                      <button onClick={() => setPreviewSantriId(row.santri.id)}
                        className="text-xs text-primary-600 hover:underline">Preview</button>
                      {!row.terblokir && (
                        <button onClick={() => handleGenerate(row.santri.id)}
                          className="text-xs bg-green-600 text-white px-2 py-0.5 rounded hover:bg-green-700">
                          Generate
                        </button>
                      )}
                      {row.statusRec && (
                        editCatatanId === row.statusRec.id ? (
                          <div className="flex gap-1 items-center">
                            <input value={editCatatan} onChange={e => setEditCatatan(e.target.value)}
                              className="text-xs border border-gray-200 rounded px-1 py-0.5 w-32" placeholder="Catatan wali kelas..." />
                            <button onClick={() => handleSaveCatatan(row.statusRec!.id)}
                              className="text-xs bg-blue-600 text-white px-1.5 py-0.5 rounded">Simpan</button>
                            <button onClick={() => setEditCatatanId(null)}
                              className="text-xs border border-gray-200 px-1.5 py-0.5 rounded">✕</button>
                          </div>
                        ) : (
                          <button onClick={() => { setEditCatatanId(row.statusRec!.id); setEditCatatan(row.statusRec!.catatanWaliKelas ?? '') }}
                            className="text-xs text-gray-500 hover:underline">Catatan</button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {previewSantriId && (
        <PreviewRaporModal
          santriId={previewSantriId}
          semesterId={selectedSemId}
          onClose={() => setPreviewSantriId(null)}
        />
      )}
    </div>
  )
}
