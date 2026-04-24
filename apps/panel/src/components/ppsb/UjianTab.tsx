import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { db, formatTanggalPendek } from '@shared/index'
import type { Pendaftaran, HasilUjian } from '@shared/types'

interface Props {
  pend: Pendaftaran
  hasilUjian: HasilUjian | undefined
  onTick: () => void
  onClose: () => void
}

export function UjianTab({ pend, hasilUjian, onTick, onClose }: Props) {
  const [showFinalkanDialog, setShowFinalkanDialog] = useState(false)
  const [showTidakHadirDialog, setShowTidakHadirDialog] = useState(false)

  const penguji = hasilUjian?.penguji_id
    ? db.staf.find(s => s.id === hasilUjian.penguji_id)
    : undefined

  const ranking = hasilUjian?.status === 'FINAL'
    ? db.kelulusan.find(k => k.pendaftaran_id === pend.id)?.ranking
    : undefined

  // Count total finalized peserta for ranking context
  const totalFinal = db.hasilUjian.filter(h => h.status === 'FINAL').length

  function finalkan() {
    if (!hasilUjian) return
    hasilUjian.status = 'FINAL'
    pend.status = 'UJIAN_SELESAI'
    setShowFinalkanDialog(false)
    onTick()
  }

  function tandaiTidakHadir() {
    pend.status = 'TIDAK_LULUS'
    setShowTidakHadirDialog(false)
    onClose()
  }

  if (!hasilUjian) {
    return (
      <div className="text-center py-10 space-y-3">
        <p className="text-sm text-gray-400">Nilai belum diinput oleh penguji.</p>
        {pend.status === 'UJIAN_DIJADWALKAN' && (
          <button
            onClick={() => setShowTidakHadirDialog(true)}
            className="text-sm border border-red-300 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
            Tandai Tidak Hadir
          </button>
        )}
        {showTidakHadirDialog && <TidakHadirDialog onConfirm={tandaiTidakHadir} onCancel={() => setShowTidakHadirDialog(false)} />}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header badge status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <p className="text-sm text-gray-500">Status Nilai:</p>
          {hasilUjian.status === 'DRAFT' || !hasilUjian.status ? (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Draft</span>
          ) : (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Final</span>
          )}
        </div>
        {penguji && (
          <p className="text-xs text-gray-400">Penguji: {penguji.nama}</p>
        )}
      </div>

      {/* Nilai grid */}
      <div className="grid grid-cols-2 gap-3">
        <ScoreCard label="Nilai Akademik (40%)" value={hasilUjian.nilai_akademik} />
        <ScoreCard label="Baca Quran (40%)" value={hasilUjian.nilai_membaca_quran} />
        <ScoreCard label="Wawancara (20%)" value={hasilUjian.nilai_wawancara} />
        <ScoreCard label="Nilai Akhir" value={hasilUjian.nilai_akhir} highlight />
      </div>

      {/* Tanggal ujian */}
      <p className="text-xs text-gray-400 text-center">
        Diujikan pada {formatTanggalPendek(hasilUjian.tanggal_ujian)}
      </p>

      {/* Ranking (hanya jika FINAL) */}
      {hasilUjian.status === 'FINAL' && ranking != null && (
        <div className="bg-primary-50 rounded-xl px-4 py-3 text-center">
          <p className="text-xs text-primary-600">Peringkat</p>
          <p className="text-xl font-bold text-primary-700">#{ranking} <span className="text-sm font-normal">dari {totalFinal} peserta</span></p>
        </div>
      )}

      {/* Finalkan button (DRAFT) */}
      {(!hasilUjian.status || hasilUjian.status === 'DRAFT') && (
        <button
          onClick={() => setShowFinalkanDialog(true)}
          className="w-full bg-primary-600 text-white text-sm font-semibold py-2 rounded-xl hover:bg-primary-700 transition-colors">
          Finalkan & Umumkan
        </button>
      )}

      {/* Tidak Hadir button */}
      {pend.status === 'UJIAN_DIJADWALKAN' && (
        <button
          onClick={() => setShowTidakHadirDialog(true)}
          className="w-full border border-red-300 text-red-600 text-sm font-medium py-2 rounded-xl hover:bg-red-50 transition-colors">
          Tandai Tidak Hadir
        </button>
      )}

      {/* Finalkan dialog */}
      {showFinalkanDialog && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="font-bold text-gray-900 mb-2">Finalkan Nilai?</h3>
            <p className="text-sm text-gray-600 mb-4">
              Nilai akan dikunci dan tidak bisa diubah. Lanjutkan?
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowFinalkanDialog(false)}
                className="text-sm px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={finalkan}
                className="text-sm px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">Ya, Finalkan</button>
            </div>
          </div>
        </div>
      )}

      {/* Tidak Hadir dialog */}
      {showTidakHadirDialog && (
        <TidakHadirDialog onConfirm={tandaiTidakHadir} onCancel={() => setShowTidakHadirDialog(false)} />
      )}
    </div>
  )
}

function ScoreCard({ label, value, highlight }: { label: string; value?: number; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-4 text-center ${highlight ? 'bg-primary-50' : 'bg-gray-50'}`}>
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${highlight ? 'text-primary-700' : 'text-gray-900'}`}>
        {value ?? '-'}
      </p>
    </div>
  )
}

function TidakHadirDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl">
        <div className="flex items-center gap-3 mb-3">
          <AlertTriangle className="w-6 h-6 text-red-500 shrink-0" />
          <h3 className="font-bold text-gray-900">Tandai Tidak Hadir?</h3>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Status pendaftar akan berubah menjadi <strong>Tidak Lulus</strong>. Tindakan ini tidak bisa dibatalkan.
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={onCancel}
            className="text-sm px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
          <button onClick={onConfirm}
            className="text-sm px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Ya, Tidak Hadir</button>
        </div>
      </div>
    </div>
  )
}
