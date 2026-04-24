import { useState, useMemo } from 'react'
import { ClipboardList } from 'lucide-react'
import { db, formatTanggal } from '@shared/index'

const AKSI_LABEL: Record<string, string> = {
  KOREKSI_DATA:       'Koreksi Data Lengkap',
  EDIT_KONTAK_ORTU:   'Update Kontak Ortu',
  EDIT_DATA_WALI:     'Update Data Wali',
  UBAH_STATUS_SANTRI: 'Ubah Status',
  UBAH_KAMAR:         'Mutasi Kamar',
}

const AKSI_COLOR: Record<string, string> = {
  KOREKSI_DATA:       'bg-orange-100 text-orange-700',
  EDIT_KONTAK_ORTU:   'bg-blue-100 text-blue-700',
  EDIT_DATA_WALI:     'bg-blue-100 text-blue-700',
  UBAH_STATUS_SANTRI: 'bg-purple-100 text-purple-700',
  UBAH_KAMAR:         'bg-green-100 text-green-700',
}

const AKSI_OPTIONS = [
  { value: '',                 label: 'Semua Aksi' },
  { value: 'KOREKSI_DATA',     label: 'Koreksi Data' },
  { value: 'EDIT_KONTAK_ORTU', label: 'Update Kontak' },
  { value: 'EDIT_DATA_WALI',   label: 'Update Wali' },
  { value: 'UBAH_STATUS_SANTRI', label: 'Ubah Status' },
  { value: 'UBAH_KAMAR',       label: 'Mutasi Kamar' },
]

const inputCls = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white'

function keterangan(log: { aksi: string; detail?: Record<string, unknown> }): string {
  const det = log.detail
  if (!det) return '—'
  if (log.aksi === 'UBAH_STATUS_SANTRI') {
    return `${det.dari ?? ''} → ${det.ke ?? ''}`
  }
  const alasan = det.alasan as string | undefined
  return alasan ? `"${alasan}"` : '—'
}

export function AuditTrailSantriPage() {
  const [filterAksi,   setFilterAksi]   = useState('')
  const [filterNama,   setFilterNama]   = useState('')
  const [filterDari,   setFilterDari]   = useState('')
  const [filterSampai, setFilterSampai] = useState('')

  const allEntries = useMemo(() =>
    db.auditLog
      .filter(l => l.target_tipe === 'MasterSantri')
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
  , [])

  const today = new Date().toISOString().split('T')[0]
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString().split('T')[0]

  const pills = useMemo(() => ({
    total:    allEntries.length,
    hariIni:  allEntries.filter(l => l.created_at.startsWith(today)).length,
    tujuhHari: allEntries.filter(l => l.created_at >= sevenDaysAgo).length,
  }), [allEntries, today, sevenDaysAgo])

  const filtered = useMemo(() => {
    return allEntries.filter(l => {
      if (filterAksi && l.aksi !== filterAksi) return false
      if (filterNama) {
        const santri = db.masterSantri.find(s => s.id === l.target_id)
        if (!santri?.nama_lengkap.toLowerCase().includes(filterNama.toLowerCase())) return false
      }
      if (filterDari   && l.created_at < filterDari) return false
      if (filterSampai && l.created_at > filterSampai + 'T23:59:59Z') return false
      return true
    })
  }, [allEntries, filterAksi, filterNama, filterDari, filterSampai])

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <ClipboardList className="w-5 h-5 text-primary-600 shrink-0" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">Audit Trail — Buku Induk</h1>
            <p className="text-sm text-gray-500">Semua perubahan data santri yang tercatat di sistem.</p>
          </div>
        </div>
        <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-1 rounded-full self-start">
          Export CSV — Segera
        </span>
      </div>

      {/* Summary pills */}
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5 text-xs font-medium text-gray-600">
          Total Log: <span className="font-bold text-gray-900 ml-0.5">{pills.total}</span>
        </div>
        <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-100 rounded-full px-3 py-1.5 text-xs font-medium text-blue-600">
          Hari Ini: <span className="font-bold ml-0.5">{pills.hariIni}</span>
        </div>
        <div className="flex items-center gap-1.5 bg-primary-50 border border-primary-100 rounded-full px-3 py-1.5 text-xs font-medium text-primary-600">
          7 Hari Terakhir: <span className="font-bold ml-0.5">{pills.tujuhHari}</span>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2">
        <select value={filterAksi} onChange={e => setFilterAksi(e.target.value)} className={inputCls}>
          {AKSI_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <input
          className={`${inputCls} flex-1 min-w-[160px]`}
          placeholder="Cari nama santri..."
          value={filterNama}
          onChange={e => setFilterNama(e.target.value)}
        />
        <input type="date" className={inputCls} value={filterDari}   onChange={e => setFilterDari(e.target.value)} />
        <input type="date" className={inputCls} value={filterSampai} onChange={e => setFilterSampai(e.target.value)} />
        {(filterAksi || filterNama || filterDari || filterSampai) && (
          <button
            onClick={() => { setFilterAksi(''); setFilterNama(''); setFilterDari(''); setFilterSampai('') }}
            className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 border border-gray-200 rounded-lg">
            Reset
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Waktu</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Santri</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Aksi</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Oleh</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-gray-400 py-10 text-sm">
                    {allEntries.length === 0
                      ? 'Belum ada perubahan data tercatat. Lakukan edit di Buku Induk untuk melihat log di sini.'
                      : 'Tidak ada log yang sesuai filter.'}
                  </td>
                </tr>
              ) : filtered.map(log => {
                const santri = db.masterSantri.find(s => s.id === log.target_id)
                const staf   = db.staf.find(s => s.id === log.aktor_id)
                return (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                      {formatTanggal(log.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 text-sm">
                        {santri?.nama_lengkap ?? log.target_id}
                      </p>
                      {santri && (
                        <p className="text-xs text-gray-400">{santri.nis}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${AKSI_COLOR[log.aksi] ?? 'bg-gray-100 text-gray-600'}`}>
                        {AKSI_LABEL[log.aksi] ?? log.aksi}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">
                      {staf?.nama ?? log.aktor_id}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 hidden lg:table-cell max-w-xs truncate">
                      {keterangan({ aksi: log.aksi, detail: log.detail })}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div className="px-4 py-2 border-t border-gray-100 bg-gray-50">
            <p className="text-xs text-gray-400">{filtered.length} log ditampilkan</p>
          </div>
        )}
      </div>
    </div>
  )
}
