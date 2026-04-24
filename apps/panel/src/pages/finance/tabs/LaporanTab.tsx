import { useState, useEffect } from 'react'
import { Download, BarChart2, ChevronDown, Printer } from 'lucide-react'
import { db, formatRupiah, printLaporan } from '@shared/index'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

type ModeBulan = 'bulanan' | 'tahun' | 'kustom'
const BULAN_NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
const NISAB_ZAKAT = 85_000_000 // Rp 85 juta setara 85g emas

function getPeriodRange(mode: ModeBulan, bulan: number, tahun: number, dari: string, sampai: string): [string, string] {
  if (mode === 'bulanan') {
    const m = String(bulan).padStart(2,'0')
    return [`${tahun}-${m}-01`, `${tahun}-${m}-31`]
  }
  if (mode === 'tahun') return [`${tahun}-01-01`, `${tahun}-12-31`]
  return [dari, sampai]
}

interface Props {
  activeSection?: 'laba-rugi' | 'anggaran' | 'syariah'
}

export function LaporanTab({ activeSection = 'laba-rugi' }: Props) {
  const now = new Date()
  const [mode, setMode]       = useState<ModeBulan>('bulanan')
  const [bulan, setBulan]     = useState(now.getMonth() + 1)
  const [tahun, setTahun]     = useState(now.getFullYear())
  const [dari, setDari]       = useState(`${now.getFullYear()}-01-01`)
  const [sampai, setSampai]   = useState(now.toISOString().slice(0, 10))
  const [syariah, setSyariah] = useState(false)
  const [akrual, setAkrual]   = useState(false)
  const [expandedRow, setExpandedRow] = useState<string | null>(null)

  useEffect(() => {
    if (activeSection === 'syariah') {
      setSyariah(true)
      setTimeout(() => document.getElementById('section-syariah')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
    } else if (activeSection === 'anggaran') {
      document.getElementById('section-laba-rugi')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection])

  const [start, end] = getPeriodRange(mode, bulan, tahun, dari, sampai)
  const label = mode === 'bulanan' ? `${BULAN_NAMES[bulan-1]} ${tahun}` : mode === 'tahun' ? `TA ${tahun}/${tahun+1}` : `${dari} s/d ${sampai}`

  // Pendapatan cash basis
  const pembayaranPeriode = db.pembayaran.filter(p => p.created_at >= start && p.created_at <= end)
  const pendapatanSPP     = pembayaranPeriode.filter(p => db.tagihan.find(t => t.id === p.tagihan_id)?.tipe === 'SPP').reduce((s, p) => s + p.nominal, 0)
  const pendapatanUP      = pembayaranPeriode.filter(p => db.tagihan.find(t => t.id === p.tagihan_id)?.tipe === 'UANG_PANGKAL').reduce((s, p) => s + p.nominal, 0)
  const pendapatanWakaf   = db.donasiWakaf.filter(d => d.tanggal >= start && d.tanggal <= end).reduce((s, d) => s + d.nominal, 0)
  const pendapatanLain    = pembayaranPeriode.filter(p => {
    const tipe = db.tagihan.find(t => t.id === p.tagihan_id)?.tipe
    return tipe && !['SPP','UANG_PANGKAL'].includes(tipe)
  }).reduce((s, p) => s + p.nominal, 0)

  // Akrual: tambah piutang (tagihan UNPAID/PARTIAL di periode)
  const piutangPeriode = akrual
    ? db.tagihan.filter(t => (t.status === 'UNPAID' || t.status === 'PARTIAL') && (t.created_at ?? '') >= start && (t.created_at ?? '') <= end)
        .reduce((s, t) => s + (t.nominal - t.nominal_dibayar), 0)
    : 0

  const totalPendapatanCash = pendapatanSPP + pendapatanUP + pendapatanWakaf + pendapatanLain
  const totalPendapatan     = totalPendapatanCash + piutangPeriode

  // Pengeluaran
  const pengeluaranPeriode = db.pengeluaran.filter(p => p.tanggal >= start && p.tanggal <= end)
  const totalPengeluaran   = pengeluaranPeriode.reduce((s, p) => s + p.nominal, 0)
  const labaBersih         = totalPendapatan - totalPengeluaran

  // Anggaran per kategori (hanya bulanan)
  const anggaranByKat = (katId: string) => {
    if (mode === 'bulanan') {
      const periodeKey = `${tahun}-${String(bulan).padStart(2,'0')}`
      return db.anggaranBulanan.find(a => a.kategoriId === katId && a.periode === periodeKey)?.anggaran ?? 0
    }
    return 0
  }

  // Bar chart 6 bulan
  const barData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now)
    d.setMonth(d.getMonth() - (5 - i))
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
    const masuk  = db.pembayaran.filter(p => p.created_at.startsWith(key)).reduce((s, p) => s + p.nominal, 0)
    const keluar = db.pengeluaran.filter(p => p.tanggal.startsWith(key)).reduce((s, p) => s + p.nominal, 0)
    return { bulan: BULAN_NAMES[d.getMonth()].slice(0,3), masuk, keluar }
  })

  // Syariah: zakat mal
  const zakatMal = labaBersih > NISAB_ZAKAT ? labaBersih * 0.025 : 0
  const halalChecklist = [
    { label: 'Tidak ada pendapatan dari transaksi riba', ok: true },
    { label: 'Tidak ada pendapatan dari usaha haram', ok: true },
    { label: 'Dana wakaf dikelola sesuai peruntukannya', ok: db.programWakaf.every(p => p.status === 'aktif' || p.status === 'selesai') },
    { label: 'Tidak ada pengeluaran untuk hal yang dilarang syariah', ok: true },
  ]

  function exportCsv() {
    const content = `Laporan Keuangan ${label}\n\nTotal Pendapatan,${totalPendapatan}\nTotal Pengeluaran,${totalPengeluaran}\nLaba Bersih,${labaBersih}`
    const blob = new Blob([content], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `Laporan_Keuangan_${label.replace(/\s/g,'_')}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  function handlePrint() {
    const pRows = [
      ['SPP', pendapatanSPP], ['Uang Pangkal', pendapatanUP],
      ['Donasi & Wakaf', pendapatanWakaf], ['Lain-lain', pendapatanLain],
    ].map(([l, v]) => `<tr><td class="ind">${l}</td><td class="right">—</td><td class="right">${formatRupiah(v as number)}</td><td>—</td><td>—</td></tr>`).join('')
    const eRows = db.kategoriPengeluaran.map(kat => {
      const real = pengeluaranPeriode.filter(p => p.kategoriId === kat.id).reduce((s, p) => s + p.nominal, 0)
      const ang  = anggaranByKat(kat.id)
      return `<tr><td class="ind">${kat.nama}</td><td class="right">${ang > 0 ? formatRupiah(ang) : '—'}</td><td class="right">${formatRupiah(real)}</td><td class="right">${ang > 0 ? formatRupiah(Math.abs(ang - real)) : '—'}</td><td class="right">${ang > 0 ? ((real / ang) * 100).toFixed(0) + '%' : '—'}</td></tr>`
    }).join('')
    const body = `<table><thead><tr><th>Kategori</th><th class="right">Anggaran</th><th class="right">Realisasi</th><th class="right">Selisih</th><th class="right">%</th></tr></thead><tbody>
<tr class="sh"><td colspan="5">PENDAPATAN</td></tr>${pRows}
<tr class="tot"><td>TOTAL PENDAPATAN</td><td>—</td><td class="right">${formatRupiah(totalPendapatan)}</td><td>—</td><td class="right">100%</td></tr>
<tr class="sh"><td colspan="5">PENGELUARAN</td></tr>${eRows}
<tr class="tot"><td>TOTAL PENGELUARAN</td><td>—</td><td class="right">${formatRupiah(totalPengeluaran)}</td><td>—</td><td>—</td></tr>
<tr class="tot bd"><td>LABA BERSIH</td><td>—</td><td class="right">${formatRupiah(labaBersih)}</td><td>—</td><td>—</td></tr>
</tbody></table>`
    printLaporan(`Laporan Laba Rugi — ${label}`, body)
  }

  // Drill-down data for income rows
  function getIncomeDrill(tipe: string) {
    if (tipe === 'SPP')    return pembayaranPeriode.filter(p => db.tagihan.find(t => t.id === p.tagihan_id)?.tipe === 'SPP').slice(-5)
      .map(p => { const t = db.tagihan.find(t2 => t2.id === p.tagihan_id); const s = db.masterSantri.find(s2 => s2.id === t?.santri_id); return { label: `${s?.nama_lengkap ?? '?'} — ${t?.nama_tagihan ?? ''}`, val: p.nominal, tgl: p.created_at.slice(0,10) } })
    if (tipe === 'UP')     return pembayaranPeriode.filter(p => db.tagihan.find(t => t.id === p.tagihan_id)?.tipe === 'UANG_PANGKAL').slice(-5)
      .map(p => { const t = db.tagihan.find(t2 => t2.id === p.tagihan_id); const s = db.masterSantri.find(s2 => s2.id === t?.santri_id); return { label: `${s?.nama_lengkap ?? '?'} — ${t?.nama_tagihan ?? ''}`, val: p.nominal, tgl: p.created_at.slice(0,10) } })
    if (tipe === 'Wakaf')  return db.donasiWakaf.filter(d => d.tanggal >= start && d.tanggal <= end).slice(-5)
      .map(d => { const prog = db.programWakaf.find(p => p.id === d.programId); return { label: `${d.namaDonatur} → ${prog?.nama ?? '?'}`, val: d.nominal, tgl: d.tanggal } })
    return []
  }

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex rounded-xl border border-gray-200 overflow-hidden">
          {(['bulanan','tahun','kustom'] as ModeBulan[]).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-3 py-1.5 text-sm transition-colors ${mode===m ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              {m === 'bulanan' ? 'Bulanan' : m === 'tahun' ? 'Tahun Ajaran' : 'Kustom'}
            </button>
          ))}
        </div>
        {mode === 'bulanan' && (
          <>
            <select value={bulan} onChange={e => setBulan(Number(e.target.value))} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm">
              {BULAN_NAMES.map((b, i) => <option key={i} value={i+1}>{b}</option>)}
            </select>
            <select value={tahun} onChange={e => setTahun(Number(e.target.value))} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm">
              {[2024,2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </>
        )}
        {mode === 'tahun' && (
          <select value={tahun} onChange={e => setTahun(Number(e.target.value))} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm">
            {[2024,2025,2026,2027].map(y => <option key={y} value={y}>{y}/{y+1}</option>)}
          </select>
        )}
        {mode === 'kustom' && (
          <>
            <input type="date" value={dari} onChange={e => setDari(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm" />
            <span className="text-gray-400 text-sm">s/d</span>
            <input type="date" value={sampai} onChange={e => setSampai(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm" />
          </>
        )}
        <div className="ml-auto flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer" title="Demo — akuntansi akrual penuh tersedia setelah backend">
            <input type="checkbox" checked={akrual} onChange={e => setAkrual(e.target.checked)} className="rounded" />
            Akrual
            <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">Demo</span>
          </label>
          <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer">
            <input type="checkbox" checked={syariah} onChange={e => setSyariah(e.target.checked)} className="rounded" />
            Laporan Syariah
            <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">Demo</span>
          </label>
        </div>
      </div>

      {/* Export buttons */}
      <div className="flex gap-2 justify-end">
        <button onClick={handlePrint} className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-200 rounded-xl hover:bg-gray-50">
          <Printer className="w-4 h-4" /> Cetak / PDF
        </button>
        <button onClick={exportCsv} className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-200 rounded-xl hover:bg-gray-50">
          <Download className="w-4 h-4" /> Export CSV (simulasi)
        </button>
      </div>

      {/* Akrual info banner */}
      {akrual && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 text-xs text-blue-700">
          Mode Akrual aktif — piutang yang belum dibayar periode ini (<strong>{formatRupiah(piutangPeriode)}</strong>) diakui sebagai pendapatan.
          Akuntansi akrual penuh tersedia setelah koneksi backend.
        </div>
      )}

      {/* Laporan Laba Rugi */}
      <div id="section-laba-rugi">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Laporan Laba Rugi — {label}</h3>
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-2 text-left">Kategori</th>
                <th className="px-4 py-2 text-right">Anggaran</th>
                <th className="px-4 py-2 text-right">Realisasi</th>
                <th className="px-4 py-2 text-right">Selisih</th>
                <th className="px-4 py-2 text-right">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {/* PENDAPATAN */}
              <tr className="bg-green-50"><td colSpan={5} className="px-4 py-1.5 text-xs font-bold text-green-700 uppercase">PENDAPATAN</td></tr>
              {[
                { id: 'SPP',   label: 'SPP',           real: pendapatanSPP   },
                { id: 'UP',    label: 'Uang Pangkal',   real: pendapatanUP    },
                { id: 'Wakaf', label: 'Donasi & Wakaf', real: pendapatanWakaf },
                { id: 'Lain',  label: 'Lain-lain',      real: pendapatanLain  },
              ].map(row => {
                const drill = getIncomeDrill(row.id)
                const isExp = expandedRow === row.id
                return (
                  <>
                    <tr key={row.id}
                      className={`hover:bg-gray-50 cursor-pointer ${isExp ? 'bg-primary-50' : ''}`}
                      onClick={() => drill.length > 0 && setExpandedRow(isExp ? null : row.id)}>
                      <td className="px-4 py-2 pl-8 text-gray-700 flex items-center gap-1">
                        {row.label}
                        {drill.length > 0 && <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${isExp ? 'rotate-180' : ''}`} />}
                      </td>
                      <td className="px-4 py-2 text-right text-gray-400">—</td>
                      <td className="px-4 py-2 text-right">{formatRupiah(row.real)}</td>
                      <td className="px-4 py-2 text-right text-gray-400">—</td>
                      <td className="px-4 py-2 text-right text-gray-400">—</td>
                    </tr>
                    {isExp && (
                      <tr key={`${row.id}-drill`}>
                        <td colSpan={5} className="px-4 py-3 bg-primary-50">
                          {drill.map((d, i) => (
                            <div key={i} className="flex justify-between text-xs text-gray-700 py-1 border-b border-primary-100 last:border-0">
                              <span>{d.tgl} — {d.label}</span>
                              <span className="tabular-nums font-medium">{formatRupiah(d.val)}</span>
                            </div>
                          ))}
                        </td>
                      </tr>
                    )}
                  </>
                )
              })}
              {akrual && piutangPeriode > 0 && (
                <tr className="italic text-blue-600">
                  <td className="px-4 py-2 pl-8">Piutang Diakui (Akrual)</td>
                  <td className="px-4 py-2 text-right text-gray-400">—</td>
                  <td className="px-4 py-2 text-right">{formatRupiah(piutangPeriode)}</td>
                  <td colSpan={2} className="px-4 py-2 text-right text-xs text-blue-400">Demo</td>
                </tr>
              )}
              <tr className="bg-green-50 font-bold">
                <td className="px-4 py-2 text-green-800">TOTAL PENDAPATAN</td>
                <td className="px-4 py-2 text-right text-green-700">—</td>
                <td className="px-4 py-2 text-right text-green-700">{formatRupiah(totalPendapatan)}</td>
                <td className="px-4 py-2 text-right">—</td>
                <td className="px-4 py-2 text-right">100%</td>
              </tr>

              {/* PENGELUARAN */}
              <tr className="bg-red-50"><td colSpan={5} className="px-4 py-1.5 text-xs font-bold text-red-700 uppercase">PENGELUARAN</td></tr>
              {db.kategoriPengeluaran.map(kat => {
                const real    = pengeluaranPeriode.filter(p => p.kategoriId === kat.id).reduce((s, p) => s + p.nominal, 0)
                const ang     = anggaranByKat(kat.id)
                const selisih = ang - real
                const pct     = ang > 0 ? ((real / ang) * 100).toFixed(0) + '%' : '—'
                const details = pengeluaranPeriode.filter(p => p.kategoriId === kat.id)
                const isExp   = expandedRow === `kat-${kat.id}`
                return (
                  <>
                    <tr key={kat.id}
                      className={`hover:bg-gray-50 cursor-pointer ${isExp ? 'bg-primary-50' : ''}`}
                      onClick={() => details.length > 0 && setExpandedRow(isExp ? null : `kat-${kat.id}`)}>
                      <td className="px-4 py-2 pl-8 text-gray-700 flex items-center gap-1">
                        {kat.nama}
                        {details.length > 0 && <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${isExp ? 'rotate-180' : ''}`} />}
                      </td>
                      <td className="px-4 py-2 text-right text-gray-500">{ang > 0 ? formatRupiah(ang) : '—'}</td>
                      <td className="px-4 py-2 text-right">{formatRupiah(real)}</td>
                      <td className={`px-4 py-2 text-right ${selisih >= 0 ? 'text-green-600' : 'text-red-600'}`}>{ang > 0 ? formatRupiah(Math.abs(selisih)) : '—'}</td>
                      <td className="px-4 py-2 text-right text-gray-500">{pct}</td>
                    </tr>
                    {isExp && (
                      <tr key={`kat-${kat.id}-drill`}>
                        <td colSpan={5} className="px-4 py-3 bg-primary-50">
                          {details.map(d => (
                            <div key={d.id} className="flex justify-between text-xs text-gray-700 py-1 border-b border-primary-100 last:border-0">
                              <span>{d.tanggal} — {d.keterangan}</span>
                              <span className="tabular-nums font-medium">{formatRupiah(d.nominal)}</span>
                            </div>
                          ))}
                        </td>
                      </tr>
                    )}
                  </>
                )
              })}
              <tr className="bg-red-50 font-bold">
                <td className="px-4 py-2 text-red-800">TOTAL PENGELUARAN</td>
                <td className="px-4 py-2 text-right text-red-700">—</td>
                <td className="px-4 py-2 text-right text-red-700">{formatRupiah(totalPengeluaran)}</td>
                <td className="px-4 py-2 text-right">—</td>
                <td className="px-4 py-2 text-right">—</td>
              </tr>
              <tr className="bg-blue-50 font-bold text-blue-900">
                <td className="px-4 py-2 text-blue-900">LABA BERSIH</td>
                <td className="px-4 py-2 text-right">—</td>
                <td className="px-4 py-2 text-right text-blue-700 text-base">{formatRupiah(labaBersih)}</td>
                <td className="px-4 py-2 text-right">—</td>
                <td className="px-4 py-2 text-right">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Syariah section */}
      {syariah && (
        <div id="section-syariah" className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
          <p className="text-sm font-semibold text-amber-800">Tinjauan Kepatuhan Syariah</p>

          <div className="space-y-1.5">
            {halalChecklist.map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className={item.ok ? 'text-green-600' : 'text-red-500'}>{item.ok ? '✓' : '✗'}</span>
                <span className={item.ok ? 'text-gray-700' : 'text-red-600'}>{item.label}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-amber-200 pt-3">
            <p className="text-xs font-semibold text-amber-700 mb-1">Dana Terikat Syariah (Wakaf)</p>
            {db.programWakaf.map(p => (
              <div key={p.id} className="flex justify-between text-sm text-amber-700">
                <span>{p.nama}</span>
                <span className="font-semibold">{formatRupiah(p.terkumpul)}</span>
              </div>
            ))}
          </div>

          {labaBersih > 0 && (
            <div className="border-t border-amber-200 pt-3">
              <p className="text-xs font-semibold text-amber-700 mb-1">Estimasi Zakat Mal (2,5%)</p>
              {labaBersih > NISAB_ZAKAT ? (
                <div className="flex justify-between text-sm text-amber-800">
                  <span>Laba Bersih {formatRupiah(labaBersih)} melebihi nisab ({formatRupiah(NISAB_ZAKAT)})</span>
                  <span className="font-bold text-amber-900">{formatRupiah(zakatMal)}</span>
                </div>
              ) : (
                <p className="text-sm text-amber-600">Laba bersih di bawah nisab — tidak wajib zakat mal periode ini.</p>
              )}
            </div>
          )}

          <p className="text-xs text-amber-600 mt-2">* Presentasi mode Demo — kepatuhan syariah penuh tersedia setelah integrasi backend.</p>
        </div>
      )}

      {/* Bar chart arus kas */}
      <div className="bg-gray-50 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <BarChart2 className="w-4 h-4 text-gray-500" />
          <p className="text-sm font-semibold text-gray-700">Arus Kas 6 Bulan Terakhir</p>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData} barCategoryGap="30%">
            <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={v => `${v/1000000}jt`} tick={{ fontSize: 11 }} width={40} />
            <Tooltip formatter={(v) => formatRupiah(Number(v ?? 0))} />
            <Legend />
            <Bar dataKey="masuk"  name="Pemasukan"  fill="#2563EB" radius={[4,4,0,0]} />
            <Bar dataKey="keluar" name="Pengeluaran" fill="#EF4444" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
