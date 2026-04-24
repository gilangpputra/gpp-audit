import { useState } from 'react'
import { Printer, Info } from 'lucide-react'
import { db, formatRupiah, printLaporan } from '@shared/index'

function Row({ label, value, indent = false, isNegative = false }: { label: string; value: number; indent?: boolean; isNegative?: boolean }) {
  const display = isNegative ? -Math.abs(value) : value
  return (
    <div className={`flex justify-between py-1.5 text-sm ${indent ? 'pl-4' : ''}`}>
      <span className={`${indent ? 'text-gray-600' : 'text-gray-700'}`}>{label}</span>
      <span className={`tabular-nums font-medium ${display < 0 ? 'text-red-600' : 'text-gray-900'}`}>
        {display < 0 ? `(${formatRupiah(Math.abs(display))})` : formatRupiah(display)}
      </span>
    </div>
  )
}

function Section({ title, net, children }: { title: string; net: number; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5">
      <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">{title}</h3>
      <div className="space-y-0.5">{children}</div>
      <div className="flex justify-between py-2 border-t border-gray-200 mt-2 font-semibold text-sm">
        <span className="text-gray-700">Net Arus Kas</span>
        <span className={`tabular-nums ${net < 0 ? 'text-red-600' : 'text-green-700'}`}>
          {net < 0 ? `(${formatRupiah(Math.abs(net))})` : formatRupiah(net)}
        </span>
      </div>
    </div>
  )
}

export function ArusKasPage() {
  const [periodeId, setPeriodeId] = useState(db.periodeAkuntansi.find(p => p.status === 'Buka')?.id ?? db.periodeAkuntansi[0]?.id ?? '')

  const periode = db.periodeAkuntansi.find(p => p.id === periodeId)

  // Compute from actual data where possible, use demo values for others
  const start = periode?.tanggalMulai ?? ''
  const end   = periode?.tanggalSelesai ?? ''

  const penerimaanSPP = db.pembayaran
    .filter(p => p.created_at >= start && p.created_at <= end)
    .reduce((s, p) => {
      const tag = db.tagihan.find(t => t.id === p.tagihan_id)
      return tag?.tipe === 'SPP' ? s + p.nominal : s
    }, 0)

  const penerimaanUP = db.pembayaran
    .filter(p => p.created_at >= start && p.created_at <= end)
    .reduce((s, p) => {
      const tag = db.tagihan.find(t => t.id === p.tagihan_id)
      return tag?.tipe === 'UANG_PANGKAL' ? s + p.nominal : s
    }, 0)

  const pembayaranGaji  = db.pengeluaran
    .filter(p => p.tanggal >= start && p.tanggal <= end && p.kategoriId === 'katpeng-001')
    .reduce((s, p) => s + p.nominal, 0)

  const pembayaranOps   = db.pengeluaran
    .filter(p => p.tanggal >= start && p.tanggal <= end && p.kategoriId !== 'katpeng-001')
    .reduce((s, p) => s + p.nominal, 0)

  const netOperasi = penerimaanSPP + penerimaanUP - pembayaranGaji - pembayaranOps

  // Investasi — demo values
  const beliAset   = 0
  const netInvestasi = -beliAset

  // Pendanaan — wakaf & donasi
  const penerimaanDonasi = db.donasiWakaf
    .filter(d => d.tanggal >= start && d.tanggal <= end)
    .reduce((s, d) => s + d.nominal, 0)
  const penerimaanWakaf  = 0 // placeholder
  const netPendanaan = penerimaanDonasi + penerimaanWakaf

  const kenaikanKas  = netOperasi + netInvestasi + netPendanaan
  const saldoKasAwal = 210_000_000 // demo: total kas awal periode (dari neraca awal)
  const saldoKasAkhir = saldoKasAwal + kenaikanKas

  function handlePrint() {
    const r = (lbl: string, val: number, neg = false) => {
      const d = neg ? -Math.abs(val) : val
      return `<tr><td class="ind">${lbl}</td><td class="right">${d < 0 ? `(${formatRupiah(Math.abs(d))})` : formatRupiah(d)}</td></tr>`
    }
    const net = (val: number) => `<tr class="tot"><td>Net Arus Kas</td><td class="right">${val < 0 ? `(${formatRupiah(Math.abs(val))})` : formatRupiah(val)}</td></tr>`
    const body = `<table><thead><tr><th>Keterangan</th><th class="right">Nominal</th></tr></thead><tbody>
<tr class="sh"><td colspan="2">1. Aktivitas Operasi</td></tr>
${r('Penerimaan SPP', penerimaanSPP)}
${r('Penerimaan Uang Pangkal', penerimaanUP)}
${r('Pembayaran Gaji &amp; Tunjangan', pembayaranGaji, true)}
${r('Pembayaran Operasional', pembayaranOps, true)}
${net(netOperasi)}
<tr class="sh"><td colspan="2">2. Aktivitas Investasi</td></tr>
${r('Pembelian Aset Tetap', beliAset, true)}
${net(netInvestasi)}
<tr class="sh"><td colspan="2">3. Aktivitas Pendanaan</td></tr>
${r('Penerimaan Donasi', penerimaanDonasi)}
${r('Penerimaan Wakaf', penerimaanWakaf)}
${net(netPendanaan)}
</tbody></table>
<table><tbody>
<tr><td>Kenaikan/(Penurunan) Kas Bersih</td><td class="right">${kenaikanKas < 0 ? `(${formatRupiah(Math.abs(kenaikanKas))})` : formatRupiah(kenaikanKas)}</td></tr>
<tr><td>Saldo Kas Awal Periode</td><td class="right">${formatRupiah(saldoKasAwal)}</td></tr>
<tr class="tot bd"><td>Saldo Kas Akhir Periode</td><td class="right">${formatRupiah(saldoKasAkhir)}</td></tr>
</tbody></table>`
    printLaporan(`Laporan Arus Kas — ${periode?.nama ?? ''}`, body)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Laporan Arus Kas</h2>
          <p className="text-xs text-gray-500 mt-0.5">Aliran kas masuk dan keluar per periode</p>
        </div>
        <div className="flex gap-2">
          <select value={periodeId} onChange={e => setPeriodeId(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
            {[...db.periodeAkuntansi].reverse().map(p => (
              <option key={p.id} value={p.id}>{p.nama}</option>
            ))}
          </select>
          <button onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50">
            <Printer className="w-4 h-4" /> Cetak / PDF
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 text-xs text-blue-700">
        <Info className="w-3.5 h-3.5 shrink-0" />
        <span><strong>Demo</strong> — Saldo kas awal periode menggunakan nilai contoh. Kalkulasi penuh berbasis jurnal akan tersedia setelah integrasi backend.</span>
      </div>

      <div className="space-y-3">
        <Section title="1. Aktivitas Operasi" net={netOperasi}>
          <Row label="Penerimaan SPP" value={penerimaanSPP} indent />
          <Row label="Penerimaan Uang Pangkal" value={penerimaanUP} indent />
          <Row label="Pembayaran Gaji & Tunjangan" value={pembayaranGaji} indent isNegative />
          <Row label="Pembayaran Operasional" value={pembayaranOps} indent isNegative />
        </Section>

        <Section title="2. Aktivitas Investasi" net={netInvestasi}>
          <Row label="Pembelian Aset Tetap" value={beliAset} indent isNegative />
          {beliAset === 0 && <p className="text-xs text-gray-400 pl-4">Tidak ada pembelian aset tetap periode ini.</p>}
        </Section>

        <Section title="3. Aktivitas Pendanaan" net={netPendanaan}>
          <Row label="Penerimaan Donasi" value={penerimaanDonasi} indent />
          <Row label="Penerimaan Wakaf" value={penerimaanWakaf} indent />
        </Section>

        {/* Footer summary */}
        <div className="bg-primary-50 border border-primary-100 rounded-2xl p-5 space-y-2">
          <div className="flex justify-between text-sm font-semibold text-gray-800">
            <span>Kenaikan/(Penurunan) Kas Bersih</span>
            <span className={`tabular-nums ${kenaikanKas < 0 ? 'text-red-600' : 'text-green-700'}`}>
              {kenaikanKas < 0 ? `(${formatRupiah(Math.abs(kenaikanKas))})` : formatRupiah(kenaikanKas)}
            </span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Saldo Kas Awal Periode</span>
            <span className="tabular-nums font-medium">{formatRupiah(saldoKasAwal)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-primary-700 border-t border-primary-200 pt-2 mt-1">
            <span>Saldo Kas Akhir Periode</span>
            <span className="tabular-nums">{formatRupiah(saldoKasAkhir)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
