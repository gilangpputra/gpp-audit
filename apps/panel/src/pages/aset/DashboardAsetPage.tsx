import { useMemo } from 'react'
import { db } from '@shared/index'
import { formatRupiah, formatTanggal } from '@shared/index'
import { Package2, Wrench, AlertTriangle, TrendingUp, Plus } from 'lucide-react'

export function DashboardAsetPage() {
  const stats = useMemo(() => {
    const aktif = db.aset.filter(a => a.status === 'AKTIF').length
    const perbaikan = db.aset.filter(a => a.status === 'DALAM_PERBAIKAN').length
    const tidakLayak = db.aset.filter(a => a.status === 'TIDAK_LAYAK').length
    const nilaiTotal = db.aset.reduce((s, a) => s + a.nilaiPerolehan, 0)
    const bulanIni = new Date().toISOString().slice(0, 7)
    const baru = db.aset.filter(a => a.createdAt.startsWith(bulanIni)).length
    return { aktif, perbaikan, tidakLayak, nilaiTotal, baru }
  }, [])

  const perKategori = useMemo(() => {
    return db.kategoriAset.map(k => {
      const asets = db.aset.filter(a => a.kategoriId === k.id)
      return {
        nama: k.nama,
        jumlah: asets.length,
        nilaiTotal: asets.reduce((s, a) => s + a.nilaiPerolehan, 0),
      }
    }).filter(k => k.jumlah > 0)
  }, [])

  const asetTerbaru = useMemo(() =>
    [...db.aset].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
  , [])

  const tidakLayakLama = useMemo(() => {
    const batas = new Date()
    batas.setDate(batas.getDate() - 30)
    return db.aset.filter(a =>
      a.status === 'TIDAK_LAYAK' &&
      new Date(a.updatedAt) < batas
    )
  }, [])

  const getKategoriNama = (id: string) => db.kategoriAset.find(k => k.id === id)?.nama ?? '-'

  const statusColor: Record<string, string> = {
    AKTIF: 'bg-green-100 text-green-700',
    DALAM_PERBAIKAN: 'bg-yellow-100 text-yellow-700',
    TIDAK_LAYAK: 'bg-red-100 text-red-700',
    DIHAPUSKAN: 'bg-gray-100 text-gray-600',
  }
  const statusLabel: Record<string, string> = {
    AKTIF: 'Aktif', DALAM_PERBAIKAN: 'Perbaikan', TIDAK_LAYAK: 'Tidak Layak', DIHAPUSKAN: 'Dihapuskan',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard Aset</h1>
        <p className="text-sm text-gray-500 mt-0.5">Ringkasan kondisi aset pesantren</p>
      </div>

      {tidakLayakLama.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-700">Aset Tidak Layak Lebih dari 30 Hari</p>
            <p className="text-xs text-red-600 mt-0.5">
              {tidakLayakLama.map(a => a.namaAset).join(', ')} — segera tindak lanjuti atau hapuskan.
            </p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: 'Aset Aktif', value: stats.aktif, icon: Package2, color: 'text-green-600 bg-green-50' },
          { label: 'Nilai Total Aset', value: formatRupiah(stats.nilaiTotal), icon: TrendingUp, color: 'text-blue-600 bg-blue-50', small: true },
          { label: 'Dalam Perbaikan', value: stats.perbaikan, icon: Wrench, color: 'text-yellow-600 bg-yellow-50' },
          { label: 'Tidak Layak', value: stats.tidakLayak, icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
          { label: 'Baru Bulan Ini', value: stats.baru, icon: Plus, color: 'text-purple-600 bg-purple-50' },
        ].map(card => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className={`w-9 h-9 rounded-lg ${card.color} flex items-center justify-center mb-3`}>
              <card.icon size={18} />
            </div>
            <p className={`font-bold text-gray-900 ${card.small ? 'text-base' : 'text-2xl'}`}>{card.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Aset per Kategori */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Aset per Kategori</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 text-xs font-medium text-gray-500">Kategori</th>
                  <th className="text-right py-2 text-xs font-medium text-gray-500">Jumlah</th>
                  <th className="text-right py-2 text-xs font-medium text-gray-500">Nilai Total</th>
                </tr>
              </thead>
              <tbody>
                {perKategori.map(k => (
                  <tr key={k.nama} className="border-b border-gray-50">
                    <td className="py-2 text-gray-800">{k.nama}</td>
                    <td className="py-2 text-right font-medium text-gray-900">{k.jumlah}</td>
                    <td className="py-2 text-right text-gray-600">{formatRupiah(k.nilaiTotal)}</td>
                  </tr>
                ))}
                <tr className="bg-gray-50">
                  <td className="py-2 font-semibold text-gray-700">Total</td>
                  <td className="py-2 text-right font-bold text-gray-900">{db.aset.length}</td>
                  <td className="py-2 text-right font-bold text-gray-900">{formatRupiah(stats.nilaiTotal)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 5 Aset Terbaru */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">5 Aset Terbaru</h2>
          <div className="space-y-3">
            {asetTerbaru.map(a => (
              <div key={a.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                  <Package2 size={14} className="text-gray-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{a.namaAset}</p>
                  <p className="text-xs text-gray-500">{getKategoriNama(a.kategoriId)} · {formatTanggal(a.createdAt)}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[a.status]}`}>
                  {statusLabel[a.status]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
