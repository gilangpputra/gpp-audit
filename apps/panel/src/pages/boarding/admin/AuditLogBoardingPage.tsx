import { useState, useMemo } from 'react'
import { db } from '@shared/index'

const AKSI_BOARDING = [
  'CATAT_PELANGGARAN', 'BATALKAN_SANKSI', 'CATAT_REWARD',
  'SETUJUI_IZIN', 'TOLAK_IZIN', 'KONFIRMASI_KEMBALI',
  'SCAN_GATE_PASS', 'ALOKASI_KAMAR', 'PINDAH_KAMAR', 'KELUAR_ASRAMA',
  'CATAT_KUNJUNGAN_UKS', 'TANDAI_PULANG', 'RUJUK_EKSTERNAL',
  'CATAT_PAKET', 'AMBIL_PAKET',
  'CATAT_TAMU', 'SELESAI_KUNJUNGAN',
  'COMMIT_SANTRI', 'APPROVE_DOKUMEN', 'VERIFIKASI_BAYAR',
]

export function AuditLogBoardingPage() {
  const [periodeFrom, setPeriodeFrom] = useState('')
  const [periodeTo, setPeriodeTo] = useState('')
  const [aktorFilter, setAktorFilter] = useState('')
  const [aksiFilter, setAksiFilter] = useState('all')
  const [search, setSearch] = useState('')

  // Gabungkan auditLog umum dan filter domain boarding
  const allLogs = useMemo(() => {
    const boardingAksi = new Set(AKSI_BOARDING)
    return db.auditLog
      .filter(log => boardingAksi.has(log.aksi) || log.target_tipe === 'Boarding')
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
  }, [])

  const filtered = useMemo(() => {
    return allLogs.filter(log => {
      const waktu = log.created_at.slice(0, 10)
      if (periodeFrom && waktu < periodeFrom) return false
      if (periodeTo && waktu > periodeTo) return false
      if (aktorFilter && !log.aktor_id.toLowerCase().includes(aktorFilter.toLowerCase())) return false
      if (aksiFilter !== 'all' && log.aksi !== aksiFilter) return false
      if (search) {
        const q = search.toLowerCase()
        if (!log.aksi.toLowerCase().includes(q) &&
            !log.aktor_id.toLowerCase().includes(q) &&
            !log.target_id.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [allLogs, periodeFrom, periodeTo, aktorFilter, aksiFilter, search])

  const stafMap = useMemo(() => {
    const m: Record<string, string> = {}
    db.staf.forEach(s => { m[s.id] = s.nama })
    return m
  }, [])

  const aksiColor: Record<string, string> = {
    SETUJUI_IZIN: 'bg-green-100 text-green-700',
    TOLAK_IZIN: 'bg-red-100 text-red-700',
    CATAT_PELANGGARAN: 'bg-red-100 text-red-700',
    BATALKAN_SANKSI: 'bg-gray-100 text-gray-600',
    CATAT_REWARD: 'bg-green-100 text-green-700',
    SCAN_GATE_PASS: 'bg-blue-100 text-blue-700',
    ALOKASI_KAMAR: 'bg-primary-100 text-primary-700',
    PINDAH_KAMAR: 'bg-amber-100 text-amber-700',
    KELUAR_ASRAMA: 'bg-gray-100 text-gray-600',
    RUJUK_EKSTERNAL: 'bg-red-100 text-red-700',
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Audit Log Boarding</h1>
        <p className="text-sm text-gray-500 mt-0.5">Riwayat semua aksi staf di modul Boarding</p>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Dari Tanggal</label>
            <input type="date" value={periodeFrom} onChange={e => setPeriodeFrom(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Sampai Tanggal</label>
            <input type="date" value={periodeTo} onChange={e => setPeriodeTo(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Tipe Aksi</label>
            <select value={aksiFilter} onChange={e => setAksiFilter(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="all">Semua Aksi</option>
              {AKSI_BOARDING.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Cari</label>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="ID aktor, aksi, target..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="flex items-center gap-4 text-sm text-gray-500">
        <span>Menampilkan <strong className="text-gray-900">{filtered.length}</strong> dari {allLogs.length} log</span>
        {(periodeFrom || periodeTo || aksiFilter !== 'all' || search) && (
          <button onClick={() => { setPeriodeFrom(''); setPeriodeTo(''); setAktorFilter(''); setAksiFilter('all'); setSearch('') }}
            className="text-primary-600 hover:underline text-xs">
            Reset filter
          </button>
        )}
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Waktu</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Aktor</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Aksi</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Target</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map(log => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                  <p className="text-xs">{log.created_at.slice(0, 10)}</p>
                  <p className="text-xs text-gray-400">{log.created_at.slice(11, 16)}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-gray-800">{stafMap[log.aktor_id] ?? log.aktor_id}</p>
                  <p className="text-xs text-gray-400">{log.aktor_tipe}</p>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    aksiColor[log.aksi] ?? 'bg-gray-100 text-gray-600'
                  }`}>
                    {log.aksi}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <p className="text-gray-700 text-xs">{log.target_tipe}</p>
                  <p className="text-gray-400 text-xs font-mono">{log.target_id}</p>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500 max-w-xs">
                  {log.detail ? (
                    <span className="font-mono bg-gray-50 px-2 py-0.5 rounded text-[10px]">
                      {JSON.stringify(log.detail)}
                    </span>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <p className="text-sm">Tidak ada log yang sesuai filter</p>
            <p className="text-xs mt-1">Coba ubah rentang tanggal atau filter aksi</p>
          </div>
        )}
      </div>
    </div>
  )
}
