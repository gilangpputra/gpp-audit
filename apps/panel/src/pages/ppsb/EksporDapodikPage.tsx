import { useState, useMemo } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import type { FormatEkspor } from '@shared/types'
import { Download, FileText, AlertCircle } from 'lucide-react'

const FORMAT_LABELS: Record<FormatEkspor, string> = {
  EXCEL: 'Excel (.xlsx)',
  XML_DAPODIK: 'XML Dapodik',
  EXCEL_EMIS: 'Excel EMIS',
}

export function EksporDapodikPage() {
  const [jenisData, setJenisData] = useState('Santri Baru')
  const [periode, setPeriode] = useState('2025/2026')
  const [format, setFormat] = useState<FormatEkspor>('EXCEL')
  const [previewing, setPreviewing] = useState(false)
  const [refresh, setRefresh] = useState(0)

  const previewData = useMemo(() => {
    return db.masterSantri.slice(0, 10).map(s => ({
      nis: s.nis,
      nama: s.nama_lengkap,
      lembaga: s.lembaga_id,
      kelas: s.kelas,
      tanggalMasuk: s.tanggal_masuk,
    }))
  }, [])

  const warningFields = useMemo(() => {
    return db.masterSantri.filter(s => !s.nik || !s.tanggal_lahir).length
  }, [])

  const logEkspor = useMemo(() => db.logEkspor, [refresh])

  function doEkspor() {
    const now = new Date().toISOString()
    db.logEkspor.push({
      id: generateId('eks'), jenisData, periode, format,
      jumlahRecord: db.masterSantri.length,
      userId: 'staf-001', namaUser: 'Ahmad Fauzi',
      status: 'SUKSES', createdAt: now,
    })
    persistDb()
    setRefresh(r => r + 1)
    alert(`Ekspor ${FORMAT_LABELS[format]} berhasil! (Demo — file tidak benar-benar diunduh)\nJumlah record: ${db.masterSantri.length}`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Ekspor Dapodik / EMIS</h1>
        <p className="text-gray-500 text-sm mt-1">Generate file ekspor data santri untuk pelaporan ke Kemenag</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary-600" /> Parameter Ekspor
          </h3>
          <div>
            <label className="text-xs font-medium text-gray-700">Jenis Data</label>
            <select value={jenisData} onChange={e => setJenisData(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
              <option value="Santri Baru">Santri Baru</option>
              <option value="Santri Aktif">Santri Aktif</option>
              <option value="Kelulusan">Kelulusan</option>
              <option value="Guru & Tenaga">Guru & Tenaga</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">Periode (Tahun Ajaran)</label>
            <select value={periode} onChange={e => setPeriode(e.target.value)}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
              <option value="2025/2026">2025/2026</option>
              <option value="2024/2025">2024/2025</option>
              <option value="2023/2024">2023/2024</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">Format File</label>
            <div className="mt-2 space-y-2">
              {(Object.keys(FORMAT_LABELS) as FormatEkspor[]).map(f => (
                <label key={f} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="radio" checked={format === f} onChange={() => setFormat(f)} />
                  {FORMAT_LABELS[f]}
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setPreviewing(!previewing)}
              className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
              {previewing ? 'Sembunyikan' : 'Pratinjau Data'}
            </button>
            <button onClick={doEkspor}
              className="flex-1 flex items-center justify-center gap-2 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
              <Download className="w-4 h-4" /> Ekspor
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
            <h3 className="font-semibold text-gray-900 text-sm">Ringkasan Data</h3>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Total Santri Aktif</span>
              <span className="font-semibold">{db.masterSantri.filter(s => s.status === 'AKTIF').length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Total Santri</span>
              <span className="font-semibold">{db.masterSantri.length}</span>
            </div>
            {warningFields > 0 && (
              <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 rounded-lg p-2 mt-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{warningFields} santri memiliki data tidak lengkap (NIK / tanggal lahir kosong). Periksa sebelum ekspor.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preview */}
      {previewing && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 text-sm">Pratinjau Data (10 baris pertama)</h3>
            <span className="text-xs text-gray-500">Total: {db.masterSantri.length} record</span>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="text-left p-3">NIS</th>
                <th className="text-left p-3">Nama</th>
                <th className="text-left p-3">Lembaga</th>
                <th className="text-left p-3">Kelas</th>
                <th className="text-left p-3">Tanggal Masuk</th>
              </tr>
            </thead>
            <tbody>
              {previewData.map((s, i) => (
                <tr key={i} className="border-t border-gray-100">
                  <td className="p-3 font-mono text-xs">{s.nis}</td>
                  <td className="p-3">{s.nama}</td>
                  <td className="p-3">{s.lembaga}</td>
                  <td className="p-3">{s.kelas}</td>
                  <td className="p-3 text-gray-500">{s.tanggalMasuk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Riwayat Ekspor */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Riwayat Ekspor</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="text-left p-3">Tanggal</th>
              <th className="text-left p-3">Jenis Data</th>
              <th className="text-left p-3">Periode</th>
              <th className="text-left p-3">Format</th>
              <th className="text-right p-3">Record</th>
              <th className="text-left p-3">User</th>
              <th className="text-left p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {[...logEkspor].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(l => (
              <tr key={l.id} className="border-t border-gray-100">
                <td className="p-3 text-xs text-gray-500">{l.createdAt.slice(0, 16).replace('T', ' ')}</td>
                <td className="p-3">{l.jenisData}</td>
                <td className="p-3">{l.periode}</td>
                <td className="p-3 font-mono text-xs">{l.format}</td>
                <td className="p-3 text-right">{l.jumlahRecord}</td>
                <td className="p-3">{l.namaUser}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${l.status === 'SUKSES' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{l.status}</span></td>
              </tr>
            ))}
            {logEkspor.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-gray-400">Belum ada riwayat ekspor</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
