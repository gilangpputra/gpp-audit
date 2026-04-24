import { useState, useEffect } from 'react'
import { ChevronDown, ChevronRight, Plus, Zap, X } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import { CatatPembayaranModal }    from '../components/CatatPembayaranModal'
import { KonfirmasiTransferModal } from '../components/KonfirmasiTransferModal'

// Maps tagihan tipe → piutang COA (kredit saat tagihan dibuat, debit saat piutang dilunasi)
const KREDIT_MAP: Record<string, string> = {
  SPP: '1101', UANG_PANGKAL: '1102', ASRAMA: '1101',
  FORMULIR: '1101', SERAGAM: '1101', BUKU: '1101', KEGIATAN: '1101',
}

const STATUS_BADGE: Record<string, string> = {
  PAID:    'bg-green-100 text-green-700',
  PARTIAL: 'bg-yellow-100 text-yellow-700',
  UNPAID:  'bg-red-100 text-red-700',
  OVERDUE: 'bg-red-200 text-red-800',
  WAIVED:  'bg-gray-100 text-gray-600',
}

// Pro-rata SPP: tgl 1-10=100%, tgl 11-20=66%, tgl 21-31=33%
function hitungProRataSPP(tgl: number): 100 | 66 | 33 {
  if (tgl <= 10) return 100
  if (tgl <= 20) return 66
  return 33
}

function GenerateSPPModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const now      = new Date()
  const todayTgl = now.getDate()

  const [bulan, setBulan]             = useState(now.getMonth() + 1)
  const [tahun, setTahun]             = useState(now.getFullYear())
  const [jenisId, setJenisId]         = useState(db.jenisTagihan.find(j => j.status === 'Aktif')?.id ?? '')
  const [useProRata, setUseProRata]   = useState(false)

  const jenis       = db.jenisTagihan.find(j => j.id === jenisId)
  const namaBulan   = new Date(tahun, bulan - 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
  const bulanStr    = new Date(tahun, bulan - 1).toLocaleDateString('id-ID', { month: 'long' })
  const pct         = useProRata ? hitungProRataSPP(todayTgl) : 100
  const nominalBase = jenis?.nominalDefault ?? 750000
  const nominalFinal = Math.round(nominalBase * pct / 100)

  const santriAktif = db.masterSantri.filter(s => s.status === 'AKTIF')
  const preview = santriAktif.map(s => {
    const existing = db.tagihan.find(t =>
      t.santri_id === s.id &&
      t.jenisTagihanId === jenisId &&
      t.periode === namaBulan
    ) ?? db.tagihan.find(t =>
      t.santri_id === s.id &&
      t.tipe === 'SPP' &&
      t.periode?.includes(bulanStr)
    )
    return { santri: s, sudahAda: !!existing }
  })
  const toGenerate = preview.filter(p => !p.sudahAda)

  function generate() {
    const jatuhTempo     = `${tahun}-${String(bulan).padStart(2,'0')}-10`
    const today          = new Date().toISOString().slice(0, 10)
    const prevTagihanLen = db.tagihan.length
    const prevJurnalLen  = db.jurnalAkuntansi.length
    try {
      toGenerate.forEach(({ santri }) => {
        const tagId = generateId('tag')
        db.tagihan.push({
          id: tagId, santri_id: santri.id, tipe: 'SPP', nama_tagihan: `SPP ${namaBulan}`,
          nominal: nominalFinal, nominal_dibayar: 0, status: 'UNPAID',
          jatuh_tempo: jatuhTempo, periode: namaBulan, jenisTagihanId: jenisId,
          proRataPersentase: pct, created_at: new Date().toISOString(), created_by: 'SYSTEM',
        })
        db.jurnalAkuntansi.push({
          id: generateId('jrn'), tanggal: today,
          keterangan: `Generate SPP ${namaBulan} — ${santri.nama_lengkap}`,
          debit: KREDIT_MAP['SPP'], kredit: '4001', nominal: nominalFinal,
          refId: tagId, refType: 'pembayaran_tagihan',
        })
      })
      persistDb()
      onSuccess()
    } catch (_err) {
      db.tagihan.length           = prevTagihanLen
      db.jurnalAkuntansi.length   = prevJurnalLen
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h2 className="font-semibold text-gray-900">Generate Tagihan</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="px-5 py-4 space-y-3 overflow-y-auto">
          {/* Jenis Tagihan */}
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Jenis Tagihan</label>
            <select value={jenisId} onChange={e => setJenisId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
              {db.jenisTagihan.filter(j => j.status === 'Aktif').map(j => (
                <option key={j.id} value={j.id}>{j.nama} — {formatRupiah(j.nominalDefault)}</option>
              ))}
            </select>
          </div>
          {/* Periode */}
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs font-medium text-gray-700 block mb-1">Bulan</label>
              <select value={bulan} onChange={e => setBulan(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
                {Array.from({length:12},(_,i) => (
                  <option key={i+1} value={i+1}>{new Date(2026,i).toLocaleDateString('id-ID',{month:'long'})}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="text-xs font-medium text-gray-700 block mb-1">Tahun</label>
              <select value={tahun} onChange={e => setTahun(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
                {[2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          {/* Pro-rata */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useProRata} onChange={e => setUseProRata(e.target.checked)} className="rounded" />
            <span className="text-sm text-gray-700">Gunakan pro-rata (tgl hari ini: {todayTgl} → {pct}%)</span>
          </label>
          {/* Nominal preview */}
          <div className="bg-blue-50 rounded-xl px-4 py-2.5 flex items-center justify-between">
            <span className="text-sm text-blue-700">Nominal per santri</span>
            <span className="font-bold text-blue-800">
              {formatRupiah(nominalFinal)}
              {useProRata && pct < 100 && <span className="text-xs font-normal ml-1">({pct}%)</span>}
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-600 mb-1.5">Preview — {toGenerate.length}/{santriAktif.length} santri akan digenerate</p>
            <div className="max-h-40 overflow-y-auto border border-gray-100 rounded-xl divide-y divide-gray-50">
              {preview.map(({ santri, sudahAda }) => (
                <div key={santri.id} className="flex items-center justify-between px-3 py-1.5 text-xs">
                  <span className={sudahAda ? 'text-gray-400' : 'text-gray-800'}>{santri.nama_lengkap}</span>
                  <span className={`px-1.5 py-0.5 rounded-full ${sudahAda ? 'bg-gray-100 text-gray-500' : 'bg-green-100 text-green-700'}`}>{sudahAda ? 'Ada' : 'Buat'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-2 px-5 py-4 border-t border-gray-100 shrink-0">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600">Batal</button>
          <button onClick={generate} disabled={toGenerate.length === 0}
            className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium disabled:opacity-50">
            Generate {toGenerate.length} Tagihan
          </button>
        </div>
      </div>
    </div>
  )
}

function TambahTagihanModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [santriId, setSantriId]     = useState('')
  const [tipe, setTipe]             = useState('SPP')
  const [namaTagihan, setNama]      = useState('')
  const [nominal, setNominal]       = useState(0)
  const [jatuhTempo, setJatuhTempo] = useState('')

  function save() {
    if (!santriId || !namaTagihan || nominal <= 0 || !jatuhTempo) return
    const prevTagihanLen = db.tagihan.length
    const prevJurnalLen  = db.jurnalAkuntansi.length
    try {
      const tagId = generateId('tag')
      const today = new Date().toISOString().slice(0, 10)
      db.tagihan.push({
        id: tagId, santri_id: santriId, tipe: tipe as never,
        nama_tagihan: namaTagihan, nominal, nominal_dibayar: 0,
        status: 'UNPAID', jatuh_tempo: jatuhTempo,
        created_at: new Date().toISOString(), created_by: 'SYSTEM',
      })
      // Accrual jurnal: debit Piutang, kredit Pendapatan
      const pendapatanKredit: Record<string, string> = {
        SPP: '4001', UANG_PANGKAL: '4002', ASRAMA: '4003',
      }
      db.jurnalAkuntansi.push({
        id: generateId('jrn'), tanggal: today,
        keterangan: `Tagihan manual: ${namaTagihan}`,
        debit: KREDIT_MAP[tipe] ?? '1101',
        kredit: pendapatanKredit[tipe] ?? '4004',
        nominal, refId: tagId, refType: 'pembayaran_tagihan',
      })
      persistDb()
      onSuccess()
    } catch (_err) {
      db.tagihan.length         = prevTagihanLen
      db.jurnalAkuntansi.length = prevJurnalLen
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Tambah Tagihan Manual</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="px-5 py-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Santri</label>
            <select value={santriId} onChange={e => setSantriId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
              <option value="">Pilih santri...</option>
              {db.masterSantri.filter(s => s.status === 'AKTIF').map(s => (
                <option key={s.id} value={s.id}>{s.nama_lengkap} — {s.nis}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs font-medium text-gray-700 block mb-1">Tipe</label>
              <select value={tipe} onChange={e => setTipe(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
                {['SPP','UANG_PANGKAL','ASRAMA','SERAGAM','BUKU','KEGIATAN'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex-1">
              <label className="text-xs font-medium text-gray-700 block mb-1">Nominal</label>
              <input type="number" value={nominal || ''} onChange={e => setNominal(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Nama Tagihan</label>
            <input value={namaTagihan} onChange={e => setNama(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" placeholder="Mis: SPP Januari 2026" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Jatuh Tempo</label>
            <input type="date" value={jatuhTempo} onChange={e => setJatuhTempo(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" />
          </div>
        </div>
        <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600">Batal</button>
          <button onClick={save} disabled={!santriId || !namaTagihan || nominal <= 0 || !jatuhTempo}
            className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium disabled:opacity-50">
            Simpan
          </button>
        </div>
      </div>
    </div>
  )
}

export function TagihanTab() {
  const [search, setSearch]         = useState('')
  const [filterStatus, setStatus]   = useState('')
  const [filterBulan, setBulan]     = useState('')
  const [expanded, setExpanded]     = useState<string | null>(null)
  const [showGenerate, setGenerate] = useState(false)
  const [showTambah, setTambah]     = useState(false)
  const [catatTagihanId, setCatat]  = useState<string | null>(null)
  const [konfTagihanId, setKonf]    = useState<string | null>(null)
  const [, forceUpdate]             = useState(0)

  const refresh = () => forceUpdate(n => n + 1)

  // T4: sweep UNPAID → OVERDUE bila sudah lewat jatuh tempo
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    let changed = false
    db.tagihan.forEach(t => {
      if (t.status === 'UNPAID' && t.jatuh_tempo < today) {
        t.status = 'OVERDUE'
        changed = true
      }
    })
    if (changed) persistDb()
  }, [])

  const santriList = db.masterSantri.filter(s => {
    if (search && !s.nama_lengkap.toLowerCase().includes(search.toLowerCase()) && !s.nis.includes(search)) return false
    return true
  })

  const totalPiutang = db.tagihan
    .filter(t => t.status === 'UNPAID' || t.status === 'PARTIAL')
    .reduce((s, t) => s + (t.nominal - t.nominal_dibayar), 0)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">Total Piutang:</span>
          <span className="px-3 py-1 bg-red-50 text-red-700 rounded-full text-sm font-semibold">{formatRupiah(totalPiutang)}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setTambah(true)} className="flex items-center gap-2 px-3 py-2 border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50">
            <Plus className="w-4 h-4" /> Tambah Manual
          </button>
          <button onClick={() => setGenerate(true)} className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700">
            <Zap className="w-4 h-4" /> Generate SPP
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama / NIS..." className="flex-1 min-w-[160px] border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
        <select value={filterStatus} onChange={e => setStatus(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
          <option value="">Semua Status</option>
          <option value="UNPAID">Belum Bayar</option>
          <option value="PARTIAL">Sebagian</option>
          <option value="PAID">Lunas</option>
          <option value="OVERDUE">Overdue</option>
          <option value="menunggu_konfirmasi">Menunggu Konfirmasi</option>
        </select>
        <select value={filterBulan} onChange={e => setBulan(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
          <option value="">Semua Bulan</option>
          {['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'].map(b => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>

      {/* List per santri */}
      <div className="space-y-2">
        {santriList.map(santri => {
          const tagihanSantri = db.tagihan.filter(t => {
            if (t.santri_id !== santri.id) return false
            if (filterStatus === 'menunggu_konfirmasi') {
              if (t.buktiTransfer?.status !== 'menunggu_konfirmasi') return false
            } else if (filterStatus && t.status !== filterStatus) return false
            if (filterBulan && !t.nama_tagihan.includes(filterBulan)) return false
            return true
          })
          if (tagihanSantri.length === 0) return null
          const walletSantri = db.wallet.find(w => w.santri_id === santri.id)
          const isExpanded = expanded === santri.id

          return (
            <div key={santri.id} className="border border-gray-100 rounded-2xl overflow-hidden">
              <button
                onClick={() => setExpanded(isExpanded ? null : santri.id)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-primary-700 font-semibold text-xs">{santri.nama_lengkap.charAt(0)}</span>
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium text-gray-900 text-sm">{santri.nama_lengkap}</p>
                  <p className="text-xs text-gray-500">NIS {santri.nis} · {santri.kelas} · {santri.lembaga_id}</p>
                </div>
                {walletSantri && (
                  <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    Wallet: {formatRupiah(walletSantri.saldo)}
                  </span>
                )}
                <span className="text-xs text-gray-400">{tagihanSantri.length} tagihan</span>
                {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
              </button>

              {isExpanded && (
                <div className="border-t border-gray-100 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-500">
                      <tr>
                        <th className="px-4 py-2 text-left">Tagihan</th>
                        <th className="px-4 py-2 text-left">Jatuh Tempo</th>
                        <th className="px-4 py-2 text-right">Nominal</th>
                        <th className="px-4 py-2 text-right">Dibayar</th>
                        <th className="px-4 py-2 text-right">Sisa</th>
                        <th className="px-4 py-2 text-left">Status</th>
                        <th className="px-4 py-2 text-left">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {tagihanSantri.map(t => (
                        <tr key={t.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-gray-900">{t.nama_tagihan}</td>
                          <td className="px-4 py-2 text-gray-600">{t.jatuh_tempo}</td>
                          <td className="px-4 py-2 text-right">{formatRupiah(t.nominal)}</td>
                          <td className="px-4 py-2 text-right text-green-600">{formatRupiah(t.nominal_dibayar)}</td>
                          <td className="px-4 py-2 text-right text-red-600">{formatRupiah(t.nominal - t.nominal_dibayar)}</td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[t.status] ?? 'bg-gray-100 text-gray-600'}`}>{t.status}</span>
                          </td>
                          <td className="px-4 py-2">
                            <div className="flex gap-1">
                              <button onClick={() => setCatat(t.id)} className="px-2 py-1 text-xs bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 flex items-center gap-1">
                                <Plus className="w-3 h-3" /> Catat
                              </button>
                              {t.buktiTransfer?.status === 'menunggu_konfirmasi' && (
                                <button onClick={() => setKonf(t.id)} className="px-2 py-1 text-xs bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100">
                                  Konfirmasi
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {showGenerate   && <GenerateSPPModal onClose={() => setGenerate(false)} onSuccess={() => { setGenerate(false); refresh() }} />}
      {showTambah     && <TambahTagihanModal onClose={() => setTambah(false)} onSuccess={() => { setTambah(false); refresh() }} />}
      {catatTagihanId && <CatatPembayaranModal tagihanId={catatTagihanId} onClose={() => setCatat(null)} onSuccess={() => { setCatat(null); refresh() }} />}
      {konfTagihanId  && <KonfirmasiTransferModal tagihanId={konfTagihanId} onClose={() => setKonf(null)} onSuccess={() => { setKonf(null); refresh() }} />}
    </div>
  )
}
