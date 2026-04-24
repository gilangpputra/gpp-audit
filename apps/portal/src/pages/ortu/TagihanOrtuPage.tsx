import { useState, useMemo } from 'react'
import { db, formatRupiah, formatTanggal, generateId, persistDb } from '@shared/index'
import { useAuthOrtu } from '../../store/authOrtuStore'
import type { MetodePembayaranPG } from '@shared/types'
import { CreditCard, Upload, Eye, X } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  UNPAID:  'bg-red-100 text-red-700',
  OVERDUE: 'bg-red-200 text-red-800',
  PARTIAL: 'bg-yellow-100 text-yellow-700',
  PAID:    'bg-green-100 text-green-700',
  WAIVED:  'bg-gray-100 text-gray-500',
}

type ModalState = {
  open: boolean
  tagihanId: string
  tab: 'transfer' | 'virtual'
  instruksiShown: boolean
}
const CLOSED: ModalState = { open: false, tagihanId: '', tab: 'transfer', instruksiShown: false }

export function TagihanOrtuPage() {
  const { session } = useAuthOrtu()
  const [activeSantriId, setActiveSantriId] = useState(session!.akun.santriIds[0] ?? '')
  const [filterStatus, setFilterStatus]     = useState('')
  const [bayarModal, setBayarModal]         = useState<ModalState>(CLOSED)
  const [metode, setMetode]                 = useState<MetodePembayaranPG>('VA_BCA')
  const [refresh, setRefresh]               = useState(0)

  const santriList   = session!.akun.santriIds.map(id => db.masterSantri.find(s => s.id === id)).filter(Boolean)
  const metodePGList = db.metodePembayaranPG.filter(m => m.isAktif)
  const selectedMtd  = metodePGList.find(m => m.kode === metode)
  const siteConf     = db.siteConfig[0]

  const tagihanList = useMemo(() => {
    let items = db.tagihan.filter(t => t.santri_id === activeSantriId)
    if (filterStatus) items = items.filter(t => t.status === filterStatus)
    return items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  }, [activeSantriId, filterStatus, refresh])

  const tagihanBayar = useMemo(
    () => db.tagihan.find(t => t.id === bayarModal.tagihanId),
    [bayarModal.tagihanId],
  )

  function selectMetode(kode: MetodePembayaranPG) {
    setMetode(kode)
    setBayarModal(s => ({ ...s, instruksiShown: false }))
  }

  function kirimBukti() {
    const idx = db.tagihan.findIndex(t => t.id === bayarModal.tagihanId)
    if (idx >= 0) {
      db.tagihan[idx].buktiTransfer = {
        status: 'menunggu_konfirmasi',
        fileDummy: `bukti_${Date.now()}.jpg`,
        nominalDiterima: db.tagihan[idx].nominal,
      }
      // TIDAK push pembayaran — belum terverifikasi teller
      // TIDAK ubah status tagihan — tetap UNPAID
    }
    persistDb()
    setBayarModal(CLOSED)
    setRefresh(r => r + 1)
  }

  function simulasiPGKonfirmasi() {
    const idx = db.tagihan.findIndex(t => t.id === bayarModal.tagihanId)
    if (idx < 0) return

    const tagihan          = db.tagihan[idx]
    const prevStatus       = tagihan.status
    const prevNominalDibayar = tagihan.nominal_dibayar
    const prevPembayaranLen  = db.pembayaran.length
    const prevJurnalLen      = db.jurnalAkuntansi.length

    try {
      tagihan.status          = 'PAID'
      tagihan.nominal_dibayar = tagihan.nominal
      const kreditMap: Record<string, string> = {
        SPP: '4001', UANG_PANGKAL: '4002', ASRAMA: '4003',
        FORMULIR: '4004', SERAGAM: '4004', BUKU: '4004', KEGIATAN: '4004',
      }
      db.pembayaran.push({
        id: generateId('pay'),
        tagihan_id: tagihan.id,
        nominal: tagihan.nominal,
        metode: 'TRANSFER_MANUAL',
        referensi: `portal_ortu_${Date.now()}`,
        created_at: new Date().toISOString(),
      })
      db.jurnalAkuntansi.push({
        id: generateId('jrn'),
        tanggal: new Date().toISOString().slice(0, 10),
        keterangan: `Bayar Online Portal - ${tagihan.nama_tagihan}`,
        debit: '1002',
        kredit: kreditMap[tagihan.tipe] ?? '4004',
        nominal: tagihan.nominal,
        refId: tagihan.id,
        refType: 'pembayaran_tagihan',
      })
      persistDb()
      setBayarModal(CLOSED)
      setRefresh(r => r + 1)
    } catch (_err) {
      tagihan.status          = prevStatus
      tagihan.nominal_dibayar = prevNominalDibayar
      db.pembayaran.length    = prevPembayaranLen
      db.jurnalAkuntansi.length = prevJurnalLen
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tagihan</h1>
        {santriList.length > 1 && (
          <select value={activeSantriId} onChange={e => setActiveSantriId(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
            {santriList.map(s => s && <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
          </select>
        )}
      </div>

      <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
        <option value="">Semua Status</option>
        {['UNPAID', 'PARTIAL', 'PAID', 'OVERDUE', 'WAIVED'].map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      <div className="space-y-3">
        {tagihanList.map(t => (
          <div key={t.id} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-gray-900">{t.nama_tagihan}</p>
                <p className="text-sm text-gray-500 mt-0.5">Jatuh tempo: {formatTanggal(t.jatuh_tempo)}</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[t.status] ?? 'bg-gray-100 text-gray-500'}`}>{t.status}</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <p className="text-xl font-bold text-gray-900">{formatRupiah(t.nominal)}</p>
                {t.nominal_dibayar > 0 && t.nominal_dibayar < t.nominal && (
                  <p className="text-xs text-gray-500">Sudah dibayar: {formatRupiah(t.nominal_dibayar)}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {(t.status === 'UNPAID' || t.status === 'OVERDUE' || t.status === 'PARTIAL') &&
                  t.buktiTransfer?.status !== 'menunggu_konfirmasi' && (
                  <button
                    onClick={() => setBayarModal({ open: true, tagihanId: t.id, tab: 'transfer', instruksiShown: false })}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700">
                    <CreditCard className="w-3.5 h-3.5" /> Bayar Tagihan
                  </button>
                )}
                {t.buktiTransfer?.status === 'menunggu_konfirmasi' && (
                  <span className="text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded">
                    Bukti dikirim — menunggu verifikasi teller
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        {tagihanList.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
            Tidak ada tagihan untuk ditampilkan
          </div>
        )}
      </div>

      {/* Unified payment modal */}
      {bayarModal.open && tagihanBayar && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="flex items-start justify-between px-5 py-4 border-b border-gray-100">
              <div>
                <h2 className="font-semibold text-gray-900">Bayar Tagihan</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {tagihanBayar.nama_tagihan} —{' '}
                  <span className="font-bold text-gray-900">{formatRupiah(tagihanBayar.nominal)}</span>
                </p>
              </div>
              <button onClick={() => setBayarModal(CLOSED)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-100">
              {(['transfer', 'virtual'] as const).map(tab => (
                <button key={tab}
                  onClick={() => setBayarModal(s => ({ ...s, tab, instruksiShown: false }))}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    bayarModal.tab === tab
                      ? 'border-b-2 border-primary-600 text-primary-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}>
                  {tab === 'transfer' ? 'Transfer Manual' : 'VA / QRIS'}
                </button>
              ))}
            </div>

            <div className="px-5 py-4 space-y-4 overflow-y-auto">
              {/* ── Tab Transfer Manual ── */}
              {bayarModal.tab === 'transfer' ? (
                <>
                  <div>
                    <p className="text-xs font-semibold text-gray-700 mb-2">Rekening Tujuan</p>
                    {siteConf?.rekeningBank?.length ? (
                      <div className="space-y-2">
                        {siteConf.rekeningBank.map(rek => (
                          <div key={rek.noRekening}
                            className={`flex items-center gap-3 p-3 rounded-xl border ${rek.isUtama ? 'border-primary-200 bg-primary-50' : 'border-gray-100 bg-gray-50'}`}>
                            <div className="w-10 h-10 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0">
                              <span className="text-xs font-bold text-gray-700">{rek.bank}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-mono font-semibold text-gray-900">{rek.noRekening}</p>
                              <p className="text-xs text-gray-500 truncate">a.n. {rek.atasNama}</p>
                            </div>
                            {rek.isUtama && (
                              <span className="text-xs bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded shrink-0">Utama</span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 bg-gray-50 rounded-xl px-3 py-2">Hubungi Admin untuk info rekening</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-700 mb-2">Upload Bukti Transfer</p>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary-400 transition-colors cursor-pointer">
                      <Upload className="w-7 h-7 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Klik atau drag file ke sini</p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG, PDF — maks 2MB</p>
                    </div>
                  </div>
                  <button onClick={kirimBukti}
                    className="w-full py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700">
                    Kirim Bukti Transfer
                  </button>
                </>
              ) : (
                /* ── Tab VA / QRIS ── */
                <>
                  <div className="space-y-2">
                    {metodePGList.map(m => (
                      <label key={m.kode}
                        className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition-colors ${
                          metode === m.kode ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:bg-gray-50'
                        }`}>
                        <div className="flex items-center gap-2">
                          <input type="radio" checked={metode === m.kode}
                            onChange={() => selectMetode(m.kode as MetodePembayaranPG)} />
                          <span className="text-sm font-medium">{m.nama}</span>
                        </div>
                        <span className="text-xs bg-yellow-50 text-yellow-600 px-2 py-0.5 rounded">Simulasi</span>
                      </label>
                    ))}
                  </div>
                  {!bayarModal.instruksiShown ? (
                    <button onClick={() => setBayarModal(s => ({ ...s, instruksiShown: true }))}
                      className="w-full py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 flex items-center justify-center gap-2">
                      <Eye className="w-4 h-4" /> Lihat Instruksi Pembayaran
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm">
                        <p className="font-medium text-blue-900 mb-1">{selectedMtd?.nama}</p>
                        <p className="text-blue-700">{selectedMtd?.simulasiParams.instruksi}</p>
                        {selectedMtd?.simulasiParams.prefixNomor && (
                          <p className="font-mono text-blue-900 text-lg mt-2">
                            {selectedMtd.simulasiParams.prefixNomor}123456789
                          </p>
                        )}
                      </div>
                      <button onClick={simulasiPGKonfirmasi}
                        className="w-full py-2.5 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700">
                        ✓ Simulasi: Bank/PG Konfirmasi Pembayaran
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
