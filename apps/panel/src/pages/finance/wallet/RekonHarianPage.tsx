import { useState } from 'react'
import { CheckCircle, Download } from 'lucide-react'
import { db, formatRupiah, persistDb } from '@shared/index'

const TIPE_ICON: Record<string, string> = {
  masuk:  '↑',
  keluar: '↓',
}

export function RekonHarianPage() {
  const [tanggal, setTanggal] = useState('2026-03-14') // today: 14 Maret 2026
  const [, forceUpdate]       = useState(0)

  // Collect all mutasi for the selected date across all wallets
  const mutasiHariIni = db.wallet.flatMap(w => {
    const santri = db.masterSantri.find(s => s.id === w.santri_id)
    return (w.mutasi ?? [])
      .filter(m => m.tanggal.startsWith(tanggal))
      .map(m => ({ ...m, santriNama: santri?.nama_lengkap ?? '-', walletId: w.id, walletObj: w }))
  })

  const totalSaldoSemua = db.wallet.reduce((s, w) => s + w.saldo, 0)
  const totalMasuk      = mutasiHariIni.filter(m => m.tipe === 'masuk').reduce((s, m) => s + m.nominal, 0)
  const totalKeluar     = mutasiHariIni.filter(m => m.tipe === 'keluar').reduce((s, m) => s + m.nominal, 0)
  const sudahVerifikasi = mutasiHariIni.filter(m => m.isVerified).length
  const belumVerifikasi = mutasiHariIni.filter(m => !m.isVerified).length

  function handleVerifikasiSemua() {
    db.wallet.forEach(w => {
      (w.mutasi ?? []).forEach(m => {
        if (m.tanggal.startsWith(tanggal)) {
          m.isVerified = true
        }
      })
    })
    persistDb()
    forceUpdate(n => n + 1)
  }

  function handleCetakLaporan() {
    const lines = [
      `LAPORAN REKONSILIASI HARIAN WALLET`,
      `Tanggal: ${tanggal}`,
      `Dicetak: ${new Date().toLocaleString('id-ID')}`,
      ``,
      `Total Saldo Semua Wallet: ${formatRupiah(totalSaldoSemua)}`,
      `Total Transaksi: ${mutasiHariIni.length}`,
      `Total Masuk: ${formatRupiah(totalMasuk)}`,
      `Total Keluar: ${formatRupiah(totalKeluar)}`,
      ``,
      `DETAIL MUTASI`,
      ...mutasiHariIni.map(m =>
        `${m.santriNama} | ${m.tipe === 'masuk' ? 'Masuk' : 'Keluar'} | ${formatRupiah(m.nominal)} | ${m.label} | ${m.isVerified ? 'Verified' : 'Belum'}`
      ),
    ].join('\n')
    const blob = new Blob([lines], { type: 'text/plain' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `rekon-wallet-${tanggal}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Rekonsiliasi Harian Wallet</h2>
          <p className="text-xs text-gray-500 mt-0.5">Verifikasi dan rekap transaksi wallet harian</p>
        </div>
        <div className="flex gap-2">
          <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
          <button onClick={handleCetakLaporan}
            className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50">
            <Download className="w-4 h-4" /> Cetak Laporan
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Saldo Wallet', value: formatRupiah(totalSaldoSemua), color: 'bg-blue-50 text-blue-700' },
          { label: 'Transaksi Hari Ini', value: `${mutasiHariIni.length} transaksi`, color: 'bg-purple-50 text-purple-700' },
          { label: 'Total Masuk', value: formatRupiah(totalMasuk), color: 'bg-green-50 text-green-700' },
          { label: 'Total Keluar', value: formatRupiah(totalKeluar), color: 'bg-orange-50 text-orange-700' },
        ].map(c => (
          <div key={c.label} className={`rounded-xl p-4 ${c.color}`}>
            <p className="text-xs opacity-70">{c.label}</p>
            <p className="text-lg font-bold mt-0.5">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Verification status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1 text-green-700">
            <CheckCircle className="w-4 h-4" /> {sudahVerifikasi} sudah diverifikasi
          </span>
          {belumVerifikasi > 0 && (
            <span className="text-orange-600">{belumVerifikasi} belum diverifikasi</span>
          )}
        </div>
        {belumVerifikasi > 0 && (
          <button onClick={handleVerifikasiSemua}
            className="flex items-center gap-1.5 px-3 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700">
            <CheckCircle className="w-4 h-4" /> Verifikasi Semua
          </button>
        )}
      </div>

      {/* Mutasi table */}
      <div className="rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Santri</th>
              <th className="px-4 py-3 text-left">Keterangan</th>
              <th className="px-4 py-3 text-center">Tipe</th>
              <th className="px-4 py-3 text-right">Nominal</th>
              <th className="px-4 py-3 text-left">Waktu</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {mutasiHariIni.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-400 text-sm">
                  Tidak ada transaksi pada {tanggal}.
                </td>
              </tr>
            ) : mutasiHariIni.map(m => (
              <tr key={m.id} className="bg-white hover:bg-gray-50">
                <td className="px-4 py-2.5 font-medium text-gray-900">{m.santriNama}</td>
                <td className="px-4 py-2.5 text-gray-600 text-xs max-w-[200px] truncate">{m.label}</td>
                <td className="px-4 py-2.5 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    m.tipe === 'masuk' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {TIPE_ICON[m.tipe]} {m.tipe === 'masuk' ? 'Masuk' : 'Keluar'}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{formatRupiah(m.nominal)}</td>
                <td className="px-4 py-2.5 text-gray-500 text-xs">
                  {new Date(m.tanggal).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="px-4 py-2.5 text-center">
                  {m.isVerified ? (
                    <span className="flex items-center justify-center gap-1 text-green-600 text-xs">
                      <CheckCircle className="w-3.5 h-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="text-xs text-orange-500">Belum</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
