import { useState } from 'react'
import { Download, AlertTriangle } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

type AgingBucket = '0-30' | '31-60' | '61-90' | '91-180' | '>180'

function getAgingBucket(hariTerlambat: number): AgingBucket {
  if (hariTerlambat <= 30) return '0-30'
  if (hariTerlambat <= 60) return '31-60'
  if (hariTerlambat <= 90) return '61-90'
  if (hariTerlambat <= 180) return '91-180'
  return '>180'
}

function getRisikoBadge(bucket: AgingBucket) {
  const map: Record<AgingBucket, [string, string]> = {
    '0-30':   ['bg-yellow-100 text-yellow-700', 'Rendah'],
    '31-60':  ['bg-orange-100 text-orange-700', 'Sedang'],
    '61-90':  ['bg-red-100 text-red-700', 'Tinggi'],
    '91-180': ['bg-red-200 text-red-900 font-semibold', 'Kritis'],
    '>180':   ['bg-red-300 text-red-950 font-bold', 'Macet'],
  }
  return map[bucket]
}

const BUCKET_LABELS: AgingBucket[] = ['0-30', '31-60', '61-90', '91-180', '>180']

export function AgingPiutangPage() {
  const [filterBucket, setFilterBucket] = useState<AgingBucket | 'semua'>('semua')
  const today = new Date()

  // Build aging rows for UNPAID/PARTIAL tagihan
  const rows = db.tagihan
    .filter(t => t.status === 'UNPAID' || t.status === 'PARTIAL')
    .map(t => {
      const santri = db.masterSantri.find(s => s.id === t.santri_id)
      const jatuhTempo = new Date(t.jatuh_tempo)
      const hariTerlambat = Math.max(0, Math.floor((today.getTime() - jatuhTempo.getTime()) / 86400000))
      const sisa = t.nominal - t.nominal_dibayar
      const bucket = getAgingBucket(hariTerlambat)
      return { tagihan: t, santri, hariTerlambat, sisa, bucket }
    })
    .sort((a, b) => b.hariTerlambat - a.hariTerlambat)

  const filtered = filterBucket === 'semua' ? rows : rows.filter(r => r.bucket === filterBucket)

  // Summary per bucket
  const summary = BUCKET_LABELS.map(b => ({
    bucket: b,
    count: rows.filter(r => r.bucket === b).length,
    total: rows.filter(r => r.bucket === b).reduce((s, r) => s + r.sisa, 0),
  }))

  const grandTotal = rows.reduce((s, r) => s + r.sisa, 0)

  function handleExport() {
    const header = 'Santri,NIS,Tagihan,Jatuh Tempo,Hari Terlambat,Sisa,Risiko\n'
    const body = filtered.map(r =>
      `${r.santri?.nama_lengkap ?? '-'},${r.santri?.nis ?? '-'},"${r.tagihan.nama_tagihan}",${r.tagihan.jatuh_tempo},${r.hariTerlambat},${r.sisa},${getRisikoBadge(r.bucket)[1]}`
    ).join('\n')
    const blob = new Blob([header + body], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `aging-piutang-${today.toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Aging Piutang</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Analisis keterlambatan tagihan — {rows.length} tagihan outstanding · Total {formatRupiah(grandTotal)}
          </p>
        </div>
        <button onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {summary.map(s => {
          const [badgeClass, label] = getRisikoBadge(s.bucket)
          return (
            <button key={s.bucket}
              onClick={() => setFilterBucket(filterBucket === s.bucket ? 'semua' : s.bucket)}
              className={`p-3 rounded-xl border text-left transition-colors ${
                filterBucket === s.bucket ? 'border-primary-400 bg-primary-50' : 'border-gray-100 bg-white hover:bg-gray-50'
              }`}>
              <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${badgeClass}`}>{label}</span>
                <span className="text-xs text-gray-500">{s.bucket} hr</span>
              </div>
              <p className="text-lg font-bold text-gray-900">{s.count}</p>
              <p className="text-xs text-gray-500">{formatRupiah(s.total)}</p>
            </button>
          )
        })}
      </div>

      {/* Filter pill */}
      {filterBucket !== 'semua' && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Filter aktif:</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-primary-100 text-primary-700 font-medium">
            {filterBucket} hari
          </span>
          <button onClick={() => setFilterBucket('semua')} className="text-xs text-gray-400 hover:text-gray-600">&times; Hapus filter</button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Santri</th>
              <th className="px-4 py-3 text-left">Tagihan</th>
              <th className="px-4 py-3 text-left">Jatuh Tempo</th>
              <th className="px-4 py-3 text-center">Hari Terlambat</th>
              <th className="px-4 py-3 text-right">Sisa Tagihan</th>
              <th className="px-4 py-3 text-center">Risiko</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-400 text-sm">
                  Tidak ada tagihan outstanding untuk filter ini.
                </td>
              </tr>
            ) : filtered.map(({ tagihan, santri, hariTerlambat, sisa, bucket }) => {
              const [badgeClass, label] = getRisikoBadge(bucket)
              return (
                <tr key={tagihan.id} className={`hover:bg-gray-50 ${(bucket === '91-180' || bucket === '>180') ? 'bg-red-50/30' : 'bg-white'}`}>
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-gray-900">{santri?.nama_lengkap ?? '-'}</p>
                    <p className="text-xs text-gray-400">{santri?.nis} · {santri?.kelas}</p>
                  </td>
                  <td className="px-4 py-2.5 text-gray-700">{tagihan.nama_tagihan}</td>
                  <td className="px-4 py-2.5 text-gray-600">{tagihan.jatuh_tempo}</td>
                  <td className="px-4 py-2.5 text-center">
                    {hariTerlambat === 0 ? (
                      <span className="text-xs text-gray-400">Belum lewat</span>
                    ) : (
                      <span className="flex items-center justify-center gap-1">
                        {(bucket === '91-180' || bucket === '>180') && <AlertTriangle className="w-3 h-3 text-red-500" />}
                        <span className={`font-medium ${hariTerlambat > 30 ? 'text-red-600' : 'text-orange-600'}`}>
                          {hariTerlambat} hr
                        </span>
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{formatRupiah(sisa)}</td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${badgeClass}`}>{label}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
          {filtered.length > 0 && (
            <tfoot className="bg-gray-50 border-t border-gray-200">
              <tr>
                <td colSpan={4} className="px-4 py-2.5 text-sm font-semibold text-gray-700">Total</td>
                <td className="px-4 py-2.5 text-right font-bold text-gray-900">
                  {formatRupiah(filtered.reduce((s, r) => s + r.sisa, 0))}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  )
}
