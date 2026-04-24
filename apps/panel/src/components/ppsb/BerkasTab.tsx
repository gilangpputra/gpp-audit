import { useState } from 'react'
import { FileText, CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react'
import { db } from '@shared/index'
import type { Pendaftaran, DokumenPendaftaran, SessionStaf } from '@shared/types'
import { WaIcon } from './WaIcon'

interface Props {
  pend: Pendaftaran
  dokumen: DokumenPendaftaran[]
  session: SessionStaf | null
  noHpOrtu: string
  onTick: () => void
  onClose: () => void
}

export function BerkasTab({ pend, dokumen, session, noHpOrtu, onTick, onClose }: Props) {
  const [previewDokId, setPreviewDokId] = useState<string | null>(null)
  const [catatanInput, setCatatanInput] = useState<Record<string, string>>({})
  const [diskualifikasiDokId, setDiskualifikasiDokId] = useState<string | null>(null)

  const previewDok = previewDokId ? dokumen.find(d => d.id === previewDokId) : null
  const rejectedDoks = dokumen.filter(d => d.status === 'REJECTED')

  function approveDok(dokId: string) {
    const dok = db.dokumenPendaftaran.find(d => d.id === dokId)
    if (!dok) return
    dok.status = 'APPROVED'
    dok.reviewed_by = session?.user?.id ?? 'staf-004'
    dok.reviewed_at = new Date().toISOString()
    const all = db.dokumenPendaftaran.filter(d => d.pendaftaran_id === pend.id)
    if (all.every(d => d.status === 'APPROVED')) pend.status = 'DOKUMEN_LENGKAP'
    onTick()
  }

  function rejectDok(dokId: string) {
    const dok = db.dokumenPendaftaran.find(d => d.id === dokId)
    if (!dok) return
    dok.status = 'REJECTED'
    dok.catatan_reviewer = catatanInput[dokId] ?? ''
    dok.reviewed_by = session?.user?.id ?? 'staf-004'
    dok.reviewed_at = new Date().toISOString()
    pend.status = 'DOKUMEN_KURANG'
    onTick()
  }

  function diskualifikasiDok(dokId: string) {
    const dok = db.dokumenPendaftaran.find(d => d.id === dokId)
    if (!dok) return
    dok.status = 'REJECTED'
    dok.catatan_reviewer = catatanInput[dokId] ?? ''
    dok.reviewed_by = session?.user?.id ?? 'staf-004'
    dok.reviewed_at = new Date().toISOString()
    pend.status = 'TIDAK_LULUS'
    onTick()
    onClose()
  }

  function resetDok(dokId: string) {
    const dok = db.dokumenPendaftaran.find(d => d.id === dokId)
    if (!dok) return
    dok.status = 'PENDING'
    dok.catatan_reviewer = undefined
    dok.reviewed_by = undefined
    dok.reviewed_at = undefined
    pend.status = 'SUBMITTED'
    onTick()
  }

  function waRejectedTemplate() {
    const names = rejectedDoks.map(d => `"${d.nama_dokumen}" (${d.catatan_reviewer ?? 'perlu diperbaiki'})`).join(', ')
    const template = `Assalamu'alaikum, kami dari panitia PPSB Pesantren Madinatunnajah. Dokumen pendaftaran putra/putri Bapak/Ibu perlu diperbaiki: ${names}. Mohon login ke portal untuk upload ulang.`
    const hp = noHpOrtu.replace(/^0/, '')
    window.open(`https://wa.me/62${hp}?text=${encodeURIComponent(template)}`, '_blank')
  }

  if (dokumen.length === 0) {
    return <p className="text-sm text-gray-400 text-center py-8">Belum ada dokumen diupload.</p>
  }

  return (
    <div className="flex gap-4 h-full">
      {/* List */}
      <div className={`space-y-2 ${previewDok ? 'w-1/2' : 'w-full'}`}>
        {dokumen.map(dok => (
          <div
            key={dok.id}
            className={`p-3 rounded-xl border transition-colors ${previewDokId === dok.id ? 'border-primary-300 bg-primary-50' : 'border-transparent bg-gray-50'}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={() => setPreviewDokId(previewDokId === dok.id ? null : dok.id)}
                className="flex items-center gap-2 min-w-0 flex-1 text-left hover:text-primary-700"
              >
                <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                <span className="text-sm font-medium text-gray-900 truncate">{dok.nama_dokumen}</span>
              </button>
              <DokBadge status={dok.status} />
            </div>

            {/* Actions per status */}
            {dok.status === 'PENDING' && (
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Catatan (wajib untuk tolak)"
                  value={catatanInput[dok.id] ?? ''}
                  onChange={e => setCatatanInput(s => ({ ...s, [dok.id]: e.target.value }))}
                  className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary-400"
                />
                <div className="flex gap-1.5 flex-wrap">
                  <button onClick={() => approveDok(dok.id)}
                    className="text-xs bg-green-600 text-white font-medium px-2.5 py-1 rounded-lg hover:bg-green-700 transition-colors">
                    Terima
                  </button>
                  <button
                    onClick={() => rejectDok(dok.id)}
                    disabled={!catatanInput[dok.id]?.trim()}
                    className="text-xs border border-orange-400 text-orange-600 font-medium px-2.5 py-1 rounded-lg hover:bg-orange-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                    Tolak & Revisi
                  </button>
                  <button
                    onClick={() => setDiskualifikasiDokId(dok.id)}
                    disabled={!catatanInput[dok.id]?.trim()}
                    className="text-xs border border-red-400 text-red-600 font-medium px-2.5 py-1 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                    Diskualifikasi
                  </button>
                </div>
              </div>
            )}

            {dok.status === 'APPROVED' && (
              <button onClick={() => resetDok(dok.id)}
                className="text-xs border border-gray-300 text-gray-500 px-2 py-0.5 rounded-md hover:bg-gray-100 transition-colors">
                Reset ke Pending
              </button>
            )}

            {dok.status === 'REJECTED' && dok.catatan_reviewer && (
              <p className="text-xs text-red-500 mt-1">Catatan: {dok.catatan_reviewer}</p>
            )}
          </div>
        ))}

        {/* WA kontekstual */}
        {rejectedDoks.length > 0 && (
          <button onClick={waRejectedTemplate}
            className="flex items-center gap-2 text-xs border border-green-400 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-50 transition-colors mt-1">
            <WaIcon /> Hubungi re: Dokumen Ditolak
          </button>
        )}
      </div>

      {/* Preview panel */}
      {previewDok && (
        <div className="w-1/2 bg-gray-100 rounded-xl flex flex-col items-center justify-center gap-3 p-4 border border-gray-200">
          <FileText className="w-16 h-16 text-gray-300" />
          <p className="text-sm font-medium text-gray-600 text-center">{previewDok.nama_dokumen}</p>
          <p className="text-xs text-gray-400 text-center">Preview dokumen tersedia setelah integrasi storage</p>
        </div>
      )}

      {/* Diskualifikasi confirm dialog */}
      {diskualifikasiDokId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-6 h-6 text-red-500 shrink-0" />
              <h3 className="font-bold text-gray-900">Diskualifikasi Pendaftar?</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Dokumen akan ditolak dan status pendaftar berubah menjadi <strong>Tidak Lulus</strong>. Tindakan ini tidak bisa dibatalkan.
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setDiskualifikasiDokId(null)}
                className="text-sm px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                Batal
              </button>
              <button onClick={() => diskualifikasiDok(diskualifikasiDokId)}
                className="text-sm px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                Ya, Diskualifikasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function DokBadge({ status }: { status: string }) {
  if (status === 'APPROVED') return (
    <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full shrink-0">
      <CheckCircle2 className="w-3.5 h-3.5" /> Diterima
    </span>
  )
  if (status === 'REJECTED') return (
    <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full shrink-0">
      <XCircle className="w-3.5 h-3.5" /> Ditolak
    </span>
  )
  return (
    <span className="flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full shrink-0">
      <Clock className="w-3.5 h-3.5" /> Pending
    </span>
  )
}

