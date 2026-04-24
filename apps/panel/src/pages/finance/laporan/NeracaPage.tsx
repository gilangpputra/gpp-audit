import { useState } from 'react'
import { Printer, AlertTriangle, Info } from 'lucide-react'
import { db, formatRupiah, printLaporan } from '@shared/index'

// Hardcoded dummy balances per COA code (realistic demo data)
// In production, these come from aggregated journal entries
const SALDO_AKUN: Record<string, number> = {
  '1001': 45_000_000,   // Kas Tunai
  '1002': 120_000_000,  // Kas Bank BCA
  '1003': 85_000_000,   // Kas Bank BSI
  '1101': 18_750_000,   // Piutang SPP
  '1102': 10_500_000,   // Piutang Uang Pangkal
  '1201': 3_200_000,    // Persediaan ATK
  '1202': 5_400_000,    // Persediaan Konsumsi
  '1501': 500_000_000,  // Tanah
  '1502': 350_000_000,  // Bangunan
  '1503': 45_000_000,   // Peralatan
  '1504': -25_000_000,  // Akumulasi Penyusutan (kontra aset)
  '2001': 8_500_000,    // Hutang Usaha
  '2002': 15_000_000,   // Hutang Gaji
  '2101': 12_000_000,   // Dana Titipan Orang Tua
  '3001': 900_000_000,  // Modal Yayasan
  '3002': 142_350_000,  // Surplus Tahun Lalu
  '3003': 80_000_000,   // Surplus Berjalan
}

function getSaldo(kode: string) { return SALDO_AKUN[kode] ?? 0 }

function NRow({ kode, nama, indent = false }: { kode: string; nama: string; indent?: boolean }) {
  const saldo = getSaldo(kode)
  return (
    <div className={`flex justify-between py-1.5 text-sm ${indent ? 'pl-4' : ''}`}>
      <span className="text-gray-700">
        <span className="font-mono text-xs text-gray-400 mr-2">{kode}</span>
        {nama}
      </span>
      <span className={`font-medium tabular-nums ${saldo < 0 ? 'text-red-600' : 'text-gray-900'}`}>
        {saldo < 0 ? `(${formatRupiah(Math.abs(saldo))})` : formatRupiah(saldo)}
      </span>
    </div>
  )
}

function SubTotal({ label, value, highlight = false }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`flex justify-between py-2 text-sm border-t border-gray-200 mt-1 ${highlight ? 'font-bold text-gray-900' : 'font-semibold text-gray-700'} ${highlight ? 'text-base' : ''}`}>
      <span>{label}</span>
      <span className={`tabular-nums ${highlight ? 'text-primary-700' : ''}`}>{formatRupiah(value)}</span>
    </div>
  )
}

export function NeracaPage() {
  const [periodeId, setPeriodeId] = useState(db.periodeAkuntansi.find(p => p.status === 'Buka')?.id ?? db.periodeAkuntansi[0]?.id ?? '')

  const periode = db.periodeAkuntansi.find(p => p.id === periodeId)

  // Aset
  const asetLancar = ['1001','1002','1003','1101','1102','1201','1202'].reduce((s, k) => s + getSaldo(k), 0)
  const asetTetap  = ['1501','1502','1503','1504'].reduce((s, k) => s + getSaldo(k), 0)
  const totalAset  = asetLancar + asetTetap

  // Kewajiban + Ekuitas
  const totalKewajiban = ['2001','2002','2101'].reduce((s, k) => s + getSaldo(k), 0)
  const totalEkuitas   = ['3001','3002','3003'].reduce((s, k) => s + getSaldo(k), 0)
  const totalKewEkuitas = totalKewajiban + totalEkuitas

  const isBalanced = Math.abs(totalAset - totalKewEkuitas) < 1

  function handlePrint() {
    const rows = (kodes: string[]) => kodes.map(k => {
      const coa = db.chartOfAccounts.find(c => c.kode === k)
      const s   = getSaldo(k)
      return `<tr><td class="ind"><span style="font-family:monospace;color:#888;font-size:9pt">${k}</span>&nbsp; ${coa?.nama ?? k}</td><td class="right">${s < 0 ? `(${formatRupiah(Math.abs(s))})` : formatRupiah(s)}</td></tr>`
    }).join('')
    const body = `<table><thead><tr><th>Kode / Nama Akun</th><th class="right">Saldo</th></tr></thead><tbody>
<tr class="sh"><td colspan="2">ASET</td></tr>
<tr><td colspan="2" style="padding:4px 8px;font-size:9pt;color:#6b7280;font-weight:600">Aset Lancar</td></tr>
${rows(['1001','1002','1003','1101','1102','1201','1202'])}
<tr class="tot"><td>Total Aset Lancar</td><td class="right">${formatRupiah(asetLancar)}</td></tr>
<tr><td colspan="2" style="padding:4px 8px;font-size:9pt;color:#6b7280;font-weight:600">Aset Tetap</td></tr>
${rows(['1501','1502','1503','1504'])}
<tr class="tot"><td>Total Aset Tetap</td><td class="right">${formatRupiah(asetTetap)}</td></tr>
<tr class="tot bd"><td>TOTAL ASET</td><td class="right">${formatRupiah(totalAset)}</td></tr>
<tr class="sh"><td colspan="2">KEWAJIBAN &amp; EKUITAS</td></tr>
<tr><td colspan="2" style="padding:4px 8px;font-size:9pt;color:#6b7280;font-weight:600">Kewajiban Lancar</td></tr>
${rows(['2001','2002','2101'])}
<tr class="tot"><td>Total Kewajiban</td><td class="right">${formatRupiah(totalKewajiban)}</td></tr>
<tr><td colspan="2" style="padding:4px 8px;font-size:9pt;color:#6b7280;font-weight:600">Ekuitas</td></tr>
${rows(['3001','3002','3003'])}
<tr class="tot"><td>Total Ekuitas</td><td class="right">${formatRupiah(totalEkuitas)}</td></tr>
<tr class="tot bd"><td>TOTAL KEWAJIBAN + EKUITAS</td><td class="right">${formatRupiah(totalKewEkuitas)}</td></tr>
</tbody></table>
<p style="font-size:10pt;margin-top:8px;${isBalanced ? 'color:#166534' : 'color:#dc2626'}">${isBalanced ? '✓ Neraca Balance' : `⚠ Neraca TIDAK Balance — Selisih: ${formatRupiah(Math.abs(totalAset - totalKewEkuitas))}`}</p>`
    printLaporan(`Neraca — ${periode?.nama ?? ''}`, body)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Neraca</h2>
          <p className="text-xs text-gray-500 mt-0.5">Laporan posisi keuangan — aset, kewajiban, dan ekuitas</p>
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
        <span><strong>Demo</strong> — Saldo akun ditampilkan dari data contoh. Neraca berbasis jurnal akan tersedia setelah integrasi backend.</span>
      </div>

      {!isBalanced && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-sm text-red-700">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Neraca tidak balance — periksa jurnal penyesuaian.
          Selisih: {formatRupiah(Math.abs(totalAset - totalKewEkuitas))}
        </div>
      )}

      {isBalanced && (
        <div className="bg-green-50 rounded-xl px-4 py-2 text-sm text-green-700 flex items-center gap-2">
          ✓ Neraca balance untuk periode {periode?.nama}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* ASET */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-1">
          <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">Aset</h3>

          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-2 mb-1">Aset Lancar</p>
          <NRow kode="1001" nama="Kas Tunai" indent />
          <NRow kode="1002" nama="Kas Bank BCA" indent />
          <NRow kode="1003" nama="Kas Bank BSI" indent />
          <NRow kode="1101" nama="Piutang SPP" indent />
          <NRow kode="1102" nama="Piutang Uang Pangkal" indent />
          <NRow kode="1201" nama="Persediaan ATK" indent />
          <NRow kode="1202" nama="Persediaan Konsumsi" indent />
          <SubTotal label="Total Aset Lancar" value={asetLancar} />

          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-3 mb-1">Aset Tetap</p>
          <NRow kode="1501" nama="Tanah" indent />
          <NRow kode="1502" nama="Bangunan" indent />
          <NRow kode="1503" nama="Peralatan" indent />
          <NRow kode="1504" nama="Akumulasi Penyusutan" indent />
          <SubTotal label="Total Aset Tetap" value={asetTetap} />

          <SubTotal label="TOTAL ASET" value={totalAset} highlight />
        </div>

        {/* KEWAJIBAN + EKUITAS */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-1">
          <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">Kewajiban & Ekuitas</h3>

          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-2 mb-1">Kewajiban Lancar</p>
          <NRow kode="2001" nama="Hutang Usaha" indent />
          <NRow kode="2002" nama="Hutang Gaji" indent />
          <NRow kode="2101" nama="Dana Titipan Orang Tua" indent />
          <SubTotal label="Total Kewajiban" value={totalKewajiban} />

          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-3 mb-1">Ekuitas</p>
          <NRow kode="3001" nama="Modal Yayasan" indent />
          <NRow kode="3002" nama="Surplus/Defisit Tahun Lalu" indent />
          <NRow kode="3003" nama="Surplus/Defisit Berjalan" indent />
          <SubTotal label="Total Ekuitas" value={totalEkuitas} />

          <SubTotal label="TOTAL KEWAJIBAN + EKUITAS" value={totalKewEkuitas} highlight />
        </div>
      </div>
    </div>
  )
}
