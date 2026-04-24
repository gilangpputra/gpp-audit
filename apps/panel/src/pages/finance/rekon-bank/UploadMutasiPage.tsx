import { useState, useRef } from 'react'
import { Upload, FileText, Info, CheckCircle } from 'lucide-react'
import { db } from '@shared/index'
import type { MutasiBank } from '@shared/types'

type ColMapping = { tanggal: string; keterangan: string; debit: string; kredit: string }

const FORMAT_MAP: Record<string, string> = {
  BCA: 'BCA Internet Banking (Kolom: Tanggal, Keterangan, Cabang, Nominal, Saldo)',
  BSI: 'BSI Mobile (Kolom: Tgl, Transaksi, Debet, Kredit, Saldo)',
  Mandiri: 'Mandiri Online (Kolom: Tanggal, Deskripsi, Nominal, D/K, Saldo)',
  BNI: 'BNI Mobile (Kolom: Tanggal, Mutasi, Debit, Kredit, Saldo)',
  Umum: 'Format umum — mapping manual diperlukan',
}

function detectFormat(headers: string): string {
  const h = headers.toLowerCase()
  if (h.includes('cabang')) return 'BCA'
  if (h.includes('bsi') || h.includes('transaksi')) return 'BSI'
  if (h.includes('d/k')) return 'Mandiri'
  if (h.includes('mutasi')) return 'BNI'
  return 'Umum'
}

const DEMO_HEADERS = ['Tanggal_Mutasi', 'Ref_No', 'Uraian', 'Jumlah_Debet', 'Jumlah_Kredit', 'Saldo']
const EMPTY_MAPPING: ColMapping = { tanggal: '', keterangan: '', debit: '', kredit: '' }

export function UploadMutasiPage() {
  const [previewData, setPreviewData] = useState<MutasiBank[] | null>(null)
  const [detectedFormat, setDetectedFormat] = useState<string | null>(null)
  const [isDragging, setIsDragging]   = useState(false)
  const [fileName, setFileName]       = useState('')
  const [csvHeaders, setCsvHeaders]   = useState<string[]>([])
  const [mapping, setMapping]         = useState<ColMapping>(EMPTY_MAPPING)
  const [mappingConfirmed, setMappingConfirmed] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleFile(file: File) {
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = e => {
      const text = (e.target?.result as string) ?? ''
      const lines = text.split('\n').filter(Boolean)
      const headers = lines[0]?.split(',').map(h => h.trim().replace(/"/g, '')) ?? DEMO_HEADERS
      const fmt = detectFormat(lines[0] ?? '')
      setCsvHeaders(headers.length > 1 ? headers : DEMO_HEADERS)
      setDetectedFormat(fmt)
      setMapping(EMPTY_MAPPING)
      setMappingConfirmed(false)
      setPreviewData(db.mutasiBankDummy.slice(0, 10))
    }
    reader.readAsText(file)
  }

  function useDemoData() {
    setFileName('mutasi_demo_maret_2026.csv')
    setDetectedFormat('BSI')
    setCsvHeaders([])
    setMappingConfirmed(false)
    setPreviewData(db.mutasiBankDummy)
  }

  function isMappingComplete() {
    return !!(mapping.tanggal && mapping.keterangan && mapping.debit && mapping.kredit)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file?.name.endsWith('.csv')) handleFile(file)
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Upload Mutasi Bank</h2>
        <p className="text-xs text-gray-500 mt-0.5">Import mutasi rekening bank untuk rekonsiliasi</p>
      </div>

      {/* Demo banner */}
      <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm text-amber-700 flex items-center gap-2">
        <Info className="w-4 h-4 shrink-0" />
        Demo — parsing CSV disimulasikan. Integrasi bank real tersedia setelah koneksi backend (Bobi).
      </div>

      {!previewData ? (
        <div className="space-y-4">
          {/* Drag & Drop area */}
          <div
            onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-colors
              ${isDragging ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
            <Upload className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-600">Drag & drop file CSV mutasi bank di sini</p>
            <p className="text-xs text-gray-400 mt-1">atau klik untuk memilih file</p>
            <input ref={fileRef} type="file" accept=".csv" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
          </div>

          {/* Format detection info */}
          <div className="bg-white border border-gray-100 rounded-2xl p-4">
            <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Format yang didukung (auto-deteksi)</p>
            <div className="space-y-2">
              {Object.entries(FORMAT_MAP).map(([bank, desc]) => (
                <div key={bank} className="flex items-start gap-2 text-sm">
                  <span className="font-medium text-gray-700 w-16 shrink-0">{bank}</span>
                  <span className="text-gray-500 text-xs">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <button onClick={useDemoData}
              className="flex items-center gap-2 px-4 py-2 text-sm border border-primary-200 text-primary-700 bg-primary-50 rounded-xl hover:bg-primary-100">
              <FileText className="w-4 h-4" /> Gunakan Data Contoh (10 mutasi BSI)
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Upload info */}
          <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
            <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
            <div>
              <p className="text-sm font-medium text-green-800">{fileName}</p>
              <p className="text-xs text-green-600">Format terdeteksi: <strong>{detectedFormat}</strong> · {previewData.length} baris dimuat
                {detectedFormat === 'Umum' && ' · Mapping manual diperlukan'}
              </p>
            </div>
            <button onClick={() => { setPreviewData(null); setFileName(''); setDetectedFormat(null) }}
              className="ml-auto text-xs text-gray-500 hover:text-gray-700 border border-gray-200 px-3 py-1 rounded-lg">
              Ganti File
            </button>
          </div>

          {detectedFormat === 'Umum' && !mappingConfirmed && (
            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-4">
              <div className="flex items-start gap-2 text-sm text-amber-700">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Format tidak dikenali otomatis. Petakan kolom CSV ke field yang sesuai, lalu klik Konfirmasi.</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(['tanggal','keterangan','debit','kredit'] as const).map(field => (
                  <div key={field}>
                    <label className="block text-xs font-medium text-gray-600 mb-1 capitalize">{field}</label>
                    <select
                      value={mapping[field]}
                      onChange={e => setMapping(m => ({ ...m, [field]: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
                      <option value="">— pilih kolom —</option>
                      {csvHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>
                ))}
              </div>
              <div className="text-xs text-gray-400 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                Demo — parsing CSV disimulasikan. Data yang disimpan tetap dari db.mutasiBankDummy.
              </div>
              <button
                onClick={() => setMappingConfirmed(true)}
                disabled={!isMappingComplete()}
                className="w-full py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed">
                Konfirmasi &amp; Import
              </button>
            </div>
          )}

          {/* Preview table */}
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-700">Preview Data ({previewData.length} baris)</p>
              <a href="/finance?section=rekon-bank&sub=matching"
                onClick={e => { e.preventDefault(); window.history.pushState({}, '', '/finance?section=rekon-bank&sub=matching'); window.dispatchEvent(new PopStateEvent('popstate')) }}
                className="text-sm bg-primary-600 text-white px-4 py-1.5 rounded-lg hover:bg-primary-700">
                Lanjut ke Matching →
              </a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
                  <tr>
                    <th className="px-3 py-2 text-left">Tanggal</th>
                    <th className="px-3 py-2 text-left">Deskripsi</th>
                    <th className="px-3 py-2 text-right">Nominal</th>
                    <th className="px-3 py-2 text-center">Tipe</th>
                    <th className="px-3 py-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {previewData.map(row => (
                    <tr key={row.id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 text-gray-600">{row.tanggal}</td>
                      <td className="px-3 py-2 text-gray-800 max-w-xs truncate">{row.deskripsi}</td>
                      <td className={`px-3 py-2 text-right tabular-nums font-medium ${row.tipe === 'Kredit' ? 'text-green-700' : 'text-red-600'}`}>
                        {row.tipe === 'Kredit' ? '+' : '-'}{row.nominal.toLocaleString('id-ID')}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.tipe === 'Kredit' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                          {row.tipe}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                          ${row.matchStatus === 'matched' ? 'bg-green-100 text-green-700' :
                            row.matchStatus === 'exception' ? 'bg-red-100 text-red-600' :
                            'bg-gray-100 text-gray-500'}`}>
                          {row.matchStatus === 'matched' ? 'Cocok' : row.matchStatus === 'exception' ? 'Exception' : 'Belum Cocok'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
