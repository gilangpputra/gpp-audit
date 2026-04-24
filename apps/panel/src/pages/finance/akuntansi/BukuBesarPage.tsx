import { useState } from 'react'
import { Download } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

export function BukuBesarPage() {
  const [akunId, setAkunId]       = useState(db.chartOfAccounts.find(a => a.level === 'Detail')?.id ?? '')
  const [periodeId, setPeriodeId] = useState(db.periodeAkuntansi.find(p => p.status === 'Buka')?.id ?? '')

  const akun    = db.chartOfAccounts.find(a => a.id === akunId)
  const periode = db.periodeAkuntansi.find(p => p.id === periodeId)

  // Build mutasi dari jurnalAkuntansi + jurnalManual yang referensikan kode akun ini
  type Row = { tanggal: string; keterangan: string; ref: string; debit: number; kredit: number; saldo: number }

  const rows: Row[] = []
  let saldo = 0

  if (akun && periode) {
    const kode = akun.kode

    // From automatic journals
    const autoRows = db.jurnalAkuntansi
      .filter(j => j.tanggal >= periode.tanggalMulai && j.tanggal <= periode.tanggalSelesai)
      .filter(j => j.debit === kode || j.kredit === kode)
      .map(j => ({
        tanggal: j.tanggal,
        keterangan: j.keterangan,
        ref: j.refId ?? j.id,
        debit:  j.debit  === kode ? j.nominal : 0,
        kredit: j.kredit === kode ? j.nominal : 0,
      }))

    // From manual journals (Posted only)
    const manualRows = db.jurnalManual
      .filter(j => j.status === 'Posted' && j.tanggal >= periode.tanggalMulai && j.tanggal <= periode.tanggalSelesai)
      .flatMap(j => j.baris
        .filter(b => b.kodeAkun === kode)
        .map(b => ({
          tanggal: j.tanggal,
          keterangan: j.deskripsi,
          ref: j.nomorJurnal,
          debit:  b.posisi === 'Debit'  ? b.nominal : 0,
          kredit: b.posisi === 'Kredit' ? b.nominal : 0,
        }))
      )

    const combined = [...autoRows, ...manualRows].sort((a, b) => a.tanggal.localeCompare(b.tanggal))

    combined.forEach(r => {
      // Saldo normal Debit: +debit -kredit; Kredit: -debit +kredit
      if (akun.saldoNormal === 'Debit') {
        saldo += r.debit - r.kredit
      } else {
        saldo += r.kredit - r.debit
      }
      rows.push({ ...r, saldo })
    })
  }

  const totalDebit  = rows.reduce((s, r) => s + r.debit, 0)
  const totalKredit = rows.reduce((s, r) => s + r.kredit, 0)
  const saldoAkhir  = rows.length ? rows[rows.length - 1].saldo : 0

  function handleExport() {
    const header = 'Tanggal,Keterangan,Ref,Debit,Kredit,Saldo\n'
    const body   = rows.map(r =>
      `${r.tanggal},"${r.keterangan}",${r.ref},${r.debit},${r.kredit},${r.saldo}`
    ).join('\n')
    const blob = new Blob([header + body], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `buku-besar-${akun?.kode ?? 'akun'}-${periode?.nama ?? ''}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Buku Besar</h2>
          <p className="text-xs text-gray-500 mt-0.5">Mutasi per akun dengan filter periode</p>
        </div>
        <button onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-gray-500 mb-1">Akun</label>
          <select value={akunId} onChange={e => setAkunId(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
            {db.chartOfAccounts.filter(a => a.level === 'Detail').map(a => (
              <option key={a.id} value={a.id}>{a.kode} — {a.nama}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Periode</label>
          <select value={periodeId} onChange={e => setPeriodeId(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
            {[...db.periodeAkuntansi].reverse().map(p => (
              <option key={p.id} value={p.id}>{p.nama}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Account header */}
      {akun && (
        <div className="bg-gray-50 rounded-xl px-4 py-3 flex items-center gap-6 text-sm">
          <div>
            <p className="text-xs text-gray-500">Kode Akun</p>
            <p className="font-mono font-bold text-gray-900">{akun.kode}</p>
          </div>
          <div className="flex-1">
            <p className="text-xs text-gray-500">Nama Akun</p>
            <p className="font-medium text-gray-900">{akun.nama}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Tipe</p>
            <p className="text-gray-700">{akun.tipe}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Saldo Normal</p>
            <p className="text-gray-700">{akun.saldoNormal}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Saldo Awal</p>
            <p className="font-medium text-gray-900">Rp 0</p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left w-28">Tanggal</th>
              <th className="px-4 py-3 text-left">Keterangan</th>
              <th className="px-4 py-3 text-left w-32">Ref</th>
              <th className="px-4 py-3 text-right w-28">Debit</th>
              <th className="px-4 py-3 text-right w-28">Kredit</th>
              <th className="px-4 py-3 text-right w-32">Saldo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-400 text-sm">
                  Tidak ada transaksi untuk akun ini pada periode yang dipilih.
                </td>
              </tr>
            ) : rows.map((r, i) => (
              <tr key={i} className="bg-white hover:bg-gray-50">
                <td className="px-4 py-2.5 text-gray-600 text-xs">{r.tanggal}</td>
                <td className="px-4 py-2.5 text-gray-900">{r.keterangan}</td>
                <td className="px-4 py-2.5 text-gray-400 text-xs font-mono">{r.ref}</td>
                <td className="px-4 py-2.5 text-right">{r.debit ? formatRupiah(r.debit) : '—'}</td>
                <td className="px-4 py-2.5 text-right">{r.kredit ? formatRupiah(r.kredit) : '—'}</td>
                <td className={`px-4 py-2.5 text-right font-medium ${r.saldo < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatRupiah(Math.abs(r.saldo))}{r.saldo < 0 ? ' (K)' : ''}
                </td>
              </tr>
            ))}
          </tbody>
          {rows.length > 0 && (
            <tfoot className="bg-gray-100 border-t border-gray-200">
              <tr>
                <td colSpan={3} className="px-4 py-2.5 text-xs font-semibold text-gray-700">Total</td>
                <td className="px-4 py-2.5 text-right font-bold text-gray-900">{formatRupiah(totalDebit)}</td>
                <td className="px-4 py-2.5 text-right font-bold text-gray-900">{formatRupiah(totalKredit)}</td>
                <td className="px-4 py-2.5 text-right font-bold text-gray-900">{formatRupiah(Math.abs(saldoAkhir))}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  )
}
