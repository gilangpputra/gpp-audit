import { useState, useMemo } from 'react'
import { X, Printer, FileText } from 'lucide-react'
import { db, formatRupiah, formatTanggal } from '@shared/index'
import type { MitraKonsinyasi } from '@shared/types'

type Preset = 'bulan_ini' | 'bulan_lalu' | '3_bulan' | 'semua' | 'custom'

interface DateRange { from: string; to: string }

function getPresetRange(preset: Preset): DateRange {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()

  if (preset === 'bulan_ini') {
    const from = new Date(y, m, 1).toISOString().slice(0, 10)
    const to   = new Date(y, m + 1, 0).toISOString().slice(0, 10)
    return { from, to }
  }
  if (preset === 'bulan_lalu') {
    const from = new Date(y, m - 1, 1).toISOString().slice(0, 10)
    const to   = new Date(y, m, 0).toISOString().slice(0, 10)
    return { from, to }
  }
  if (preset === '3_bulan') {
    const from = new Date(y, m - 2, 1).toISOString().slice(0, 10)
    const to   = new Date(y, m + 1, 0).toISOString().slice(0, 10)
    return { from, to }
  }
  // 'semua' | 'custom' fallback
  return { from: '2000-01-01', to: '2099-12-31' }
}

function komisiMitraFromRekons(rekonsId: string, mitraId: string): number {
  const r = db.rekonsKomisiHarian.find(x => x.id === rekonsId)
  if (!r) return 0
  const gross = r.items
    .filter(i => i.mitraId === mitraId)
    .reduce((s, i) => s + i.komisi, 0)
  const koreksi = r.koreksiItems.reduce((s, k) => {
    const p = db.produk.find(pr => pr.id === k.produkId)
    return p?.mitraId === mitraId ? s + k.komisiDikurangi : s
  }, 0)
  return Math.max(0, gross - koreksi)
}

interface Props {
  mitra: MitraKonsinyasi
  onClose: () => void
}

export default function SettlementStatementModal({ mitra, onClose }: Props) {
  const [preset, setPreset] = useState<Preset>('bulan_ini')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo]   = useState('')

  const range: DateRange = useMemo(() => {
    if (preset === 'custom') {
      const from = customFrom || '2000-01-01'
      const to   = customTo   || '2099-12-31'
      return { from, to }
    }
    return getPresetRange(preset)
  }, [preset, customFrom, customTo])

  // Rekons dalam periode (by rekons date)
  const rekonsInPeriod = useMemo(() =>
    db.rekonsKomisiHarian
      .filter(r =>
        (r.status === 'DISETUJUI' || r.status === 'DIBAYAR') &&
        r.tanggal >= range.from && r.tanggal <= range.to &&
        r.items.some(i => i.mitraId === mitra.id)
      )
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
  , [range, mitra.id])

  // Pembayaran dalam periode (by payment date = Opsi A)
  const bayarInPeriod = useMemo(() =>
    db.pembayaranKomisi
      .filter(p =>
        p.mitraId === mitra.id &&
        p.tanggal >= range.from && p.tanggal <= range.to
      )
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
  , [range, mitra.id])

  // All-time sisa hutang (computed, not period-bound)
  const { sisaAllTime, totalHutangAllTime, totalBayarAllTime } = useMemo(() => {
    const allRekons = db.rekonsKomisiHarian.filter(r =>
      (r.status === 'DISETUJUI' || r.status === 'DIBAYAR') &&
      r.items.some(i => i.mitraId === mitra.id)
    )
    const totalHutang = allRekons.reduce((s, r) => s + komisiMitraFromRekons(r.id, mitra.id), 0)
    const totalBayar  = db.pembayaranKomisi
      .filter(p => p.mitraId === mitra.id)
      .reduce((s, p) => s + p.nominal, 0)
    return {
      totalHutangAllTime: totalHutang,
      totalBayarAllTime: totalBayar,
      sisaAllTime: Math.max(0, totalHutang - totalBayar),
    }
  }, [mitra.id])

  const totalKomisiPeriod = rekonsInPeriod.reduce((s, r) => s + komisiMitraFromRekons(r.id, mitra.id), 0)
  const totalBayarPeriod  = bayarInPeriod.reduce((s, p) => s + p.nominal, 0)

  const PRESETS: { key: Preset; label: string }[] = [
    { key: 'bulan_ini',   label: 'Bulan Ini' },
    { key: 'bulan_lalu',  label: 'Bulan Lalu' },
    { key: '3_bulan',     label: '3 Bulan Terakhir' },
    { key: 'semua',       label: 'Semua Waktu' },
    { key: 'custom',      label: 'Kustom' },
  ]

  const tanggalCetak = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
  const outletMap    = Object.fromEntries(db.outlet.map(o => [o.id, o.nama]))

  function handlePrint() {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 print:bg-transparent print:inset-auto print:flex-none">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col print:shadow-none print:rounded-none print:max-h-none print:w-full">

        {/* Header — hidden on print */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-gray-500" />
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">Settlement Statement</h3>
              <p className="text-xs text-gray-500">{mitra.nama}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white text-xs font-medium rounded-lg hover:bg-primary-700">
              <Printer className="w-3.5 h-3.5" /> Cetak
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Period selector — hidden on print */}
        <div className="px-6 py-3 border-b border-gray-100 bg-gray-50 print:hidden">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-gray-600 mr-1">Periode:</span>
            {PRESETS.map(p => (
              <button key={p.key} onClick={() => setPreset(p.key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  preset === p.key
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}>
                {p.label}
              </button>
            ))}
          </div>
          {preset === 'custom' && (
            <div className="flex items-center gap-2 mt-2">
              <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)}
                className="border border-gray-200 rounded-lg px-2 py-1 text-xs" />
              <span className="text-xs text-gray-400">s/d</span>
              <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)}
                className="border border-gray-200 rounded-lg px-2 py-1 text-xs" />
            </div>
          )}
        </div>

        {/* Printable content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 print:overflow-visible">

          {/* Document header */}
          <div className="text-center border-b border-gray-200 pb-4">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Pesantren Madinatunnajah</p>
            <h2 className="text-lg font-bold text-gray-900 mt-1">Settlement Statement Konsinyasi</h2>
            <p className="text-sm text-gray-600 mt-1">{mitra.nama}</p>
            <p className="text-xs text-gray-400 mt-1">
              Periode: {preset === 'semua' ? 'Semua Waktu' : `${formatTanggal(range.from)} — ${formatTanggal(range.to)}`}
              &nbsp;·&nbsp; Dicetak: {tanggalCetak}
            </p>
            <span className="inline-block mt-2 px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
              Draft — Informasi Internal
            </span>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-purple-50 rounded-xl px-4 py-3 text-center">
              <p className="text-xs text-purple-600 font-medium">Komisi Timbul (Periode)</p>
              <p className="text-base font-bold text-purple-900 mt-0.5">{formatRupiah(totalKomisiPeriod)}</p>
            </div>
            <div className="bg-green-50 rounded-xl px-4 py-3 text-center">
              <p className="text-xs text-green-600 font-medium">Dibayar (Periode)</p>
              <p className="text-base font-bold text-green-900 mt-0.5">{formatRupiah(totalBayarPeriod)}</p>
            </div>
            <div className={`rounded-xl px-4 py-3 text-center ${sisaAllTime > 0 ? 'bg-red-50' : 'bg-gray-50'}`}>
              <p className={`text-xs font-medium ${sisaAllTime > 0 ? 'text-red-600' : 'text-gray-500'}`}>
                Sisa Hutang (All-Time)
              </p>
              <p className={`text-base font-bold mt-0.5 ${sisaAllTime > 0 ? 'text-red-700' : 'text-gray-400'}`}>
                {sisaAllTime > 0 ? formatRupiah(sisaAllTime) : 'Lunas'}
              </p>
            </div>
          </div>

          {/* Rekonsiliasi dalam periode */}
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
              Rekonsiliasi Komisi ({rekonsInPeriod.length} rekons)
            </h4>
            {rekonsInPeriod.length === 0 ? (
              <div className="text-center py-6 text-sm text-gray-400 bg-gray-50 rounded-xl">
                Tidak ada rekonsiliasi dalam periode ini
              </div>
            ) : (
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr className="text-left text-gray-500">
                      <th className="px-3 py-2 font-medium">Tanggal</th>
                      <th className="px-3 py-2 font-medium">Outlet</th>
                      <th className="px-3 py-2 font-medium text-right">Komisi Bruto</th>
                      <th className="px-3 py-2 font-medium text-right">Koreksi</th>
                      <th className="px-3 py-2 font-medium text-right">Komisi Net</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {rekonsInPeriod.map(r => {
                      const gross = r.items
                        .filter(i => i.mitraId === mitra.id)
                        .reduce((s, i) => s + i.komisi, 0)
                      const koreksi = r.koreksiItems.reduce((s, k) => {
                        const p = db.produk.find(pr => pr.id === k.produkId)
                        return p?.mitraId === mitra.id ? s + k.komisiDikurangi : s
                      }, 0)
                      const net = Math.max(0, gross - koreksi)
                      return (
                        <tr key={r.id} className="hover:bg-gray-50">
                          <td className="px-3 py-2 text-gray-700">{formatTanggal(r.tanggal)}</td>
                          <td className="px-3 py-2 text-gray-500">{outletMap[r.outletId] ?? r.outletId}</td>
                          <td className="px-3 py-2 text-right text-gray-700">{formatRupiah(gross)}</td>
                          <td className="px-3 py-2 text-right text-red-500">{koreksi > 0 ? `-${formatRupiah(koreksi)}` : '—'}</td>
                          <td className="px-3 py-2 text-right font-semibold text-gray-900">{formatRupiah(net)}</td>
                          <td className="px-3 py-2">
                            <span className={`px-1.5 py-0.5 rounded-full font-medium ${
                              r.status === 'DIBAYAR' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                            }`}>
                              {r.status === 'DIBAYAR' ? 'Dibayar' : 'Disetujui'}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t border-gray-200">
                    <tr>
                      <td colSpan={4} className="px-3 py-2 text-right text-xs font-semibold text-gray-700">Total Komisi Periode:</td>
                      <td className="px-3 py-2 text-right text-xs font-bold text-gray-900">{formatRupiah(totalKomisiPeriod)}</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>

          {/* Pembayaran dalam periode */}
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
              Pembayaran Diterima ({bayarInPeriod.length} transaksi)
            </h4>
            {bayarInPeriod.length === 0 ? (
              <div className="text-center py-6 text-sm text-gray-400 bg-gray-50 rounded-xl">
                Tidak ada pembayaran dalam periode ini
              </div>
            ) : (
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr className="text-left text-gray-500">
                      <th className="px-3 py-2 font-medium">Tanggal</th>
                      <th className="px-3 py-2 font-medium text-right">Nominal</th>
                      <th className="px-3 py-2 font-medium">Metode</th>
                      <th className="px-3 py-2 font-medium">Referensi</th>
                      <th className="px-3 py-2 font-medium">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {bayarInPeriod.map(p => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-3 py-2 text-gray-700">{formatTanggal(p.tanggal)}</td>
                        <td className="px-3 py-2 text-right font-semibold text-gray-900">{formatRupiah(p.nominal)}</td>
                        <td className="px-3 py-2">
                          <span className={`px-1.5 py-0.5 rounded-full font-medium ${
                            p.metode === 'TUNAI' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {p.metode}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-gray-500">{p.nomorReferensi ?? '—'}</td>
                        <td className="px-3 py-2 text-gray-500">{p.keterangan}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t border-gray-200">
                    <tr>
                      <td className="px-3 py-2 text-right text-xs font-semibold text-gray-700">Total Dibayar Periode:</td>
                      <td className="px-3 py-2 text-right text-xs font-bold text-gray-900">{formatRupiah(totalBayarPeriod)}</td>
                      <td colSpan={3} />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>

          {/* All-time summary footer */}
          <div className="border-t border-gray-200 pt-4">
            <div className="flex justify-between items-start text-xs">
              <div className="space-y-1 text-gray-500">
                <p>Total hutang komisi all-time: <strong className="text-gray-900">{formatRupiah(totalHutangAllTime)}</strong></p>
                <p>Total sudah dibayar all-time: <strong className="text-gray-900">{formatRupiah(totalBayarAllTime)}</strong></p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 mb-1">Sisa Hutang (All-Time)</p>
                <p className={`text-xl font-bold ${sisaAllTime > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {sisaAllTime > 0 ? formatRupiah(sisaAllTime) : 'LUNAS'}
                </p>
              </div>
            </div>
            <p className="text-[10px] text-gray-400 mt-3 text-center">
              Dokumen ini dicetak otomatis oleh sistem. Pembayaran resmi dikelola oleh Bagian Keuangan.
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}
