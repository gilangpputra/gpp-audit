import { useState, useEffect, useRef } from 'react'
import {
  Upload, FileText, Image, Trash2, Loader2, Eye, Download,
  FileUp, FolderOpen, CheckCircle, XCircle, Clock
} from 'lucide-react'
import { uploadDokumenPendukung, listDokumenPendukung, deleteDokumenPendukung } from '../../lib/ppsbApi'
import type { DokumenPendukungItem } from '../../lib/ppsbApi'

const KATEGORI_OPTIONS = [
  { value: 'SK_KELULUSAN', label: 'SK Kelulusan' },
  { value: 'RAPOR', label: 'Rapor' },
  { value: 'AKTA_KELAHIRAN', label: 'Akta Kelahiran' },
  { value: 'KARTU_KELUARGA', label: 'Kartu Keluarga' },
  { value: 'KTP_ORANGTUA', label: 'KTP Orang Tua' },
  { value: 'FOTO_SANTRI', label: 'Foto Santri' },
  { value: 'SURAT_REKOMENDASI', label: 'Surat Rekomendasi' },
  { value: 'LAINNYA', label: 'Lainnya' },
]

const STATUS_CONFIG: Record<string, { label: string; className: string; icon: React.ElementType }> = {
  MENUNGGU:      { label: 'Menunggu',    className: 'bg-amber-50 text-amber-700 border-amber-200',   icon: Clock },
  DITERIMA:      { label: 'Diterima',   className: 'bg-green-50 text-green-700 border-green-200',   icon: CheckCircle },
  DITOLAK:       { label: 'Ditolak',    className: 'bg-red-50 text-red-700 border-red-200',         icon: XCircle },
  DISKUALIFIKASI:{ label: 'Diskualifikasi', className: 'bg-gray-50 text-gray-600 border-gray-200',  icon: XCircle },
}

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

function isImage(url: string) {
  return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url)
}

export function DokumenPage() {
  const [rows, setRows] = useState<DokumenPendukungItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterKategori, setFilterKategori] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  // Upload state
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploadKategori, setUploadKategori] = useState('')
  const [uploadKeterangan, setUploadKeterangan] = useState('')
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Preview state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await listDokumenPendukung({ kategori: filterKategori || undefined, status: filterStatus || undefined })
      setRows(res.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat dokumen')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [filterKategori, filterStatus])

  function openUpload() {
    setUploadKategori('')
    setUploadKeterangan('')
    setUploadFile(null)
    setUploadError('')
    setShowUploadModal(true)
  }

  function handleFileSelect(file: File) {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowed.includes(file.type)) {
      setUploadError('File harus berupa PDF atau gambar (JPG, PNG, WEBP)')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Ukuran file maksimal 10MB')
      return
    }
    setUploadFile(file)
    setUploadError('')
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFileSelect(file)
  }

  async function handleUpload() {
    if (!uploadKategori) { setUploadError('Pilih kategori dokumen'); return }
    if (!uploadFile) { setUploadError('Pilih file untuk diunggah'); return }
    setUploading(true)
    setUploadError('')
    try {
      await uploadDokumenPendukung({
        file: uploadFile,
        kategori: uploadKategori,
        keterangan: uploadKeterangan,
      })
      setShowUploadModal(false)
      await load()
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'Gagal mengunggah')
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus dokumen ini?')) return
    setDeletingId(id)
    try {
      await deleteDokumenPendukung(id)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menghapus')
    } finally {
      setDeletingId(null)
    }
  }

  const filtered = rows.filter(r => {
    if (filterKategori && r.kategori !== filterKategori) return false
    if (filterStatus && r.status !== filterStatus) return false
    return true
  })

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dokumen Pendukung</h1>
          <p className="text-sm text-gray-500">{rows.length} dokumen tersimpan</p>
        </div>
        <button onClick={openUpload}
          className="flex items-center gap-1.5 text-sm bg-primary-600 text-white rounded-lg px-3 py-2 hover:bg-primary-700">
          <Upload className="w-4 h-4" /> Upload Dokumen
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2">{error}</div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select value={filterKategori} onChange={e => setFilterKategori(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Kategori</option>
          {KATEGORI_OPTIONS.map(k => (
            <option key={k.value} value={k.value}>{k.label}</option>
          ))}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Status</option>
          <option value="MENUNGGU">Menunggu</option>
          <option value="DITERIMA">Diterima</option>
          <option value="DITOLAK">Ditolak</option>
          <option value="DISKUALIFIKASI">Diskualifikasi</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-gray-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Memuat...
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
            <FolderOpen className="w-10 h-10 opacity-30" />
            <p className="text-sm">Belum ada dokumen yang diunggah.</p>
            <button onClick={openUpload}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              Upload dokumen pertama
            </button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Dokumen</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Kategori</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Keterangan</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Status</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Diunggah</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(r => {
                const statusCfg = STATUS_CONFIG[r.status] ?? STATUS_CONFIG['MENUNGGU']
                const StatusIcon = statusCfg.icon
                const isImg = r.url ? isImage(r.url) : false
                return (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isImg ? 'bg-blue-50 text-blue-500' : 'bg-red-50 text-red-500'
                        }`}>
                          {isImg ? <Image className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-xs leading-tight">
                            {r.namaFile ?? r.kategori}
                          </p>
                          {r.ukuranFile && (
                            <p className="text-[10px] text-gray-400 mt-0.5">{formatBytes(r.ukuranFile)}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-gray-600">
                        {KATEGORI_OPTIONS.find(k => k.value === r.kategori)?.label ?? r.kategori}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 max-w-[180px] truncate hidden md:table-cell">
                      {r.keterangan ?? '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${statusCfg.className}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusCfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 hidden lg:table-cell">
                      {new Date(r.createdAt).toLocaleDateString('id-ID', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 justify-end">
                        {r.url && (
                          <>
                            <button onClick={() => setPreviewUrl(r.url!)}
                              className="p-1 text-gray-400 hover:text-primary-600" title="Pratinjau">
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <a href={r.url} download target="_blank" rel="noreferrer"
                              className="p-1 text-gray-400 hover:text-primary-600" title="Unduh">
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          </>
                        )}
                        <button onClick={() => handleDelete(r.id)} disabled={deletingId === r.id}
                          className="p-1 text-gray-400 hover:text-red-600 disabled:opacity-50" title="Hapus">
                          {deletingId === r.id
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <Trash2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Upload Dokumen</h2>
              <button onClick={() => setShowUploadModal(false)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
            </div>
            <div className="px-6 py-4 space-y-4">
              {uploadError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">{uploadError}</div>
              )}

              {/* Kategori */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kategori Dokumen *</label>
                <select value={uploadKategori} onChange={e => setUploadKategori(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option value="">-- Pilih Kategori --</option>
                  {KATEGORI_OPTIONS.map(k => (
                    <option key={k.value} value={k.value}>{k.label}</option>
                  ))}
                </select>
              </div>

              {/* Keterangan */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
                <input value={uploadKeterangan} onChange={e => setUploadKeterangan(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Keterangan tambahan (opsional)" />
              </div>

              {/* Drop zone */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">File *</label>
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                    dragOver
                      ? 'border-primary-400 bg-primary-50'
                      : uploadFile
                        ? 'border-green-400 bg-green-50'
                        : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                  }`}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.gif"
                    className="hidden"
                    onChange={e => { if (e.target.files?.[0]) handleFileSelect(e.target.files[0]) }}
                  />
                  {uploadFile ? (
                    <div className="flex flex-col items-center gap-1.5">
                      {uploadFile.type === 'application/pdf'
                        ? <FileText className="w-8 h-8 text-green-500" />
                        : <Image className="w-8 h-8 text-green-500" />}
                      <p className="text-sm font-medium text-green-700">{uploadFile.name}</p>
                      <p className="text-xs text-green-500">{formatBytes(uploadFile.size)}</p>
                      <button
                        onClick={e => { e.stopPropagation(); setUploadFile(null) }}
                        className="text-xs text-gray-400 hover:text-red-500 mt-1">
                        Ganti file
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <FileUp className="w-8 h-8 text-gray-300" />
                      <div>
                        <p className="text-sm text-gray-500">Seret file ke sini atau <span className="text-primary-600 font-medium">pilih file</span></p>
                        <p className="text-xs text-gray-400 mt-0.5">PDF, JPG, PNG, WEBP • Maks. 10 MB</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowUploadModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg">Batal</button>
              <button onClick={handleUpload} disabled={uploading}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center gap-1.5">
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                {uploading ? 'Mengunggah...' : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewUrl && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={() => setPreviewUrl(null)}>
          <div className="max-w-3xl w-full max-h-[85vh] rounded-xl overflow-hidden shadow-2xl"
            onClick={e => e.stopPropagation()}>
            <div className="bg-gray-900 flex items-center justify-between px-4 py-2">
              <span className="text-white text-sm font-medium">Pratinjau Dokumen</span>
              <div className="flex items-center gap-2">
                <a href={previewUrl} download target="_blank" rel="noreferrer"
                  className="text-gray-300 hover:text-white">
                  <Download className="w-4 h-4" />
                </a>
                <button onClick={() => setPreviewUrl(null)} className="text-gray-300 hover:text-white text-lg leading-none">&times;</button>
              </div>
            </div>
            {isImage(previewUrl) ? (
              <img src={previewUrl} alt="preview" className="w-full h-auto max-h-[calc(85vh-40px)] object-contain bg-gray-50" />
            ) : (
              <iframe src={previewUrl} className="w-full h-[75vh] bg-white" title="PDF Preview" />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
