import { useState } from 'react'
import { useAuthKaryawan } from '../../store/authKaryawanStore'
import { db } from '@shared/index'
import { generateId, persistDb } from '@shared/index'
import type { DokumenKaryawan } from '@shared/types'
import { Upload, FileText, CheckCircle, Clock, XCircle } from 'lucide-react'

const JENIS_DOKUMEN = ['KTP', 'NPWP', 'IJAZAH', 'SK_PENGANGKATAN', 'SK_KONTRAK', 'SERTIFIKAT', 'KARTU_KELUARGA', 'FOTO_FORMAL']

export function DokumenKaryawanPage() {
  const { session } = useAuthKaryawan()
  const [dokumen, setDokumen] = useState(() =>
    db.dokumenKaryawan.filter(d => d.karyawanId === session?.karyawan.id)
  )
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ jenisDokumen: JENIS_DOKUMEN[0], namaFile: '' })

  const kar = session?.karyawan
  if (!kar) return null

  function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!form.namaFile.trim() || !kar) return
    const now = new Date().toISOString()
    const baru: DokumenKaryawan = {
      id: generateId('dok-kar'),
      karyawanId: kar.id,
      jenisDokumen: form.jenisDokumen,
      namaFile: form.namaFile,
      status: 'MENUNGGU',
      uploadedAt: now,
    }
    db.dokumenKaryawan.push(baru)
    persistDb()
    setDokumen(db.dokumenKaryawan.filter(d => d.karyawanId === kar!.id))
    setShowForm(false)
    setForm({ jenisDokumen: JENIS_DOKUMEN[0], namaFile: '' })
  }

  const statusIcon = {
    MENUNGGU: <Clock className="w-4 h-4 text-amber-500" />,
    TERVERIFIKASI: <CheckCircle className="w-4 h-4 text-green-500" />,
    DITOLAK: <XCircle className="w-4 h-4 text-red-500" />,
  }
  const statusLabel = {
    MENUNGGU: 'Menunggu Verifikasi',
    TERVERIFIKASI: 'Terverifikasi',
    DITOLAK: 'Ditolak',
  }
  const statusColor = {
    MENUNGGU: 'bg-amber-50 border-amber-200',
    TERVERIFIKASI: 'bg-green-50 border-green-200',
    DITOLAK: 'bg-red-50 border-red-200',
  }

  const summary = {
    total: dokumen.length,
    verified: dokumen.filter(d => d.status === 'TERVERIFIKASI').length,
    pending: dokumen.filter(d => d.status === 'MENUNGGU').length,
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Dokumen Saya</h1>
          <p className="text-sm text-gray-500 mt-0.5">Upload dan pantau status dokumen kamu</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800"
        >
          <Upload className="w-4 h-4" /> Upload Dokumen
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total', value: summary.total, color: 'text-gray-900' },
          { label: 'Terverifikasi', value: summary.verified, color: 'text-green-600' },
          { label: 'Menunggu', value: summary.pending, color: 'text-amber-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-3 text-center">
            <p className="text-xs text-gray-400">{s.label}</p>
            <p className={`text-xl font-bold mt-0.5 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Daftar Dokumen */}
      <div className="space-y-3">
        {dokumen.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Belum ada dokumen yang diupload</p>
          </div>
        )}
        {dokumen.map(d => (
          <div
            key={d.id}
            className={`rounded-xl border p-4 ${statusColor[d.status]}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-gray-800 text-sm">{d.jenisDokumen}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{d.namaFile}</p>
                  <p className="text-xs text-gray-400 mt-1">Upload: {d.uploadedAt.slice(0, 10)}</p>
                  {d.catatan && (
                    <p className="text-xs text-red-600 mt-1">Catatan HRD: {d.catatan}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {statusIcon[d.status]}
                <span className="text-xs font-medium text-gray-700">{statusLabel[d.status]}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Upload */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Dokumen Baru</h2>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Jenis Dokumen</label>
                <select
                  value={form.jenisDokumen}
                  onChange={e => setForm(f => ({ ...f, jenisDokumen: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {JENIS_DOKUMEN.map(j => <option key={j} value={j}>{j}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Nama File</label>
                <input
                  value={form.namaFile}
                  onChange={e => setForm(f => ({ ...f, namaFile: e.target.value }))}
                  placeholder="contoh: KTP_Nama.pdf"
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <p className="text-xs text-gray-400 bg-gray-50 rounded p-2">
                Simulasi upload — file tidak benar-benar dikirim. Dokumen akan masuk antrian verifikasi HRD.
              </p>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">
                  Batal
                </button>
                <button type="submit"
                  className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800">
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
