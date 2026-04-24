import { useState, useEffect } from 'react'
import {
  ChevronLeft, Loader2, CheckCircle2, XCircle, Clock,
  ExternalLink, ChevronRight, ChevronDown, MessageSquare,
  ZoomIn, ZoomOut, Maximize2, FileWarning
} from 'lucide-react'
import { getPendaftaran, updateDokumenStatus, updateStatus } from '../../lib/ppsbApi'
import type { PendaftaranDetail } from '../../lib/ppsbApi'

interface Props {
  pendaftaranId: string
  onBack: () => void
  onSuccess: () => void
  nextStudentId?: string
  onNext?: (id: string) => void
}

export function VerificationReviewView({ pendaftaranId, onBack, onSuccess, nextStudentId, onNext }: Props) {
  const [data, setData] = useState<PendaftaranDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedDokId, setSelectedDokId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [rejectNote, setRejectNote] = useState('')
  const [showRejectNote, setShowRejectNote] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await getPendaftaran(pendaftaranId)
      setData(res.data)
      if (res.data.dokumen.length > 0 && !selectedDokId) {
        setSelectedDokId(res.data.dokumen[0].id)
      }
      setZoom(1)
      setOffset({ x: 0, y: 0 })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat detail')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [pendaftaranId])

  const selectedDok = data?.dokumen.find(d => d.id === selectedDokId)

  async function handleVerify(status: 'DITERIMA' | 'DITOLAK', note?: string) {
    if (!selectedDokId) return
    setActionLoading(selectedDokId)
    try {
      await updateDokumenStatus(selectedDokId, status, note)
      await load()
      setShowRejectNote(false)
      setRejectNote('')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal update status')
    } finally {
      setActionLoading(null)
    }
  }

  // --- DRAG LOGIC ---
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom <= 1) return
    setIsDragging(true)
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y })
  }

  const handleMouseUp = () => setIsDragging(false)

  async function handleCompleteVerification() {
    if (!data) return
    setLoading(true)
    try {
      // Check if all approved
      const allApproved = data.dokumen.every(d => d.status === 'DITERIMA')
      const targetStatus = allApproved ? 'LULUS_ADMINISTRASI' : 'DOKUMEN_KURANG'
      
      await updateStatus(data.id, targetStatus)
      onSuccess()
      
      if (nextStudentId && onNext) {
        onNext(nextStudentId)
      } else {
        onBack()
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal menyelesaikan verifikasi')
      setLoading(false)
    }
  }

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        <p className="text-gray-500 animate-pulse">Memuat data pendaftar...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex flex-col items-center gap-3">
        <p>{error}</p>
        <button onClick={() => void load()} className="text-sm font-semibold underline">Coba Lagi</button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
      {/* Header Overlay */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h2 className="font-bold text-gray-900 text-lg leading-tight">{data?.calonSantri?.nama}</h2>
            <p className="text-xs text-gray-400 font-mono mt-0.5">{data?.nomorPendaftaran ?? 'NO-REG-PENDING'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCompleteVerification}
            disabled={loading}
            className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary-700 transition-all shadow-md active:scale-95 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            Selesai & {nextStudentId ? 'Lanjut Siswa Berikut' : 'Kembali'}
            {nextStudentId && <ChevronRight className="w-4 h-4 ml-1" />}
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: Document Selection */}
        <div className="w-80 border-r border-gray-100 flex flex-col bg-gray-50/50">
          <div className="p-4 border-b border-gray-100 bg-white">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Daftar Dokumen</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {data?.dokumen.map(dok => (
              <button
                key={dok.id}
                onClick={() => setSelectedDokId(dok.id)}
                className={`w-full flex items-start gap-3 p-3 rounded-xl transition-all text-left ${
                  selectedDokId === dok.id 
                    ? 'bg-white shadow-sm border border-primary-100 ring-1 ring-primary-100' 
                    : 'hover:bg-white/60 border border-transparent'
                }`}
              >
                <div className="mt-0.5">
                  {dok.status === 'DITERIMA' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                  {dok.status === 'DITOLAK' && <XCircle className="w-4 h-4 text-red-500" />}
                  {dok.status === 'MENUNGGU' && <Clock className="w-4 h-4 text-amber-500" />}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold truncate ${selectedDokId === dok.id ? 'text-primary-700' : 'text-gray-700'}`}>
                    {dok.tipe.replace(/_/g, ' ')}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Diupload pada {new Date(dok.createdAt).toLocaleDateString('id-ID')}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Document Preview & Action */}
        <div className="flex-1 flex flex-col relative bg-gray-100">
          {selectedDok ? (
            <>
              {/* Preview Area */}
              <div className="flex-1 p-6 flex flex-col relative">
                <div className="flex-1 bg-white rounded-2xl shadow-inner overflow-hidden border border-gray-200 relative">
                  {selectedDok.url ? (
                    (() => {
                      const url = selectedDok.url.toLowerCase()
                      if (url.endsWith('.pdf')) {
                        return <iframe src={selectedDok.url} className="w-full h-full border-none" title="PDF Preview" />
                      }
                      if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].some(ext => url.endsWith(ext))) {
                        return (
                          <div 
                            className="w-full h-full overflow-hidden flex items-center justify-center bg-checkered p-10 cursor-grab active:cursor-grabbing select-none"
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                          >
                            <img 
                              src={selectedDok.url} 
                              alt="Preview" 
                              className="max-sm:w-full transition-transform duration-200 shadow-2xl rounded-lg origin-center pointer-events-none"
                              style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}
                            />
                          </div>
                        )
                      }
                      return (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 bg-gray-50 p-8 text-center gap-4">
                          <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center shadow-inner">
                            <FileWarning className="w-10 h-10 text-gray-400" />
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 leading-tight">Format file tidak mendukung preview langsung</p>
                            <p className="text-sm mt-1">Dokumen harus didownload untuk dapat dilihat oleh petugas.</p>
                          </div>
                          <a 
                            href={selectedDok.url} 
                            download 
                            className="flex items-center gap-2 bg-white text-gray-700 px-6 py-2.5 rounded-2xl font-bold border border-gray-200 shadow-sm hover:shadow-md transition-all active:scale-95"
                          >
                            <ExternalLink className="w-4 h-4" /> Download Dokumen
                          </a>
                        </div>
                      )
                    })()
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-3">
                      <XCircle className="w-12 h-12 opacity-20" />
                      <p>Dokumen tidak ditemukan atau belum diupload.</p>
                    </div>
                  )}
                </div>

                </div>

              {/* Floating Action Bar - Fixed relative to the right panel */}
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/95 backdrop-blur-md px-6 py-4 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-white z-[60] animate-in fade-in slide-in-from-bottom-4 duration-300 min-w-max">
                <button
                  onClick={() => void handleVerify('DITERIMA')}
                  disabled={actionLoading === selectedDok.id}
                  className="flex items-center gap-2 bg-green-600 text-white px-6 py-2.5 rounded-2xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100 active:scale-95 disabled:opacity-50"
                >
                  {actionLoading === selectedDok.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                  Terima
                </button>
                <button
                  onClick={() => setShowRejectNote(!showRejectNote)}
                  disabled={actionLoading === selectedDok.id}
                  className="flex items-center gap-2 bg-red-50 text-red-600 px-6 py-2.5 rounded-2xl font-bold hover:bg-red-100 transition-all border border-red-100 shadow-sm active:scale-95 disabled:opacity-50"
                >
                  <XCircle className="w-5 h-5" />
                  Tolak
                </button>
                
                <div className="w-px h-8 bg-gray-200 mx-1" />
                
                {/* Zoom Controls (Images only) */}
                {['.jpg', '.jpeg', '.png', '.webp', '.gif'].some(ext => selectedDok.url?.toLowerCase().endsWith(ext)) && (
                  <div className="flex items-center gap-1">
                    <button onClick={() => setZoom(z => Math.max(0.5, z - 0.5))} className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-500" title="Zoom Out"><ZoomOut className="w-5 h-5" /></button>
                    <button onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }) }} className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-500" title="Reset Zoom"><Maximize2 className="w-5 h-5" /></button>
                    <button onClick={() => setZoom(z => Math.min(4, z + 0.5))} className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-500" title="Zoom In"><ZoomIn className="w-5 h-5" /></button>
                    <div className="w-px h-8 bg-gray-200 mx-1" />
                  </div>
                )}

                <a 
                  href={selectedDok.url ?? '#'} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-3 bg-gray-100 text-gray-600 rounded-2xl hover:bg-gray-200 transition-colors"
                  title="Buka di Tab Baru"
                >
                  <ExternalLink className="w-5 h-5" />
                </a>
              </div>

              {/* Reject Note Modal-like logic inside */}
              {showRejectNote && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center p-6 z-[70] transition-all animate-in fade-in">
                  <div className="bg-white w-full max-w-md p-6 rounded-3xl shadow-2xl border border-gray-100">
                    <div className="flex items-center gap-3 text-red-600 mb-4">
                      <MessageSquare className="w-6 h-6" />
                      <h4 className="font-bold text-lg text-gray-900">Alasan Penolakan</h4>
                    </div>
                    <textarea
                      value={rejectNote}
                      onChange={e => setRejectNote(e.target.value)}
                      placeholder="Contoh: Lampiran tidak terbaca, mohon upload ulang..."
                      className="w-full h-32 p-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-500 focus:outline-none text-sm"
                      autoFocus
                    />
                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => setShowRejectNote(false)}
                        className="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200"
                      >
                        Batal
                      </button>
                      <button
                        onClick={() => void handleVerify('DITOLAK', rejectNote)}
                        disabled={!rejectNote.trim() || actionLoading === selectedDok.id}
                        className="flex-[2] py-3 bg-red-600 text-white font-bold rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-200 disabled:opacity-50"
                      >
                        Konfirmasi Tolak
                      </button>
                    </div>
                  </div>
                </div>
              )}
              </>
            ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 bg-white">
              Pilih dokumen untuk melihat preview.
            </div>
          )}
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400 uppercase tracking-widest font-bold">
        <div className="flex gap-6">
          <span>Siswa: <span className="text-gray-600">{data?.calonSantri?.nama}</span></span>
          <span>Daftar via: <span className="text-gray-600">{data?.lembagaId}</span></span>
        </div>
        <div>
          Status Sekarang: <span className="text-primary-600">{data?.status}</span>
        </div>
      </div>
    </div>
  )
}
