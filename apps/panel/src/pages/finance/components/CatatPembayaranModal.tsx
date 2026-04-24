import { useState } from 'react'
import { X, CheckCircle, Printer, Loader2 } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb, nextKwitansiNo } from '@shared/index'

const BANK_VA = [
  { kode: 'BSI',    nama: 'BSI',     prefix: '7894' },
  { kode: 'BCA',    nama: 'BCA',     prefix: '8001' },
  { kode: 'MANDIRI',nama: 'Mandiri', prefix: '8900' },
  { kode: 'BNI',    nama: 'BNI',     prefix: '8187' },
]

type Metode = 'Tunai' | 'Transfer' | 'Wallet' | 'QRIS' | 'VA'
type Phase  = 'form' | 'va-loading' | 'va-waiting' | 'success'

interface Props {
  tagihanId: string
  onSuccess: () => void
  onClose:   () => void
}

function cetakKwitansi(data: {
  noKwitansi: number
  santriNama: string
  namaTagihan: string
  nominal: number
  metode: string
  tanggal: string
}) {
  const html = `<!DOCTYPE html><html><head><title>Kwitansi #${data.noKwitansi}</title>
  <style>body{font-family:Arial,sans-serif;padding:40px;max-width:500px;margin:auto}
  h2{margin-bottom:4px}hr{margin:16px 0}
  .row{display:flex;justify-content:space-between;margin:8px 0;font-size:14px}
  .label{color:#555}.val{font-weight:600}
  .total{font-size:18px;font-weight:bold;color:#1d4ed8}
  .footer{margin-top:40px;text-align:center;font-size:12px;color:#999}
  </style></head><body>
  <h2>Kwitansi Pembayaran</h2>
  <p style="color:#666;font-size:13px">Pesantren Madinatunnajah</p>
  <hr/>
  <div class="row"><span class="label">No. Kwitansi</span><span class="val">KWT-${String(data.noKwitansi).padStart(4,'0')}</span></div>
  <div class="row"><span class="label">Tanggal</span><span class="val">${data.tanggal}</span></div>
  <div class="row"><span class="label">Santri</span><span class="val">${data.santriNama}</span></div>
  <div class="row"><span class="label">Keterangan</span><span class="val">${data.namaTagihan}</span></div>
  <div class="row"><span class="label">Metode</span><span class="val">${data.metode}</span></div>
  <hr/>
  <div class="row"><span class="label">Total Dibayar</span><span class="total">Rp ${data.nominal.toLocaleString('id-ID')}</span></div>
  <div class="footer">Terima kasih · ${new Date().toLocaleDateString('id-ID',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</div>
  </body></html>`
  const win = window.open('', '_blank', 'width=600,height=500')
  if (win) {
    win.document.write(html)
    win.document.close()
    win.print()
  }
}

export function CatatPembayaranModal({ tagihanId, onSuccess, onClose }: Props) {
  const tagihan      = db.tagihan.find(t => t.id === tagihanId)!
  const santri       = db.masterSantri.find(s => s.id === tagihan.santri_id)
  const walletSantri = db.wallet.find(w => w.santri_id === tagihan.santri_id)
  const sisa         = tagihan.nominal - tagihan.nominal_dibayar

  const [nominal, setNominal]   = useState(sisa)
  const [metode, setMetode]     = useState<Metode>('Tunai')
  const [bankKode, setBankKode] = useState(BANK_VA[0].kode)
  const [tanggal, setTanggal]   = useState(new Date().toISOString().slice(0, 10))
  const [keterangan, setKet]    = useState('')
  const [error, setError]       = useState('')
  const [phase, setPhase]       = useState<Phase>('form')
  const [savedNominal, setSavedNominal] = useState(0)
  const [kwitansiNo, setKwitansiNo]     = useState(0)
  const [vaNumber, setVaNumber]         = useState('')

  const bank = BANK_VA.find(b => b.kode === bankKode)!

  function handleSimpan() {
    setError('')
    if (nominal <= 0) { setError('Nominal harus lebih dari 0'); return }
    if (metode === 'Wallet') {
      if (!walletSantri) { setError('Santri belum memiliki wallet'); return }
      if (walletSantri.saldo < nominal) { setError('Saldo wallet tidak mencukupi'); return }
    }
    if (metode === 'VA') {
      // Generate VA number and show waiting screen
      const va = `${bank.prefix}${Math.floor(Math.random() * 900000000 + 100000000)}`
      setVaNumber(va)
      setPhase('va-loading')
      setTimeout(() => {
        setPhase('va-waiting')
      }, 2000)
      return
    }
    commitPembayaran(nominal, metode)
  }

  function handleVaKonfirmasi() {
    commitPembayaran(nominal, 'VA')
  }

  function commitPembayaran(bayarNominal: number, bayarMetode: Metode) {
    const bayar = Math.min(bayarNominal, sisa)
    const idx   = db.tagihan.findIndex(t => t.id === tagihanId)
    if (idx === -1) { setError('Tagihan tidak ditemukan'); return }

    // Resolve wallet index before snapshot so catch block can reference it
    const wIdx = (bayarMetode === 'Wallet' && walletSantri)
      ? db.wallet.findIndex(w => w.id === walletSantri.id)
      : -1

    // --- SNAPSHOT (taken before any mutation) ---
    const prevTagihanDibayar = db.tagihan[idx].nominal_dibayar
    const prevTagihanStatus  = db.tagihan[idx].status
    const prevPembayaranLen  = db.pembayaran.length
    const prevJurnalLen      = db.jurnalAkuntansi.length
    // Deep clone mutasi — shallow spread would share the array reference
    const prevWalletSaldo    = wIdx !== -1 ? db.wallet[wIdx].saldo : 0
    const prevWalletUpdated  = wIdx !== -1 ? db.wallet[wIdx].updated_at : ''
    const prevWalletMutasi   = wIdx !== -1 ? [...(db.wallet[wIdx].mutasi ?? [])] : []

    try {
      // Write 1 — tagihan
      db.tagihan[idx].nominal_dibayar += bayar
      if (db.tagihan[idx].nominal_dibayar >= db.tagihan[idx].nominal) {
        db.tagihan[idx].status = 'PAID'
        db.tagihan[idx].nominal_dibayar = db.tagihan[idx].nominal
      } else {
        db.tagihan[idx].status = 'PARTIAL'
      }

      // Write 2 — pembayaran record
      const metodeMap: Record<Metode, string> = {
        Tunai: 'TUNAI', Transfer: 'TRANSFER_MANUAL', Wallet: 'WALLET', QRIS: 'QRIS', VA: 'VA'
      }
      db.pembayaran.push({
        id: generateId('pay'),
        tagihan_id: tagihanId,
        nominal: bayar,
        metode: metodeMap[bayarMetode] as never,
        referensi: bayarMetode === 'VA' ? vaNumber : undefined,
        verified_by: 'staf-003',
        created_at: `${tanggal}T08:00:00Z`,
      })

      // Write 3 — wallet deduction (conditional)
      if (wIdx !== -1) {
        db.wallet[wIdx].saldo -= bayar
        db.wallet[wIdx].updated_at = new Date().toISOString()
        if (!db.wallet[wIdx].mutasi) db.wallet[wIdx].mutasi = []
        db.wallet[wIdx].mutasi!.push({
          id: generateId('mut'),
          walletId: walletSantri!.id,
          tanggal: new Date().toISOString(),
          nominal: bayar,
          tipe: 'keluar',
          label: `Bayar ${tagihan.nama_tagihan}`,
        })
      }

      // Write 4 — journal entry
      const debitMap: Record<string, string> = {
        Tunai: '1001', Transfer: '1002', QRIS: '1002', VA: '1002', Wallet: '2101',
      }
      const kreditMap: Record<string, string> = {
        SPP: '1101', UANG_PANGKAL: '1102', ASRAMA: '1101',
        FORMULIR: '1101', SERAGAM: '1101', BUKU: '1101', KEGIATAN: '1101',
      }
      db.jurnalAkuntansi.push({
        id: generateId('jurnal'),
        tanggal,
        keterangan: keterangan || `Pembayaran ${tagihan.nama_tagihan}`,
        debit: debitMap[bayarMetode] ?? '1001',
        kredit: kreditMap[tagihan.tipe] ?? '4004',
        nominal: bayar,
        refId: tagihanId,
        refType: 'pembayaran_tagihan',
      })

      // All 4 writes succeeded — persist then advance UI
      persistDb()
      const no = nextKwitansiNo()
      setSavedNominal(bayar)
      setKwitansiNo(no)
      setPhase('success')
    } catch (_err) {
      // Rollback all in-memory mutations to pre-call state
      db.tagihan[idx].nominal_dibayar = prevTagihanDibayar
      db.tagihan[idx].status          = prevTagihanStatus
      db.pembayaran.length            = prevPembayaranLen
      db.jurnalAkuntansi.length       = prevJurnalLen
      if (wIdx !== -1) {
        db.wallet[wIdx].saldo      = prevWalletSaldo
        db.wallet[wIdx].updated_at = prevWalletUpdated
        db.wallet[wIdx].mutasi     = prevWalletMutasi  // restores deep-cloned array
      }
      setError('Gagal menyimpan pembayaran. Silakan coba lagi.')
    }
  }

  function handleCetak() {
    cetakKwitansi({
      noKwitansi: kwitansiNo,
      santriNama: santri?.nama_lengkap ?? '-',
      namaTagihan: tagihan.nama_tagihan,
      nominal: savedNominal,
      metode,
      tanggal,
    })
  }

  // ── VA Loading ────────────────────────────────────────────────────────
  if (phase === 'va-loading') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-8 flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
          <p className="text-sm text-gray-600">Membuat Virtual Account…</p>
        </div>
      </div>
    )
  }

  // ── VA Waiting ────────────────────────────────────────────────────────
  if (phase === 'va-waiting') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Virtual Account Siap</h2>
            <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
          </div>
          <div className="px-5 py-5 space-y-4">
            <div className="bg-blue-50 rounded-xl p-4 text-center space-y-1">
              <p className="text-xs text-blue-500 uppercase tracking-wide">{bank.nama} Virtual Account</p>
              <p className="text-2xl font-mono font-bold text-blue-800 tracking-widest">{vaNumber}</p>
              <p className="text-sm text-blue-600">Bayar sebelum 24 jam</p>
            </div>
            <div className="text-sm space-y-1">
              <div className="flex justify-between"><span className="text-gray-500">Tagihan</span><span className="font-medium">{tagihan.nama_tagihan}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Nominal</span><span className="font-semibold text-primary-700">{formatRupiah(nominal)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Santri</span><span>{santri?.nama_lengkap}</span></div>
            </div>
            <div className="bg-amber-50 rounded-lg px-3 py-2 text-xs text-amber-700">
              Simulasi — klik "Tandai Lunas" untuk mengkonfirmasi pembayaran VA.
            </div>
          </div>
          <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
            <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600">Tutup</button>
            <button onClick={handleVaKonfirmasi} className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium">
              Tandai Lunas
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Success ───────────────────────────────────────────────────────────
  if (phase === 'success') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6 flex flex-col items-center gap-4 text-center">
          <CheckCircle className="w-14 h-14 text-green-500" />
          <div>
            <p className="font-semibold text-gray-900 text-lg">Pembayaran Berhasil!</p>
            <p className="text-sm text-gray-500 mt-1">{formatRupiah(savedNominal)} untuk {tagihan.nama_tagihan}</p>
          </div>
          <div className="w-full bg-gray-50 rounded-xl p-3 text-sm text-left space-y-1">
            <div className="flex justify-between"><span className="text-gray-500">No. Kwitansi</span><span className="font-mono font-medium">KWT-{String(kwitansiNo).padStart(4,'0')}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Santri</span><span>{santri?.nama_lengkap}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Metode</span><span>{metode}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Tanggal</span><span>{tanggal}</span></div>
          </div>
          <div className="flex gap-2 w-full">
            <button onClick={handleCetak}
              className="flex-1 flex items-center justify-center gap-2 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
              <Printer className="w-4 h-4" /> Cetak Kwitansi
            </button>
            <button onClick={onSuccess} className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium">
              Selesai
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Form ──────────────────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Catat Pembayaran</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div className="bg-gray-50 rounded-xl p-3 text-sm">
            <p className="font-medium text-gray-900">{santri?.nama_lengkap ?? '-'}</p>
            <p className="text-gray-500">{tagihan.nama_tagihan}</p>
            <div className="flex gap-4 mt-1">
              <span className="text-gray-500">Nominal: <span className="text-gray-900 font-medium">{formatRupiah(tagihan.nominal)}</span></span>
              <span className="text-gray-500">Sisa: <span className="text-red-600 font-medium">{formatRupiah(sisa)}</span></span>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Nominal Bayar</label>
            <input type="number" value={nominal} min={1} max={sisa}
              onChange={e => setNominal(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Metode Pembayaran</label>
            <select value={metode} onChange={e => setMetode(e.target.value as Metode)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
              <option value="Tunai">Tunai</option>
              <option value="Transfer">Transfer</option>
              <option value="Wallet">Wallet</option>
              <option value="QRIS">QRIS</option>
              <option value="VA">Virtual Account (Simulasi)</option>
            </select>
          </div>

          {metode === 'VA' && (
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1">Bank</label>
              <div className="flex gap-2 flex-wrap">
                {BANK_VA.map(b => (
                  <button key={b.kode} onClick={() => setBankKode(b.kode)}
                    className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                      bankKode === b.kode ? 'border-primary-500 bg-primary-50 text-primary-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}>
                    {b.nama}
                  </button>
                ))}
              </div>
            </div>
          )}

          {metode === 'Wallet' && walletSantri && (
            <div className="bg-blue-50 rounded-xl px-3 py-2 text-sm">
              Saldo wallet: <span className="font-semibold text-blue-700">{formatRupiah(walletSantri.saldo)}</span>
              {walletSantri.saldo < nominal && <p className="text-red-600 text-xs mt-0.5">Saldo tidak mencukupi</p>}
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Tanggal</label>
            <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Keterangan (opsional)</label>
            <input type="text" value={keterangan} onChange={e => setKet(e.target.value)}
              placeholder="Mis: Bayar tunai di teller"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Batal</button>
          <button onClick={handleSimpan} className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700">
            {metode === 'VA' ? 'Buat VA' : 'Simpan'}
          </button>
        </div>
      </div>
    </div>
  )
}
