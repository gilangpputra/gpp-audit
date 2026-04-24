import { useState, useEffect } from 'react'
import { X, ChevronLeft, ChevronRight, AlertTriangle, Loader2 } from 'lucide-react'
import { db, generateId, formatTanggal, formatTanggalPendek } from '@shared/index'
import { useAuthPanel } from '../../store/authStore'
import { BerkasTab } from './BerkasTab'
import { UjianTab } from './UjianTab'
import { WaIcon } from './WaIcon'
import { getPendaftaran } from '../../lib/ppsbApi'
import type { PendaftaranDetail } from '../../lib/ppsbApi'

type Tab = 'profil' | 'berkas' | 'ujian' | 'progres'

const STATUS_BADGE: Record<string, string> = {
  DRAFT:                'bg-gray-100 text-gray-500',
  SUBMITTED:            'bg-blue-50 text-blue-600',
  VERIFIKASI_DOKUMEN:   'bg-yellow-50 text-yellow-600',
  LULUS_ADMINISTRASI:   'bg-teal-50 text-teal-600',
  TERJADWAL_UJIAN:      'bg-purple-50 text-purple-600',
  SELESAI_UJIAN:        'bg-blue-50 text-blue-700',
  LULUS:                'bg-green-100 text-green-700',
  TIDAK_LULUS:          'bg-red-50 text-red-600',
  MENUNGGU_KONFIRMASI:  'bg-orange-50 text-orange-600',
  DAFTAR_ULANG:         'bg-green-50 text-green-600',
  AKTIF:                'bg-primary-100 text-primary-700',
  DIBATALKAN:           'bg-gray-100 text-gray-400',
}

const STATUS_LABEL: Record<string, string> = {
  DRAFT:                'Draft',
  SUBMITTED:            'Terkirim',
  VERIFIKASI_DOKUMEN:   'Verifikasi Dok.',
  LULUS_ADMINISTRASI:   'Lulus Administrasi',
  TERJADWAL_UJIAN:      'Ujian Dijadwal',
  SELESAI_UJIAN:        'Ujian Selesai',
  LULUS:                'Lulus',
  TIDAK_LULUS:          'Tidak Lulus',
  MENUNGGU_KONFIRMASI:  'Menunggu Konfirmasi',
  DAFTAR_ULANG:         'Daftar Ulang',
  AKTIF:                'Aktif',
  DIBATALKAN:           'Dibatalkan',
}

const PROGRES_STEPS = [
  'SUBMITTED', 'VERIFIKASI_DOKUMEN', 'LULUS_ADMINISTRASI',
  'TERJADWAL_UJIAN', 'SELESAI_UJIAN', 'LULUS', 'DAFTAR_ULANG', 'AKTIF',
] as const
const PROGRES_LABEL: Record<string, string> = {
  SUBMITTED:           'Formulir Diterima',
  VERIFIKASI_DOKUMEN:  'Verifikasi Dokumen',
  LULUS_ADMINISTRASI:  'Lulus Administrasi',
  TERJADWAL_UJIAN:     'Ujian Dijadwalkan',
  SELESAI_UJIAN:       'Ujian Selesai',
  LULUS:               'Dinyatakan Lulus',
  DAFTAR_ULANG:        'Konfirmasi Daftar Ulang',
  AKTIF:               'Santri Aktif',
}

interface Props {
  pendaftaranIds: string[]
  selectedId: string
  onClose: () => void
  onChange: (id: string) => void
}

export function DetailPendaftarModal({ pendaftaranIds, selectedId, onClose, onChange }: Props) {
  const { session } = useAuthPanel()
  const [activeTab, setActiveTab] = useState<Tab>('profil')
  const [detail, setDetail] = useState<PendaftaranDetail | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [alasanTolak, setAlasanTolak] = useState('')
  const [showTolakDialog, setShowTolakDialog] = useState(false)
  const [showLuluskanDialog, setShowLuluskanDialog] = useState(false)

  useEffect(() => {
    setActiveTab('profil')
    setAlasanTolak('')
    setShowTolakDialog(false)
    setShowLuluskanDialog(false)
    setDetail(null)
    setDetailError('')
    setLoadingDetail(true)
    getPendaftaran(selectedId)
      .then(res => setDetail(res.data))
      .catch(err => setDetailError(err instanceof Error ? err.message : 'Gagal memuat detail'))
      .finally(() => setLoadingDetail(false))
  }, [selectedId])

  const currentIdx = pendaftaranIds.indexOf(selectedId)
  const hasPrev = currentIdx > 0
  const hasNext = currentIdx < pendaftaranIds.length - 1

  const cs = detail?.calonSantri
  const status = detail?.status ?? ''
  const lembaga = db.lembaga.find(l => l.id === detail?.lembagaId)
  const jalur = db.jalur.find(j => j.id === detail?.jalurId)
  const gelombang = db.gelombang.find(g => g.id === detail?.gelombangId)

  const inisial = cs?.nama.split(' ').map(w => w[0]).slice(0, 2).join('') ?? '?'
  const noHpOrtu = cs?.telepon ?? ''

  // TODO: mutations (tolak/lulus/berkas/ujian) still touch db.* — wire to API when PATCH endpoints are connected
  const mockPend = db.pendaftaran.find(p => p.id === selectedId)
  const mockDokumen = db.dokumenPendaftaran.filter(d => d.pendaftaran_id === selectedId)
  const mockHasilUjian = db.hasilUjian.find(h => h.pendaftaran_id === selectedId)

  function waUmum() {
    const namaOrtu = (cs?.dataOrtu as Record<string, string> | null)?.nama_ayah ?? 'Bapak/Ibu'
    const template = `Assalamu'alaikum Bapak/Ibu ${namaOrtu}, kami dari panitia PPSB Pesantren Madinatunnajah ingin menghubungi terkait pendaftaran putra/putri Bapak/Ibu ${cs?.nama ?? ''} dengan ID ${selectedId.slice(0, 8)}.`
    window.open(`https://wa.me/62${noHpOrtu.replace(/^0/, '')}?text=${encodeURIComponent(template)}`, '_blank')
  }

  function waLengkapiData() {
    const namaOrtu = (cs?.dataOrtu as Record<string, string> | null)?.nama_ayah ?? 'Bapak/Ibu'
    const template = `Assalamu'alaikum Bapak/Ibu ${namaOrtu}, kami dari panitia PPSB Pesantren Madinatunnajah. Mohon segera login ke portal untuk melengkapi data pendaftaran.`
    window.open(`https://wa.me/62${noHpOrtu.replace(/^0/, '')}?text=${encodeURIComponent(template)}`, '_blank')
  }

  // TODO: wire to PATCH /api/ppsb/pendaftaran/:id/status
  function tolakPendaftaran() {
    if (mockPend) {
      mockPend.status = 'TIDAK_LULUS'
      mockPend.catatan_panitia = alasanTolak
    }
    setShowTolakDialog(false)
    onClose()
  }

  // TODO: wire to PATCH /api/ppsb/pendaftaran/:id/status
  function luluskanSantri() {
    if (mockPend) {
      mockPend.status = 'LULUS'
      const sudahAda = db.kelulusan.find(k => k.pendaftaran_id === mockPend.id)
      if (!sudahAda) {
        const ranking = db.kelulusan.filter(k => k.status === 'LULUS').length + 1
        db.kelulusan.push({
          id: generateId('kelulus'),
          pendaftaran_id: mockPend.id,
          status: 'LULUS',
          ranking,
          is_override: false,
          diumumkan_at: new Date().toISOString(),
        })
      }
    }
    setShowLuluskanDialog(false)
    onClose()
  }

  const currentStepIdx = PROGRES_STEPS.indexOf(status as typeof PROGRES_STEPS[number])
  const canTolak = !['TIDAK_LULUS', 'AKTIF', 'DIBATALKAN'].includes(status)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="bg-white rounded-2xl w-full max-w-3xl h-[85vh] flex flex-col shadow-xl">

        {/* ── HEADER ── */}
        <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
              {loadingDetail
                ? <Loader2 className="w-5 h-5 animate-spin text-primary-400" />
                : <span className="text-primary-700 font-bold text-lg">{inisial}</span>}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-gray-900">{cs?.nama ?? '…'}</p>
                {status && (
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[status] ?? 'bg-gray-100 text-gray-500'}`}>
                    {STATUS_LABEL[status] ?? status}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 font-mono">{selectedId.slice(0, 12)}…</p>
              <p className="text-xs text-gray-400">{lembaga?.nama} · {jalur?.nama} · {gelombang?.nama}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-3">
            <button onClick={waUmum}
              className="flex items-center gap-1.5 text-xs border border-green-400 text-green-700 px-2.5 py-1.5 rounded-lg hover:bg-green-50 transition-colors">
              <WaIcon /> WhatsApp
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="flex border-b border-gray-100 px-6 shrink-0">
          {(['profil', 'berkas', 'ujian', 'progres'] as Tab[]).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`text-sm font-medium px-1 py-3 mr-6 border-b-2 transition-colors ${
                activeTab === tab ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              {tab === 'ujian' ? 'Ujian & Nilai' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* ── BODY ── */}
        <div className="flex-1 overflow-y-auto px-6 py-4">

          {loadingDetail ? (
            <div className="flex items-center justify-center py-16 gap-2 text-gray-400 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> Memuat detail...
            </div>
          ) : detailError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">{detailError}</div>
          ) : (
            <>
              {/* TAB: PROFIL */}
              {activeTab === 'profil' && (
                <div className="space-y-5">
                  {cs ? (
                    <>
                      <section>
                        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Biodata Santri</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <Field label="Nama Lengkap" value={cs.nama} wide />
                          <Field label="NIK" value={cs.nik ?? '-'} />
                          <Field label="Tanggal Lahir" value={cs.tanggalLahir ? formatTanggal(cs.tanggalLahir) : '-'} />
                          <Field label="Jenis Kelamin" value={cs.jenisKelamin === 'L' ? 'Laki-laki' : cs.jenisKelamin === 'P' ? 'Perempuan' : '-'} />
                          <Field label="Asal Sekolah" value={cs.asalSekolah ?? '-'} />
                          <Field label="Alamat" value={cs.alamat ?? '-'} wide />
                        </div>
                      </section>
                      <section>
                        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Kontak</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <Field label="Email" value={cs.email ?? '-'} />
                          <Field label="No. HP" value={cs.telepon ?? '-'} />
                        </div>
                        <button onClick={waLengkapiData}
                          className="flex items-center gap-1.5 mt-3 text-xs border border-green-400 text-green-700 px-2.5 py-1.5 rounded-lg hover:bg-green-50 transition-colors">
                          <WaIcon /> Minta Lengkapi Data
                        </button>
                      </section>
                      <section>
                        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Info Pendaftaran</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <Field label="Tanggal Daftar" value={detail?.createdAt ? formatTanggalPendek(detail.createdAt) : '-'} />
                          <Field label="Lembaga" value={lembaga?.nama ?? detail?.lembagaId ?? '-'} />
                          <Field label="Jalur" value={jalur?.nama ?? detail?.jalurId ?? '-'} />
                          <Field label="Gelombang" value={gelombang?.nama ?? detail?.gelombangId ?? '-'} />
                        </div>
                      </section>
                    </>
                  ) : (
                    <p className="text-sm text-gray-400">Data calon santri tidak tersedia.</p>
                  )}
                </div>
              )}

              {/* TAB: BERKAS — TODO: mutations still use db.* */}
              {activeTab === 'berkas' && mockPend && (
                <BerkasTab
                  pend={mockPend}
                  dokumen={mockDokumen}
                  session={session}
                  noHpOrtu={noHpOrtu}
                  onTick={() => {}}
                  onClose={onClose}
                />
              )}
              {activeTab === 'berkas' && !mockPend && (
                <p className="text-sm text-gray-400 py-8 text-center">Verifikasi berkas belum tersedia untuk pendaftar ini.</p>
              )}

              {/* TAB: UJIAN & NILAI — TODO: mutations still use db.* */}
              {activeTab === 'ujian' && mockPend && (
                <UjianTab
                  pend={mockPend}
                  hasilUjian={mockHasilUjian}
                  onTick={() => {}}
                  onClose={onClose}
                />
              )}
              {activeTab === 'ujian' && !mockPend && (
                <p className="text-sm text-gray-400 py-8 text-center">Data ujian belum tersedia untuk pendaftar ini.</p>
              )}

              {/* TAB: PROGRES */}
              {activeTab === 'progres' && (
                <div className="py-2 space-y-0">
                  {PROGRES_STEPS.map((step, idx) => {
                    const isDone = currentStepIdx > idx
                    const isCurrent = status === step
                    const isFail = status === 'TIDAK_LULUS' && step === 'LULUS'
                    const isLast = idx === PROGRES_STEPS.length - 1
                    return (
                      <div key={step} className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 ${
                            isFail ? 'bg-red-50 border-red-400'
                            : isDone ? 'bg-green-500 border-green-500'
                            : isCurrent ? 'bg-primary-600 border-primary-600'
                            : 'bg-white border-gray-200'
                          }`}>
                            {isFail ? <span className="text-red-400 text-xs font-bold">✕</span>
                              : isDone ? <span className="text-white text-xs font-bold">✓</span>
                              : isCurrent ? <div className="w-2.5 h-2.5 bg-white rounded-full" />
                              : null}
                          </div>
                          {!isLast && (
                            <div className={`w-0.5 h-8 mt-1 ${isDone ? 'bg-green-400' : 'border-l-2 border-dashed border-gray-200'}`} />
                          )}
                        </div>
                        <div className="pb-6">
                          <p className={`text-sm ${isCurrent ? 'font-bold text-gray-900' : isDone ? 'font-medium text-gray-700' : 'text-gray-400'}`}>
                            {isFail ? 'Tidak Lulus' : PROGRES_LABEL[step]}
                          </p>
                          {isCurrent && <p className="text-xs text-primary-600 mt-0.5">Status sekarang</p>}
                        </div>
                      </div>
                    )
                  })}

                  <div className="flex items-center justify-between pt-4 mt-2 border-t border-gray-100 gap-3">
                    <div className="flex-1">
                      {canTolak && (
                        <button onClick={() => setShowTolakDialog(true)}
                          className="text-sm font-medium text-red-600 border border-red-300 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
                          Tolak Pendaftaran
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => hasPrev && onChange(pendaftaranIds[currentIdx - 1])} disabled={!hasPrev}
                        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                        <ChevronLeft className="w-4 h-4" /> Prev
                      </button>
                      <span className="text-xs text-gray-400">{currentIdx + 1} / {pendaftaranIds.length}</span>
                      <button onClick={() => hasNext && onChange(pendaftaranIds[currentIdx + 1])} disabled={!hasNext}
                        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                        Next <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex-1 flex justify-end">
                      {status === 'SELESAI_UJIAN' && (
                        <button onClick={() => setShowLuluskanDialog(true)}
                          className="text-sm font-semibold bg-primary-600 text-white px-4 py-1.5 rounded-lg hover:bg-primary-700 transition-colors">
                          Luluskan Santri
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showTolakDialog && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-6 h-6 text-red-500 shrink-0" />
              <h3 className="font-bold text-gray-900">Tolak Pendaftaran?</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">Wajib isi alasan penolakan:</p>
            <textarea value={alasanTolak} onChange={e => setAlasanTolak(e.target.value)}
              placeholder="Alasan penolakan..." rows={3}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 mb-4 resize-none" />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowTolakDialog(false)}
                className="text-sm px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={tolakPendaftaran} disabled={!alasanTolak.trim()}
                className="text-sm px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed">
                Tolak
              </button>
            </div>
          </div>
        </div>
      )}

      {showLuluskanDialog && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="font-bold text-gray-900 mb-2">Luluskan Santri?</h3>
            <p className="text-sm text-gray-600 mb-4">
              <strong>{cs?.nama}</strong> akan dinyatakan lulus dan dimasukkan ke daftar kelulusan.
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowLuluskanDialog(false)}
                className="text-sm px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={luluskanSantri}
                className="text-sm px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">Ya, Luluskan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? 'col-span-2' : ''}>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value || '-'}</p>
    </div>
  )
}
