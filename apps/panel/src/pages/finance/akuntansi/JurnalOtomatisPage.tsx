import { useState } from 'react'
import { Search } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

type RefType =
  | 'pembayaran_tagihan' | 'topup_wallet' | 'pengeluaran' | 'donasi_wakaf'
  | 'penjualan_pos' | 'produksi_batch' | 'waste_produksi'
  | 'void_pos' | 'biaya_formulir_ppsb' | 'refund_pembatalan'

const TIPE_CONFIG: Record<RefType, { label: string; color: string }> = {
  pembayaran_tagihan:  { label: 'Pembayaran Tagihan',  color: 'bg-green-100 text-green-700' },
  pengeluaran:         { label: 'Pengeluaran',          color: 'bg-red-100 text-red-700' },
  topup_wallet:        { label: 'Top-Up Wallet',        color: 'bg-teal-100 text-teal-700' },
  donasi_wakaf:        { label: 'Donasi & Wakaf',       color: 'bg-amber-100 text-amber-700' },
  penjualan_pos:       { label: 'Penjualan POS',        color: 'bg-blue-100 text-blue-700' },
  produksi_batch:      { label: 'HPP Produksi',         color: 'bg-orange-100 text-orange-700' },
  waste_produksi:      { label: 'Waste Produksi',       color: 'bg-rose-100 text-rose-700' },
  void_pos:            { label: 'Void POS',             color: 'bg-slate-100 text-slate-700' },
  biaya_formulir_ppsb: { label: 'Formulir PPSB',        color: 'bg-purple-100 text-purple-700' },
  refund_pembatalan:   { label: 'Refund Pembatalan',    color: 'bg-pink-100 text-pink-700' },
}

// Resolve kode COA (4 digit angka) ke nama akun; string lain dikembalikan apa adanya
function resolveAkun(raw: string): string {
  if (/^\d{4}$/.test(raw.trim())) {
    return db.chartOfAccounts.find(c => c.kode === raw)?.nama ?? raw
  }
  return raw
}

export function JurnalOtomatisPage() {
  const [filterTipe, setFilterTipe]       = useState<RefType | 'semua'>('semua')
  const [filterPeriode, setFilterPeriode] = useState('semua')
  const [search, setSearch]               = useState('')

  const filtered = db.jurnalAkuntansi
    .filter(j => filterTipe    === 'semua' || j.refType === filterTipe)
    .filter(j => filterPeriode === 'semua' || j.tanggal.startsWith(filterPeriode))
    .filter(j => !search || j.keterangan.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))

  const totalNominal = filtered.reduce((s, j) => s + j.nominal, 0)

  // Summary per tipe (dari seluruh data, bukan hasil filter)
  const stats = (Object.keys(TIPE_CONFIG) as RefType[]).map(tipe => ({
    tipe,
    count:   db.jurnalAkuntansi.filter(j => j.refType === tipe).length,
    nominal: db.jurnalAkuntansi.filter(j => j.refType === tipe).reduce((s, j) => s + j.nominal, 0),
  }))

  // C3: hanya hitung pembayaran dari portal ortu yang belum terjurnal
  const sudahTerjurnalSet = new Set(
    db.jurnalAkuntansi
      .filter(j => j.refType === 'pembayaran_tagihan')
      .map(j => j.refId)
  )
  const pembayaranTanpaJurnal = db.pembayaran.filter(p =>
    p.referensi?.includes('portal_ortu_') && !sudahTerjurnalSet.has(p.tagihan_id)
  ).length

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Jurnal Otomatis</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Jurnal double-entry yang dibuat sistem saat transaksi terjadi — {db.jurnalAkuntansi.length} entri
        </p>
      </div>

      {pembayaranTanpaJurnal > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800 flex items-center gap-2">
          <span>⚠️</span>
          <span>
            Ada <strong>{pembayaranTanpaJurnal}</strong> pembayaran dari Portal Orang Tua yang belum terjurnal otomatis.
            Setelah patch selesai, angka ini harus 0.
          </span>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {stats.map(s => {
          const cfg = TIPE_CONFIG[s.tipe]
          return (
            <button key={s.tipe}
              onClick={() => setFilterTipe(filterTipe === s.tipe ? 'semua' : s.tipe)}
              className={`text-left p-3 rounded-xl border transition-all ${
                filterTipe === s.tipe ? 'border-primary-300 bg-primary-50' : 'border-gray-100 bg-white hover:border-gray-200'
              }`}>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.color}`}>{cfg.label}</span>
              <p className="text-lg font-bold text-gray-900 mt-1.5">{s.count} entri</p>
              <p className="text-xs text-gray-500">{formatRupiah(s.nominal)}</p>
            </button>
          )
        })}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 w-52"
            placeholder="Cari keterangan…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select value={filterTipe} onChange={e => setFilterTipe(e.target.value as typeof filterTipe)}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
          <option value="semua">Semua Tipe</option>
          {(Object.keys(TIPE_CONFIG) as RefType[]).map(t => (
            <option key={t} value={t}>{TIPE_CONFIG[t].label}</option>
          ))}
        </select>
        <select value={filterPeriode} onChange={e => setFilterPeriode(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
          <option value="semua">Semua Periode</option>
          {[...db.periodeAkuntansi].reverse().map(p => (
            <option key={p.id} value={p.tanggalMulai.slice(0, 7)}>{p.nama}</option>
          ))}
        </select>
        <span className="ml-auto text-xs text-gray-400">
          {filtered.length} entri · {formatRupiah(totalNominal)}
        </span>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-2.5 text-left w-28">Tanggal</th>
              <th className="px-4 py-2.5 text-left">Keterangan</th>
              <th className="px-4 py-2.5 text-left w-36">Debit</th>
              <th className="px-4 py-2.5 text-left w-36">Kredit</th>
              <th className="px-4 py-2.5 text-right w-36">Nominal</th>
              <th className="px-4 py-2.5 text-center w-36">Sumber</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">
                  Tidak ada jurnal yang sesuai filter.
                </td>
              </tr>
            ) : filtered.map(j => {
              const cfg = TIPE_CONFIG[j.refType as RefType]
              return (
                <tr key={j.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 text-gray-500 tabular-nums">{j.tanggal}</td>
                  <td className="px-4 py-2.5 text-gray-800 max-w-xs">
                    <p className="truncate">{j.keterangan}</p>
                    <p className="text-xs text-gray-400 font-mono mt-0.5">{j.refId}</p>
                  </td>
                  <td className="px-4 py-2.5 text-gray-700">
                    <span className="text-xs">{resolveAkun(j.debit)}</span>
                  </td>
                  <td className="px-4 py-2.5 text-gray-700">
                    <span className="text-xs">{resolveAkun(j.kredit)}</span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-medium tabular-nums text-gray-900">
                    {formatRupiah(j.nominal)}
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    {cfg
                      ? <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>{cfg.label}</span>
                      : <span className="text-xs text-gray-400">{j.refType}</span>
                    }
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
