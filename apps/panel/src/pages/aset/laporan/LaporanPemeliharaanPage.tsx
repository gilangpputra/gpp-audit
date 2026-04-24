import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { formatRupiah } from '@shared/index'
import type { StatusWorkOrder, TipeWorkOrder } from '@shared/types'

const STATUS_COLOR: Record<StatusWorkOrder, string> = {
  DIAJUKAN: 'bg-blue-100 text-blue-700',
  DITERIMA: 'bg-purple-100 text-purple-700',
  DALAM_PERBAIKAN: 'bg-yellow-100 text-yellow-700',
  SELESAI: 'bg-green-100 text-green-700',
  DIVERIFIKASI: 'bg-emerald-100 text-emerald-700',
  DIBATALKAN: 'bg-gray-100 text-gray-500',
}

export function LaporanPemeliharaanPage() {
  const [filterStatus, setFilterStatus] = useState('')
  const [filterTipe, setFilterTipe] = useState('')
  const [filterTeknisi, setFilterTeknisi] = useState('')
  const [filterPeriode, setFilterPeriode] = useState('')

  const filtered = useMemo(() => db.workOrderAset.filter(w => {
    if (filterStatus && w.status !== filterStatus) return false
    if (filterTipe && w.tipe !== filterTipe) return false
    if (filterTeknisi && w.teknisiId !== filterTeknisi) return false
    if (filterPeriode && !w.createdAt.startsWith(filterPeriode)) return false
    return true
  }), [filterStatus, filterTipe, filterTeknisi, filterPeriode])

  const summary = useMemo(() => {
    const total = filtered.length
    const selesai = filtered.filter(w => ['SELESAI','DIVERIFIKASI'].includes(w.status)).length
    const totalBiaya = filtered.reduce((s, w) => s + (w.biayaPerbaikan ?? 0), 0)
    const withDur = filtered.filter(w => w.tanggalMulai && w.tanggalSelesai)
    const avgDur = withDur.length
      ? withDur.reduce((s, w) => {
          const start = new Date(w.tanggalMulai!).getTime()
          const end = new Date(w.tanggalSelesai!).getTime()
          return s + (end - start) / (1000 * 60 * 60 * 24)
        }, 0) / withDur.length
      : 0
    return { total, selesai, totalBiaya, avgDur: avgDur.toFixed(1) }
  }, [filtered])

  // Top 5 aset paling sering masuk WO
  const top5Aset = useMemo(() => {
    const counts = new Map<string, number>()
    for (const w of db.workOrderAset) {
      counts.set(w.asetId, (counts.get(w.asetId) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [])

  const getAsetNama = (id: string) => db.aset.find(a => a.id === id)?.namaAset ?? id
  const getStafNama = (id?: string) => id ? (db.staf.find(s => s.id === id)?.nama ?? id) : '-'

  function getDurasi(w: typeof db.workOrderAset[0]) {
    if (!w.tanggalMulai || !w.tanggalSelesai) return '-'
    const days = Math.round((new Date(w.tanggalSelesai).getTime() - new Date(w.tanggalMulai).getTime()) / (1000*60*60*24))
    return `${days} hari`
  }

  const teknisiList: string[] = Array.from(new Set<string>(db.workOrderAset.filter(w => w.teknisiId).map(w => w.teknisiId!)))
  const periodes: string[] = Array.from(new Set<string>(db.workOrderAset.map(w => w.createdAt.slice(0,7)))).sort().reverse()

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Laporan Pemeliharaan</h1>
        <p className="text-sm text-gray-500">Riwayat work order dan biaya perbaikan</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Work Order', value: summary.total, color: 'bg-blue-50 text-blue-700' },
          { label: 'Selesai', value: summary.selesai, color: 'bg-green-50 text-green-700' },
          { label: 'Rata-rata Durasi', value: `${summary.avgDur} hari`, color: 'bg-orange-50 text-orange-700', sm: true },
          { label: 'Total Biaya Perbaikan', value: formatRupiah(summary.totalBiaya), color: 'bg-red-50 text-red-700', sm: true },
        ].map(c => (
          <div key={c.label} className={`rounded-xl p-4 ${c.color.split(' ')[0]}`}>
            <p className={`font-bold ${c.color.split(' ')[1]} ${c.sm ? 'text-base' : 'text-2xl'}`}>{c.value}</p>
            <p className={`text-xs mt-0.5 ${c.color.split(' ')[1]} opacity-80`}>{c.label}</p>
          </div>
        ))}
      </div>

      {/* Top 5 Aset */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Top 5 Aset Paling Sering Masuk Work Order</h2>
        <div className="space-y-2">
          {top5Aset.map(([asetId, count], idx) => {
            const maxCount = top5Aset[0]?.[1] ?? 1
            return (
              <div key={asetId} className="flex items-center gap-3">
                <span className="text-xs font-medium text-gray-400 w-4">{idx + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-800">{getAsetNama(asetId)}</span>
                    <span className="text-sm font-bold text-gray-900">{count}×</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full">
                    <div className="h-1.5 bg-primary-500 rounded-full" style={{ width: `${(count / maxCount) * 100}%` }} />
                  </div>
                </div>
              </div>
            )
          })}
          {top5Aset.length === 0 && <p className="text-sm text-gray-400">Belum ada work order</p>}
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-3 flex-wrap">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Status</option>
          {Object.keys(STATUS_COLOR).map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
        </select>
        <select value={filterTipe} onChange={e => setFilterTipe(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Tipe</option>
          <option value="KOREKTIF">Korektif</option>
          <option value="PREVENTIF">Preventif</option>
        </select>
        <select value={filterTeknisi} onChange={e => setFilterTeknisi(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Teknisi</option>
          {teknisiList.map(id => <option key={id} value={id}>{getStafNama(id)}</option>)}
        </select>
        <select value={filterPeriode} onChange={e => setFilterPeriode(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Periode</option>
          {periodes.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Aset','Judul','Tipe','Status','Teknisi','Mulai','Selesai','Durasi','Biaya'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(w => (
              <tr key={w.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900 max-w-[120px] truncate">{getAsetNama(w.asetId)}</td>
                <td className="px-4 py-3 text-gray-700 max-w-[150px] truncate">{w.judulKerusakan}</td>
                <td className="px-4 py-3"><span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{w.tipe}</span></td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${STATUS_COLOR[w.status]}`}>
                    {w.status.replace(/_/g,' ')}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600 text-xs">{getStafNama(w.teknisiId)}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{w.tanggalMulai?.slice(0,10) ?? '-'}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{w.tanggalSelesai?.slice(0,10) ?? '-'}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{getDurasi(w)}</td>
                <td className="px-4 py-3 text-gray-700">{w.biayaPerbaikan ? formatRupiah(w.biayaPerbaikan) : '-'}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400 text-sm">Tidak ada data work order</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
