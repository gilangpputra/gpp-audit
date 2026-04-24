import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { formatRupiah, formatTanggal } from '@shared/index'
import { Download } from 'lucide-react'
import type { StatusAset, SumberPerolehanAset } from '@shared/types'

const STATUS_LABEL: Record<StatusAset, string> = {
  AKTIF: 'Aktif', DALAM_PERBAIKAN: 'Dalam Perbaikan',
  TIDAK_LAYAK: 'Tidak Layak', DIHAPUSKAN: 'Dihapuskan',
}
const STATUS_COLOR: Record<StatusAset, string> = {
  AKTIF: 'bg-green-100 text-green-700',
  DALAM_PERBAIKAN: 'bg-yellow-100 text-yellow-700',
  TIDAK_LAYAK: 'bg-red-100 text-red-700',
  DIHAPUSKAN: 'bg-gray-100 text-gray-500',
}

export function LaporanAsetPage() {
  const [filterStatus, setFilterStatus] = useState('')
  const [filterKat, setFilterKat] = useState('')
  const [filterLokasi, setFilterLokasi] = useState('')
  const [filterSumber, setFilterSumber] = useState('')

  const filtered = useMemo(() => db.aset.filter(a => {
    if (filterStatus && a.status !== filterStatus) return false
    if (filterKat && a.kategoriId !== filterKat) return false
    if (filterLokasi && !a.lokasi.toLowerCase().includes(filterLokasi.toLowerCase())) return false
    if (filterSumber && a.sumberPerolehan !== filterSumber) return false
    return true
  }), [filterStatus, filterKat, filterLokasi, filterSumber])

  const summary = useMemo(() => {
    const totalPerolehan = filtered.reduce((s, a) => s + a.nilaiPerolehan, 0)
    const now = new Date().getTime()
    const avgUmur = filtered.length
      ? filtered.reduce((s, a) => {
          const tgl = new Date(a.tanggalPerolehan).getTime()
          return s + (now - tgl) / (1000 * 60 * 60 * 24 * 365)
        }, 0) / filtered.length
      : 0

    // Get nilai buku dari penyusutan terbaru
    const nilaiBukuMap = new Map<string, number>()
    for (const p of db.penyusutanAset) {
      const cur = nilaiBukuMap.get(p.asetId)
      if (cur === undefined || p.periode > (db.penyusutanAset.find(pp => pp.asetId === p.asetId && pp.nilaiBuku === cur)?.periode ?? '')) {
        nilaiBukuMap.set(p.asetId, p.nilaiBuku)
      }
    }
    const totalNilaiBuku = filtered.reduce((s, a) => s + (nilaiBukuMap.get(a.id) ?? a.nilaiPerolehan), 0)

    return { totalPerolehan, totalNilaiBuku, avgUmur: avgUmur.toFixed(1) }
  }, [filtered])

  const getKatNama = (id: string) => db.kategoriAset.find(k => k.id === id)?.nama ?? '-'
  const getNilaiBuku = (asetId: string) => {
    const sorted = db.penyusutanAset.filter(p => p.asetId === asetId).sort((a, b) => b.periode.localeCompare(a.periode))
    return sorted[0]?.nilaiBuku ?? db.aset.find(a => a.id === asetId)?.nilaiPerolehan ?? 0
  }

  const lokasiOptions: string[] = Array.from(new Set<string>(db.aset.map(a => a.lokasi.split(' - ')[0]))).sort()

  function exportCSV() {
    const header = ['Kode','Nama Aset','Kategori','Status','Nilai Perolehan','Nilai Buku','Lokasi','Penanggung Jawab','Tgl Perolehan']
    const rows = filtered.map(a => [
      a.kodeAset, a.namaAset, getKatNama(a.kategoriId),
      STATUS_LABEL[a.status], a.nilaiPerolehan, getNilaiBuku(a.id),
      a.lokasi, a.penanggungJawab, a.tanggalPerolehan,
    ])
    const csv = [header, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `laporan-aset-${new Date().toISOString().slice(0,10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Laporan Inventaris Aset</h1>
          <p className="text-sm text-gray-500">{filtered.length} aset ditampilkan</p>
        </div>
        <button onClick={exportCSV}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700">
          <Download size={16} /> Export CSV
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Aset', value: filtered.length, color: 'bg-blue-50 text-blue-700' },
          { label: 'Total Nilai Perolehan', value: formatRupiah(summary.totalPerolehan), color: 'bg-purple-50 text-purple-700', sm: true },
          { label: 'Total Nilai Buku', value: formatRupiah(summary.totalNilaiBuku), color: 'bg-green-50 text-green-700', sm: true },
          { label: 'Rata-rata Umur Aset', value: `${summary.avgUmur} tahun`, color: 'bg-orange-50 text-orange-700', sm: true },
        ].map(c => (
          <div key={c.label} className={`rounded-xl p-4 ${c.color.split(' ')[0]}`}>
            <p className={`font-bold ${c.color.split(' ')[1]} ${c.sm ? 'text-base' : 'text-2xl'}`}>{c.value}</p>
            <p className={`text-xs mt-0.5 ${c.color.split(' ')[1]} opacity-80`}>{c.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-3 flex-wrap">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Status</option>
          {Object.entries(STATUS_LABEL).map(([v,l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={filterKat} onChange={e => setFilterKat(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Kategori</option>
          {db.kategoriAset.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
        <select value={filterLokasi} onChange={e => setFilterLokasi(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Lokasi</option>
          {lokasiOptions.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={filterSumber} onChange={e => setFilterSumber(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Sumber</option>
          {(['PEMBELIAN','HIBAH','WAKAF','PRODUKSI_SENDIRI'] as SumberPerolehanAset[]).map(s => (
            <option key={s} value={s}>{s.replace('_',' ')}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Kode','Nama Aset','Kategori','Status','Nilai Perolehan','Nilai Buku','Lokasi','Penanggung Jawab'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs text-gray-600">{a.kodeAset}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{a.namaAset}</td>
                <td className="px-4 py-3 text-gray-600">{getKatNama(a.kategoriId)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[a.status]}`}>
                    {STATUS_LABEL[a.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-700">{formatRupiah(a.nilaiPerolehan)}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{formatRupiah(getNilaiBuku(a.id))}</td>
                <td className="px-4 py-3 text-gray-600 max-w-[160px] truncate">{a.lokasi}</td>
                <td className="px-4 py-3 text-gray-600">{a.penanggungJawab}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400 text-sm">Tidak ada aset ditemukan</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
