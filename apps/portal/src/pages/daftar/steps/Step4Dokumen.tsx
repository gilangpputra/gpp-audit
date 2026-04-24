import { FileText, X, CheckCircle2, AlertCircle } from 'lucide-react'
import type { UploadedDoc } from '../DaftarPage'

const DOKUMEN_WAJIB = ['Akta Kelahiran', 'Ijazah / SKHUN', 'Pas Foto 3x4', 'Kartu Keluarga']

interface Props {
  uploadedDocs: UploadedDoc[]
  setUploadedDocs: React.Dispatch<React.SetStateAction<UploadedDoc[]>>
  uploadingFor: string | null
  fileInputRef: React.RefObject<HTMLInputElement>
  triggerUpload: (nama: string) => void
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}

export function Step4Dokumen({ uploadedDocs, setUploadedDocs, fileInputRef, triggerUpload, handleFileChange }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500 mb-1">Upload minimal <strong>2 dokumen</strong>. Dokumen yang kurang dapat dilengkapi setelah pendaftaran terkirim.</p>
      <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleFileChange} />
      {DOKUMEN_WAJIB.map(nama => {
        const uploaded = uploadedDocs.find(d => d.nama === nama)
        return (
          <div key={nama} className={`border rounded-xl p-4 flex items-center justify-between gap-3 transition-colors ${uploaded ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {uploaded
                ? <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                : <FileText className="w-5 h-5 text-gray-400 shrink-0" />
              }
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900">{nama}</p>
                {uploaded
                  ? <p className="text-xs text-green-600 truncate">{uploaded.file_name} ({uploaded.size_kb} KB)</p>
                  : <p className="text-xs text-gray-400">PDF / JPG / PNG</p>
                }
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {uploaded && (
                <button onClick={() => setUploadedDocs(d => d.filter(x => x.nama !== nama))} className="text-gray-400 hover:text-red-500">
                  <X className="w-4 h-4" />
                </button>
              )}
              <button onClick={() => triggerUpload(nama)}
                className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${uploaded ? 'border border-gray-300 text-gray-600 hover:bg-gray-50' : 'bg-primary-600 text-white hover:bg-primary-700'}`}>
                {uploaded ? 'Ganti' : 'Upload'}
              </button>
            </div>
          </div>
        )
      })}
      {uploadedDocs.length < 2 && (
        <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> Upload minimal 2 dokumen untuk melanjutkan.
        </div>
      )}
    </div>
  )
}
