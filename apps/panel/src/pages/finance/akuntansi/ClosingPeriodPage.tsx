import { useState } from 'react'
import { CheckSquare, Square, Lock, AlertCircle, CheckCircle2 } from 'lucide-react'
import { db, formatTanggal, persistDb } from '@shared/index'
import { useAuthPanel } from '../../../store/authStore'

const CHECKLIST_ITEMS = [
  'Semua tagihan bulan ini sudah diverifikasi',
  'Semua jurnal Draft sudah di-Post atau dihapus',
  'Rekonsiliasi wallet harian sudah selesai',
  'Saldo kas sistem sudah diverifikasi dengan fisik',
]

export function ClosingPeriodPage() {
  const { session } = useAuthPanel()
  const [checked, setChecked] = useState<boolean[]>(CHECKLIST_ITEMS.map(() => false))
  const [confirming, setConfirming] = useState(false)
  const [closed, setClosed] = useState(false)

  const periode = db.periodeAkuntansi.find(p => p.status === 'Buka')
  const allChecked = checked.every(Boolean)

  function toggleItem(i: number) {
    setChecked(prev => prev.map((v, idx) => idx === i ? !v : v))
  }

  function handleClose() {
    if (!periode || !allChecked) return
    setConfirming(true)
  }

  function confirmClose() {
    if (!periode) return
    periode.status = 'Tutup'
    periode.closedAt = new Date().toISOString()
    periode.closedBy = session?.user?.id ?? 'staf-001'
    persistDb()
    setConfirming(false)
    setClosed(true)
  }

  if (closed) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <CheckCircle2 className="w-12 h-12 text-green-500" />
        <p className="text-lg font-bold text-gray-900">Periode Berhasil Ditutup</p>
        <p className="text-sm text-gray-500">Periode <span className="font-semibold">{periode?.nama}</span> telah ditutup.</p>
        <p className="text-xs text-gray-400">Kembali ke <span className="text-primary-600 cursor-pointer hover:underline" onClick={() => window.history.back()}>Daftar Periode</span></p>
      </div>
    )
  }

  if (!periode) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Lock className="w-10 h-10 text-gray-300" />
        <p className="font-semibold text-gray-600">Tidak ada periode aktif</p>
        <p className="text-sm text-gray-400">Semua periode sudah ditutup atau belum ada periode yang dibuka.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5 max-w-xl">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Tutup Periode Akuntansi</h2>
        <p className="text-xs text-gray-500 mt-0.5">Pastikan semua checklist terpenuhi sebelum menutup periode.</p>
      </div>

      {/* Info periode aktif */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
        <p className="text-sm font-semibold text-blue-800">{periode.nama}</p>
        <p className="text-xs text-blue-600 mt-0.5">
          {formatTanggal(periode.tanggalMulai)} — {formatTanggal(periode.tanggalSelesai)}
        </p>
      </div>

      {/* Checklist */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 space-y-3">
        <p className="text-sm font-semibold text-gray-700 mb-1">Checklist Penutupan</p>
        {CHECKLIST_ITEMS.map((item, i) => (
          <button
            key={i}
            onClick={() => toggleItem(i)}
            className="w-full flex items-center gap-3 text-left hover:bg-gray-50 rounded-lg px-2 py-2 transition-colors"
          >
            {checked[i]
              ? <CheckSquare className="w-5 h-5 text-green-500 shrink-0" />
              : <Square className="w-5 h-5 text-gray-300 shrink-0" />
            }
            <span className={`text-sm ${checked[i] ? 'text-gray-700 line-through' : 'text-gray-800'}`}>{item}</span>
          </button>
        ))}
      </div>

      {/* Warning jika belum semua */}
      {!allChecked && (
        <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Centang semua item di atas untuk mengaktifkan tombol tutup periode.</span>
        </div>
      )}

      {/* Tombol tutup */}
      <button
        onClick={handleClose}
        disabled={!allChecked}
        className="w-full flex items-center justify-center gap-2 bg-red-600 text-white font-semibold py-2.5 rounded-xl hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <Lock className="w-4 h-4" /> Tutup Periode
      </button>

      {/* Confirm dialog inline */}
      {confirming && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full space-y-4">
            <p className="font-semibold text-gray-900">Konfirmasi Penutupan</p>
            <p className="text-sm text-gray-600">
              Yakin ingin menutup periode <span className="font-semibold">{periode.nama}</span>?
              Tindakan ini <span className="text-red-600 font-medium">tidak dapat dibatalkan</span>.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirming(false)}
                className="flex-1 border border-gray-200 text-gray-600 font-medium py-2 rounded-xl hover:bg-gray-50 text-sm"
              >
                Batal
              </button>
              <button
                onClick={confirmClose}
                className="flex-1 bg-red-600 text-white font-semibold py-2 rounded-xl hover:bg-red-700 text-sm"
              >
                Ya, Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
