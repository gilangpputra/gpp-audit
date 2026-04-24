import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { LogOut, FileText, Clock, CheckCircle2, XCircle, AlertCircle, ChevronRight, User } from 'lucide-react'
import { useAuthPortal } from '../../store/authStore'
import { db, formatTanggalPendek, formatRupiah } from '@shared/index'

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  DRAFT:              { label: 'Draft',              color: 'text-gray-500 bg-gray-100',   icon: FileText },
  SUBMITTED:          { label: 'Terkirim',           color: 'text-blue-600 bg-blue-50',    icon: Clock },
  DOKUMEN_KURANG:     { label: 'Dokumen Kurang',     color: 'text-orange-600 bg-orange-50',icon: AlertCircle },
  DOKUMEN_LENGKAP:    { label: 'Dokumen Lengkap',    color: 'text-teal-600 bg-teal-50',    icon: CheckCircle2 },
  UJIAN_DIJADWALKAN:  { label: 'Ujian Dijadwalkan',  color: 'text-purple-600 bg-purple-50',icon: Clock },
  UJIAN_SELESAI:      { label: 'Ujian Selesai',      color: 'text-blue-600 bg-blue-50',    icon: CheckCircle2 },
  LULUS:              { label: 'Lulus',              color: 'text-green-700 bg-green-100', icon: CheckCircle2 },
  TIDAK_LULUS:        { label: 'Tidak Lulus',        color: 'text-red-600 bg-red-50',      icon: XCircle },
  DAFTAR_ULANG:       { label: 'Daftar Ulang',       color: 'text-green-700 bg-green-100', icon: CheckCircle2 },
  AKTIF:              { label: 'Santri Aktif',       color: 'text-green-700 bg-green-100', icon: CheckCircle2 },
}

export function StatusPage() {
  const navigate = useNavigate()
  const { session, logout } = useAuthPortal()
  const [, setTick] = useState(0)
  if (!session) return null

  // Ambil data pendaftaran milik akun ini
  const calon = db.calonSantri.find(c => c.akun_id === session.akun.id)
  const pend = calon ? db.pendaftaran.find(p => p.calon_santri_id === calon.id) : null
  const gelombang = pend ? db.gelombang.find(g => g.id === pend.gelombang_id) : null
  const lembaga = pend ? db.lembaga.find(l => l.id === pend.lembaga_id) : null
  const dokumen = pend ? db.dokumenPendaftaran.filter(d => d.pendaftaran_id === pend.id) : []
  const statusCfg = pend ? STATUS_CONFIG[pend.status] ?? STATUS_CONFIG['SUBMITTED'] : null

  function handleLogout() {
    logout()
    navigate('/masuk')
  }

  function handleKonfirmasiDaftarUlang() {
    if (!pend) return
    const idx = db.pendaftaran.findIndex(p => p.id === pend.id)
    if (idx !== -1) {
      db.pendaftaran[idx].status = 'AKTIF'
      setTick(t => t + 1)
    }
  }

  return (
    <div className="min-h-screen bg-sand-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">M</span>
            </div>
            <span className="font-semibold text-gray-900 text-sm">Portal Pendaftaran</span>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Greeting */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{session.akun.nama_lengkap}</p>
            <p className="text-xs text-gray-500">{session.akun.email}</p>
          </div>
        </div>

        {/* Status Pendaftaran */}
        {pend && statusCfg ? (
          <>
            {/* Status Card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Nomor Pendaftaran</p>
                  <p className="font-bold text-gray-900">{pend.nomor_pendaftaran}</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${statusCfg.color}`}>
                  <statusCfg.icon className="w-3.5 h-3.5" />
                  {statusCfg.label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-0.5">Lembaga</p>
                  <p className="font-semibold text-gray-900">{lembaga?.nama ?? '-'}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-0.5">Gelombang</p>
                  <p className="font-semibold text-gray-900">{gelombang?.nama ?? '-'}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-0.5">Tanggal Daftar</p>
                  <p className="font-semibold text-gray-900">{formatTanggalPendek(pend.tanggal_daftar)}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-0.5">Nama Calon Santri</p>
                  <p className="font-semibold text-gray-900 text-xs leading-tight">{calon?.nama_lengkap}</p>
                </div>
              </div>
            </div>

            {/* Status Dokumen */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Dokumen</h3>
              {dokumen.length === 0 ? (
                <p className="text-sm text-gray-500">Belum ada dokumen yang diupload.</p>
              ) : (
                <div className="space-y-2">
                  {dokumen.map(dok => (
                    <div key={dok.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <span className="text-sm text-gray-700">{dok.nama_dokumen}</span>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        dok.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                        dok.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-500'
                      }`}>
                        {dok.status === 'APPROVED' ? 'Diterima' : dok.status === 'REJECTED' ? 'Ditolak' : 'Menunggu'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Jika sudah DAFTAR_ULANG — CTA konfirmasi */}
            {pend.status === 'DAFTAR_ULANG' && (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-5">
                <h3 className="font-bold text-green-800 mb-1">Selamat! Anda Dinyatakan Lulus</h3>
                <p className="text-sm text-green-700 mb-4">Segera konfirmasi daftar ulang dan lakukan pembayaran uang pangkal sebelum batas waktu.</p>
                {(() => {
                  const jalur = db.jalur.find(j => j.id === pend.jalur_id)
                  return (
                    <div className="bg-white border border-green-200 rounded-xl p-3 mb-3">
                      <p className="text-sm font-semibold text-gray-900">Uang Pangkal: {formatRupiah(jalur?.biaya_uang_pangkal ?? 0)}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Harap dibayarkan setelah konfirmasi daftar ulang</p>
                    </div>
                  )
                })()}
                <button onClick={handleKonfirmasiDaftarUlang} className="w-full bg-green-700 text-white font-semibold py-2.5 rounded-xl hover:bg-green-800 transition-colors flex items-center justify-center gap-2">
                  Konfirmasi Daftar Ulang <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Jika sudah AKTIF */}
            {pend.status === 'AKTIF' && (
              <div className="bg-primary-50 border border-primary-200 rounded-2xl p-5">
                <h3 className="font-bold text-primary-800 mb-1">Selamat Datang di Pesantren Madinatunnajah!</h3>
                <p className="text-sm text-primary-700">Putra/putri Anda telah terdaftar sebagai santri aktif. NIS: <strong>{pend.nis}</strong></p>
              </div>
            )}
          </>
        ) : (
          /* Belum ada pendaftaran */
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
            <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-primary-400" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Belum Ada Pendaftaran</h3>
            <p className="text-sm text-gray-500 mb-5">Mulai isi formulir pendaftaran untuk putra/putri Anda.</p>
            <Link
              to="/daftar"
              className="inline-flex items-center gap-2 bg-primary-600 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-700 transition-colors"
            >
              Mulai Pendaftaran <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
