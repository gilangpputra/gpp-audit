import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import type { PPSBAuditLog, AksiAuditPPSB } from '@shared/types'
import { Search, Download, Eye, Users } from 'lucide-react'

const AKSI_LABELS: Record<AksiAuditPPSB, string> = {
  APPROVE_DOKUMEN: 'Approve Dokumen',
  REJECT_DOKUMEN: 'Tolak Dokumen',
  INPUT_NILAI: 'Input Nilai',
  UBAH_STATUS: 'Ubah Status',
  PROMOSI_WAITING_LIST: 'Promosi Waiting List',
  BUAT_PENGAJUAN_BEASISWA: 'Buat Pengajuan Beasiswa',
  AKSI_MASSAL: 'Aksi Massal',
}

const AKSI_COLORS: Record<AksiAuditPPSB, string> = {
  APPROVE_DOKUMEN: 'bg-green-100 text-green-700',
  REJECT_DOKUMEN: 'bg-red-100 text-red-700',
  INPUT_NILAI: 'bg-blue-100 text-blue-700',
  UBAH_STATUS: 'bg-purple-100 text-purple-700',
  PROMOSI_WAITING_LIST: 'bg-amber-100 text-amber-700',
  BUAT_PENGAJUAN_BEASISWA: 'bg-teal-100 text-teal-700',
  AKSI_MASSAL: 'bg-orange-100 text-orange-700',
}

export function AuditTrailPPSBPage() {
  const [filterUser, setFilterUser] = useState('')
  const [filterAksi, setFilterAksi] = useState('')
  const [search, setSearch] = useState('')
  const [onlyMassal, setOnlyMassal] = useState(false)
  const [detail, setDetail] = useState<PPSBAuditLog | null>(null)

  const logs = useMemo(() => {
    let items = [...db.ppsbAuditLog]
    if (filterUser) items = items.filter(l => l.userId === filterUser)
    if (filterAksi) items = items.filter(l => l.aksi === filterAksi)
    if (search) items = items.filter(l =>
      l.namaCalonSantri.toLowerCase().includes(search.toLowerCase()) ||
      l.namaUser.toLowerCase().includes(search.toLowerCase())
    )
    if (onlyMassal) items = items.filter(l => l.isMassal)
    return items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }, [filterUser, filterAksi, search, onlyMassal])

  const uniqueUsers = [...new Set(db.ppsbAuditLog.map(l => l.userId))]
    .map(uid => ({ id: uid, nama: db.ppsbAuditLog.find(l => l.userId === uid)!.namaUser }))

  const aksiList = Object.keys(AKSI_LABELS) as AksiAuditPPSB[]

  function parseJson(str?: string): Record<string, unknown> | null {
    if (!str) return null
    try { return JSON.parse(str) } catch { return null }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Trail PPSB</h1>
          <p className="text-gray-500 text-sm mt-1">Log semua aksi panitia dalam proses PPSB</p>
        </div>
        <button onClick={() => alert('Ekspor Log — Fitur Demo')}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
          <Download className="w-4 h-4" /> Ekspor Log (Demo)
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama calon / panitia..."
            className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm w-56 focus:outline-none focus:ring-1 focus:ring-primary-500" />
        </div>
        <select value={filterUser} onChange={e => setFilterUser(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Panitia</option>
          {uniqueUsers.map(u => <option key={u.id} value={u.id}>{u.nama}</option>)}
        </select>
        <select value={filterAksi} onChange={e => setFilterAksi(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Aksi</option>
          {aksiList.map(a => <option key={a} value={a}>{AKSI_LABELS[a]}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input type="checkbox" checked={onlyMassal} onChange={e => setOnlyMassal(e.target.checked)} />
          <Users className="w-4 h-4" /> Massal saja
        </label>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="text-left p-3">Timestamp</th>
              <th className="text-left p-3">Panitia</th>
              <th className="text-left p-3">Aksi</th>
              <th className="text-left p-3">Calon</th>
              <th className="text-left p-3">Detail</th>
              <th className="text-left p-3">Massal</th>
              <th className="text-left p-3">Lihat</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(l => (
              <tr key={l.id} className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer" onClick={() => setDetail(l)}>
                <td className="p-3 text-xs text-gray-500">{l.timestamp.slice(0, 16).replace('T', ' ')}</td>
                <td className="p-3 font-medium">{l.namaUser}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${AKSI_COLORS[l.aksi]}`}>{AKSI_LABELS[l.aksi]}</span></td>
                <td className="p-3">{l.namaCalonSantri}</td>
                <td className="p-3 text-gray-600 max-w-xs truncate">{l.detail}</td>
                <td className="p-3">
                  {l.isMassal && (
                    <span className="flex items-center gap-1 text-xs text-orange-600">
                      <Users className="w-3 h-3" /> {l.jumlahMassal}
                    </span>
                  )}
                </td>
                <td className="p-3"><Eye className="w-4 h-4 text-gray-400" /></td>
              </tr>
            ))}
            {logs.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-gray-400">Tidak ada log audit</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Detail Log Audit</h2>
              <button onClick={() => setDetail(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex gap-2"><span className="text-gray-500 w-32 shrink-0">Timestamp</span><span>{detail.timestamp.slice(0, 19).replace('T', ' ')}</span></div>
              <div className="flex gap-2"><span className="text-gray-500 w-32 shrink-0">Panitia</span><span className="font-medium">{detail.namaUser}</span></div>
              <div className="flex gap-2"><span className="text-gray-500 w-32 shrink-0">Aksi</span><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${AKSI_COLORS[detail.aksi]}`}>{AKSI_LABELS[detail.aksi]}</span></div>
              <div className="flex gap-2"><span className="text-gray-500 w-32 shrink-0">Calon Santri</span><span>{detail.namaCalonSantri}</span></div>
              <div className="flex gap-2"><span className="text-gray-500 w-32 shrink-0">Detail</span><span>{detail.detail}</span></div>
              {detail.isMassal && <div className="flex gap-2"><span className="text-gray-500 w-32 shrink-0">Jumlah Massal</span><span className="font-medium">{detail.jumlahMassal} item</span></div>}
            </div>
            {(detail.dataLama || detail.dataBaru) && (
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2 uppercase">Perubahan Data</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Sebelum</p>
                    <pre className="bg-red-50 border border-red-100 rounded p-2 text-xs overflow-auto">
                      {detail.dataLama ? JSON.stringify(parseJson(detail.dataLama), null, 2) : '(tidak ada)'}
                    </pre>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Sesudah</p>
                    <pre className="bg-green-50 border border-green-100 rounded p-2 text-xs overflow-auto">
                      {detail.dataBaru ? JSON.stringify(parseJson(detail.dataBaru), null, 2) : '(tidak ada)'}
                    </pre>
                  </div>
                </div>
              </div>
            )}
            <div className="flex justify-end">
              <button onClick={() => setDetail(null)} className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
