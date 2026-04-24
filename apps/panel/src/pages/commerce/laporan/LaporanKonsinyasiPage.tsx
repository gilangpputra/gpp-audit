import { useState } from 'react'
import { db, formatRupiah } from '@shared/index'
import { Users, TrendingUp, Receipt } from 'lucide-react'

type Tab = 'mitra' | 'trend'

// Hitung total terjual & komisi per mitra dari transaksiPOS
function buildMitraStats() {
  return db.mitraKonsinyasi.map(mitra => {
    let totalTerjual = 0
    let totalKomisiRp = 0

    db.transaksiPOS.forEach(trx => {
      if ((trx as { status?: string }).status === 'DIBATALKAN') return
      trx.items
        .filter(item => item.isConsignment && item.mitraId === mitra.id)
        .forEach(item => {
          const subtotal = item.harga * item.qty
          totalTerjual += subtotal
          totalKomisiRp += Math.round(subtotal * ((item.komisiPersen ?? mitra.persentaseBagiHasil) / 100))
        })
    })

    const produkList = mitra.produkIds
      .map(pid => db.produk.find(p => p.id === pid)?.nama)
      .filter(Boolean) as string[]

    return { mitra, totalTerjual, totalKomisiRp, produkList }
  })
}

// Komisi per mitra per bulan 3 bulan terakhir
function buildTrendData() {
  const now = new Date()
  const months = Array.from({ length: 3 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (2 - i), 1)
    return d.toISOString().slice(0, 7) // YYYY-MM
  })

  return db.mitraKonsinyasi.filter(m => m.isActive).map(mitra => {
    const monthly = months.map(month => {
      let komisi = 0
      db.transaksiPOS.forEach(trx => {
        if (!trx.created_at.startsWith(month)) return
        if ((trx as { status?: string }).status === 'DIBATALKAN') return
        trx.items
          .filter(item => item.isConsignment && item.mitraId === mitra.id)
          .forEach(item => {
            komisi += Math.round(item.harga * item.qty * ((item.komisiPersen ?? mitra.persentaseBagiHasil) / 100))
          })
      })
      return komisi
    })
    return { mitra, months, monthly }
  })
}

export function LaporanKonsinyasiPage() {
  const [activeTab, setActiveTab] = useState<Tab>('mitra')

  const mitraStats = buildMitraStats()
  const trendData  = buildTrendData()

  const totalKomisi   = mitraStats.reduce((s, m) => s + m.totalKomisiRp, 0)
  const totalTerjual  = mitraStats.reduce((s, m) => s + m.totalTerjual, 0)
  const hutangTotal   = db.mitraKonsinyasi.reduce((s, m) => s + m.totalHutangKomisi, 0)
  const activeMitra   = db.mitraKonsinyasi.filter(m => m.isActive).length

  // max for trend chart
  const allMonthlyVals = trendData.flatMap(t => t.monthly)
  const maxTrend = Math.max(...allMonthlyVals, 1)

  const MONTH_LABELS = (() => {
    const now = new Date()
    return Array.from({ length: 3 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (2 - i), 1)
      return d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })
    })
  })()

  const MITRA_COLORS = ['bg-blue-400', 'bg-green-400', 'bg-purple-400', 'bg-orange-400']

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-gray-900">Laporan Konsinyasi</h2>
        <p className="text-xs text-gray-500 mt-0.5">Bagi hasil mitra konsinyasi per periode</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-blue-50 rounded-xl px-4 py-3 flex items-center gap-3">
          <Users className="w-5 h-5 text-blue-500 shrink-0" />
          <div>
            <p className="text-xs text-blue-600 font-medium">Mitra Aktif</p>
            <p className="text-2xl font-bold text-blue-900">{activeMitra}</p>
          </div>
        </div>
        <div className="bg-green-50 rounded-xl px-4 py-3">
          <p className="text-xs text-green-600 font-medium">Total Terjual</p>
          <p className="text-lg font-bold text-green-900">{formatRupiah(totalTerjual)}</p>
        </div>
        <div className="bg-purple-50 rounded-xl px-4 py-3 flex items-center gap-3">
          <TrendingUp className="w-5 h-5 text-purple-500 shrink-0" />
          <div>
            <p className="text-xs text-purple-600 font-medium">Total Komisi</p>
            <p className="text-lg font-bold text-purple-900">{formatRupiah(totalKomisi)}</p>
          </div>
        </div>
        <div className="bg-orange-50 rounded-xl px-4 py-3 flex items-center gap-3">
          <Receipt className="w-5 h-5 text-orange-500 shrink-0" />
          <div>
            <p className="text-xs text-orange-600 font-medium">Hutang Komisi</p>
            <p className="text-lg font-bold text-orange-900">{formatRupiah(hutangTotal)}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {(['mitra', 'trend'] as Tab[]).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {t === 'mitra' ? 'Per Mitra' : 'Trend Bagi Hasil'}
          </button>
        ))}
      </div>

      {activeTab === 'mitra' && (
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500">
                <th className="px-4 py-2.5 text-left font-medium">Mitra</th>
                <th className="px-4 py-2.5 text-left font-medium">Produk Titipan</th>
                <th className="px-4 py-2.5 text-right font-medium">Total Terjual</th>
                <th className="px-4 py-2.5 text-right font-medium">Komisi</th>
                <th className="px-4 py-2.5 text-right font-medium">Hutang Komisi</th>
                <th className="px-4 py-2.5 text-center font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {mitraStats.map(({ mitra, totalTerjual: sold, totalKomisiRp: komisi, produkList }) => (
                <tr key={mitra.id} className={`hover:bg-gray-50/50 ${!mitra.isActive ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{mitra.nama}</p>
                    <p className="text-xs text-gray-400">{mitra.persentaseBagiHasil}% bagi hasil</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {produkList.length > 0 ? produkList.join(', ') : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatRupiah(sold)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-purple-700">{formatRupiah(komisi)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`text-sm font-bold ${mitra.totalHutangKomisi > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
                      {formatRupiah(mitra.totalHutangKomisi)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-xs text-gray-400">—</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'trend' && (
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h3 className="font-semibold text-gray-800 text-sm mb-4">Komisi Per Mitra — 3 Bulan Terakhir</h3>
          {trendData.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Belum ada data</p>
          ) : (
            <div className="space-y-5">
              {trendData.map(({ mitra, monthly }, mi) => (
                <div key={mitra.id}>
                  <p className="text-xs font-semibold text-gray-700 mb-2">{mitra.nama}</p>
                  <div className="flex items-end gap-3 h-20">
                    {monthly.map((val, i) => {
                      const h = Math.round((val / maxTrend) * 64)
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-[10px] text-gray-500">{val > 0 ? formatRupiah(val) : ''}</span>
                          <div className="w-full flex flex-col justify-end" style={{ height: '64px' }}>
                            <div className={`w-full rounded-t-md ${MITRA_COLORS[mi % MITRA_COLORS.length]}`}
                              style={{ height: val > 0 ? `${Math.max(h, 4)}px` : '2px' }} />
                          </div>
                          <span className="text-[10px] text-gray-400">{MONTH_LABELS[i]}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
