import { useState } from 'react'
import { X, FileText } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'

interface Props {
  tagihanId: string
  onSuccess: () => void
  onClose: () => void
}

export function KonfirmasiTransferModal({ tagihanId, onSuccess, onClose }: Props) {
  const tagihan = db.tagihan.find(t => t.id === tagihanId)!
  const santri   = db.masterSantri.find(s => s.id === tagihan.santri_id)

  const [nominalDiterima, setNominalDiterima] = useState(tagihan.nominal - tagihan.nominal_dibayar)
  const [showTolakInput, setShowTolakInput] = useState(false)
  const [catatanTolak, setCatatanTolak] = useState('')
  const [showCatatanError, setShowCatatanError] = useState(false)

  function handleKonfirmasi() {
    const idx = db.tagihan.findIndex(t => t.id === tagihanId)
    if (idx === -1) return

    const prevNominalDibayar = db.tagihan[idx].nominal_dibayar
    const prevStatus         = db.tagihan[idx].status
    const prevBuktiTransfer  = db.tagihan[idx].buktiTransfer
      ? { ...db.tagihan[idx].buktiTransfer! }
      : undefined
    const prevPembayaranLen  = db.pembayaran.length
    const prevJurnalLen      = db.jurnalAkuntansi.length

    try {
      db.tagihan[idx].nominal_dibayar = db.tagihan[idx].nominal
      db.tagihan[idx].status = 'PAID'
      if (db.tagihan[idx].buktiTransfer) {
        db.tagihan[idx].buktiTransfer!.status = 'dikonfirmasi'
        db.tagihan[idx].buktiTransfer!.nominalDiterima = nominalDiterima
        db.tagihan[idx].buktiTransfer!.dikonfirmasiOleh = 'staf-003'
        db.tagihan[idx].buktiTransfer!.dikonfirmasiAt = new Date().toISOString()
      }
      const piutangKredit = tagihan.tipe === 'UANG_PANGKAL' ? '1102' : '1101'
      db.pembayaran.push({
        id: generateId('pay'),
        tagihan_id: tagihanId,
        nominal: nominalDiterima,
        metode: 'TRANSFER_MANUAL',
        verified_by: 'staf-003',
        created_at: new Date().toISOString(),
      })
      db.jurnalAkuntansi.push({
        id: generateId('jurnal'),
        tanggal: new Date().toISOString().slice(0, 10),
        keterangan: `Konfirmasi transfer ${tagihan.nama_tagihan}`,
        debit: '1002',
        kredit: piutangKredit,
        nominal: nominalDiterima,
        refId: tagihanId,
        refType: 'pembayaran_tagihan',
      })
      persistDb()
      onSuccess()
    } catch (_err) {
      db.tagihan[idx].nominal_dibayar = prevNominalDibayar
      db.tagihan[idx].status          = prevStatus
      db.tagihan[idx].buktiTransfer   = prevBuktiTransfer
      db.pembayaran.length            = prevPembayaranLen
      db.jurnalAkuntansi.length       = prevJurnalLen
    }
  }

  function handleTolak() {
    if (!catatanTolak.trim()) { setShowCatatanError(true); return }
    setShowCatatanError(false)
    const idx = db.tagihan.findIndex(t => t.id === tagihanId)
    if (idx === -1) return

    const prevStatus        = db.tagihan[idx].status
    const prevBuktiTransfer = db.tagihan[idx].buktiTransfer
      ? { ...db.tagihan[idx].buktiTransfer! }
      : undefined

    try {
      db.tagihan[idx].status = 'UNPAID'
      if (db.tagihan[idx].buktiTransfer) {
        db.tagihan[idx].buktiTransfer!.status = 'ditolak'
        db.tagihan[idx].buktiTransfer!.catatanTolak = catatanTolak
      }
      persistDb()
      onSuccess()
    } catch (_err) {
      db.tagihan[idx].status        = prevStatus
      db.tagihan[idx].buktiTransfer = prevBuktiTransfer
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Konfirmasi Transfer</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <div className="flex gap-0 min-h-[280px]">
          {/* Panel kiri */}
          <div className="flex-1 p-5 border-r border-gray-100 space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Informasi Tagihan</p>
            <div className="space-y-2 text-sm">
              <div><span className="text-gray-500">Santri:</span> <span className="font-medium">{santri?.nama_lengkap}</span></div>
              <div><span className="text-gray-500">NIS:</span> <span>{santri?.nis}</span></div>
              <div><span className="text-gray-500">Tagihan:</span> <span className="font-medium">{tagihan.nama_tagihan}</span></div>
              <div><span className="text-gray-500">Nominal:</span> <span className="font-semibold text-gray-900">{formatRupiah(tagihan.nominal)}</span></div>
              <div><span className="text-gray-500">Jatuh Tempo:</span> <span>{tagihan.jatuh_tempo}</span></div>
              {tagihan.buktiTransfer?.fileDummy && (
                <div className="flex items-center gap-2 text-primary-600">
                  <FileText className="w-4 h-4" />
                  <span className="text-xs">{tagihan.buktiTransfer.fileDummy}</span>
                </div>
              )}
            </div>
          </div>

          {/* Panel kanan — preview dummy */}
          <div className="flex-1 p-5 flex flex-col items-center justify-center bg-gray-50 rounded-br-2xl">
            <div className="w-24 h-24 bg-gray-200 rounded-xl flex items-center justify-center mb-3">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-sm text-gray-500 text-center">Preview tersedia setelah integrasi storage</p>
            <p className="text-xs text-gray-400 mt-1 text-center">{tagihan.buktiTransfer?.fileDummy ?? 'Tidak ada file'}</p>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-gray-100 space-y-3">
          {!showTolakInput ? (
            <>
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-gray-700 shrink-0">Nominal Diterima</label>
                <input
                  type="number"
                  value={nominalDiterima}
                  onChange={e => setNominalDiterima(Number(e.target.value))}
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Batal</button>
                <button onClick={() => setShowTolakInput(true)} className="flex-1 py-2 rounded-xl border border-red-200 text-red-600 text-sm hover:bg-red-50">Tolak</button>
                <button onClick={handleKonfirmasi} className="flex-1 py-2 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700">Konfirmasi</button>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="text-sm font-medium text-red-700 block mb-1">Alasan Penolakan</label>
                <input
                  type="text"
                  value={catatanTolak}
                  onChange={e => { setCatatanTolak(e.target.value); setShowCatatanError(false) }}
                  placeholder="Mis: Nominal tidak sesuai, bukti tidak valid"
                  className={`w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 ${showCatatanError ? 'border-red-400' : 'border-red-200'}`}
                />
                {showCatatanError && <p className="text-xs text-red-500 mt-1">Catatan penolakan wajib diisi.</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowTolakInput(false)} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Kembali</button>
                <button onClick={handleTolak} className="flex-1 py-2 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700">Tolak Transfer</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
