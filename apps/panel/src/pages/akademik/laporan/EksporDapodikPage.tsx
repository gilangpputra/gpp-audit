import { useState } from 'react'
import { db, formatTanggal } from '@shared/index'
import { addJobEkspor } from '../../../store/academicStoreLanjutan'
import type { FormatEksporDapodik } from '@shared/types'

export function EksporDapodikPage() {
  const [format, setFormat] = useState<FormatEksporDapodik>('DAPODIK')
  const [periode, setPeriode] = useState('2025/2026')
  const [dataChecks, setDataChecks] = useState({
    santriAktif: true,
    nilai: true,
    presensi: false,
  })
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)

  function toggleCheck(key: keyof typeof dataChecks) {
    setDataChecks(prev => ({ ...prev, [key]: !prev[key] }))
  }

  function countRecords() {
    let count = 0
    if (dataChecks.santriAktif) count += db.masterSantri.length
    if (dataChecks.nilai) count += db.nilaiSantri.length
    if (dataChecks.presensi) count += db.absensiRecord.length
    return count
  }

  function handleEkspor() {
    setLoading(true)
    const jumlah = countRecords()
    setTimeout(() => {
      addJobEkspor({
        format,
        periode,
        jumlahRecord: jumlah,
        status: 'SUCCESS',
        createdBy: 'Admin Akademik',
      })
      setLoading(false)
      setToast(`Ekspor ${format} berhasil disimulasikan (${jumlah} record)`)
      forceUpdate(n => n + 1)
      setTimeout(() => setToast(''), 4000)
    }, 1500)
  }

  const history = [...db.jobEkspor].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm">
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-xl font-bold text-gray-900">Ekspor Dapodik / EMIS</h1>
        <p className="text-sm text-gray-500">Ekspor data akademik ke format pelaporan pemerintah</p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-2">
        <span className="text-amber-600 text-sm mt-0.5">⚠</span>
        <p className="text-sm text-amber-700">
          <span className="font-semibold">[Demo]</span> File tidak benar-benar diunduh.
          Fitur ini mensimulasikan proses ekspor dan mencatat log. Integrasi penuh menunggu backend.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Form */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-5">
          <h2 className="text-sm font-semibold text-gray-900">Konfigurasi Ekspor</h2>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Format</label>
            <div className="flex gap-3">
              {(['DAPODIK', 'EMIS'] as FormatEksporDapodik[]).map(f => (
                <button key={f} onClick={() => setFormat(f)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                    format === f
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}>{f}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Periode</label>
            <select value={periode} onChange={e => setPeriode(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="2025/2026">2025/2026</option>
              <option value="2024/2025">2024/2025</option>
              <option value="2023/2024">2023/2024</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Data yang Diekspor</label>
            <div className="space-y-2">
              {([
                { key: 'santriAktif', label: 'Santri Aktif', count: db.masterSantri.length },
                { key: 'nilai', label: 'Data Nilai', count: db.nilaiSantri.length },
                { key: 'presensi', label: 'Data Presensi', count: db.absensiRecord.length },
              ] as const).map(item => (
                <label key={item.key} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dataChecks[item.key]}
                    onChange={() => toggleCheck(item.key)}
                    className="w-4 h-4 rounded border-gray-300 text-primary-600"
                  />
                  <span className="text-sm text-gray-700">{item.label}</span>
                  <span className="text-xs text-gray-400 ml-auto">{item.count} record</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
            Estimasi total: <span className="font-semibold text-gray-900">{countRecords()} record</span>
          </div>

          <button
            onClick={handleEkspor}
            disabled={loading || !Object.values(dataChecks).some(Boolean)}
            className="w-full py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Memproses...
              </>
            ) : `Ekspor ${format} (Simulasi)`}
          </button>
        </div>

        {/* History */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Riwayat Ekspor</h2>
          </div>
          {history.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-400 text-sm">Belum ada riwayat ekspor</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {history.map(job => (
                <div key={job.id} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold bg-primary-100 text-primary-700 px-2 py-0.5 rounded">
                          {job.format}
                        </span>
                        <span className="text-xs text-gray-600">{job.periode}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {job.jumlahRecord} record · oleh {job.createdBy}
                      </p>
                      <p className="text-xs text-gray-400">{formatTanggal(job.createdAt)}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                      job.status === 'SUCCESS' ? 'bg-green-100 text-green-700' :
                      job.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>{job.status}</span>
                  </div>
                  {job.errorMessage && (
                    <p className="text-xs text-red-500 mt-1">{job.errorMessage}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
