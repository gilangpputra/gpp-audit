import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import { useAuthPanel } from '../../../store/authStore'
import type { StatusPengumumanCMS } from '@shared/types'

export function FormPengumumanPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const session = useAuthPanel(s => s.session)
  const { createPengumuman, updatePengumuman, submitPengumumanForApproval } = useCmsStore()

  const existing = isEdit ? db.pengumumanCMS.find(p => p.id === id) : null

  const [judul, setJudul] = useState(existing?.judul || '')
  const [konten, setKonten] = useState(existing?.konten || '')
  const [targetAudiens, setTargetAudiens] = useState<'umum' | 'santri' | 'orang_tua'>(existing?.target_audiens || 'umum')
  const [tanggalBerlaku, setTanggalBerlaku] = useState(existing?.tanggal_berlaku || '')
  const [lampiran, setLampiran] = useState(existing?.lampiran_nama || '')
  const [toast, setToast] = useState('')

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function getPayload() {
    return {
      judul: judul.trim(),
      konten,
      target_audiens: targetAudiens,
      tanggal_berlaku: tanggalBerlaku || undefined,
      lampiran_nama: lampiran || undefined,
      status: 'draft' as StatusPengumumanCMS,
      created_by: session?.user?.id || 'staf-001',
    }
  }

  function handleDraft() {
    if (!judul.trim()) { showToast('Judul tidak boleh kosong'); return }
    if (isEdit && existing) {
      updatePengumuman(existing.id, getPayload())
      showToast('Draft tersimpan')
    } else {
      createPengumuman(getPayload())
      showToast('Draft tersimpan')
      navigate('/cms/pengumuman')
    }
  }

  function handleSubmitApproval() {
    if (!judul.trim()) { showToast('Judul tidak boleh kosong'); return }
    if (!konten.trim()) { showToast('Konten tidak boleh kosong'); return }

    let pId = id
    if (!isEdit) {
      const newP = createPengumuman(getPayload())
      pId = newP.id
    } else if (existing) {
      updatePengumuman(existing.id, getPayload())
    }
    if (pId) submitPengumumanForApproval(pId)
    showToast('Pengumuman dikirim untuk persetujuan')
    setTimeout(() => navigate('/cms/pengumuman'), 1000)
  }

  function handleLampiranUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setLampiran(file.name)
  }

  return (
    <div className="flex flex-col h-full">
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>
      )}

      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/cms/pengumuman')}
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base font-semibold text-gray-900">
            {isEdit ? 'Edit Pengumuman' : 'Pengumuman Baru'}
          </h1>
          {isEdit && existing && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
              {existing.status}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Form panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 max-w-2xl">
          {/* Judul */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Judul Pengumuman <span className="text-red-500">*</span>
            </label>
            <input value={judul} onChange={e => setJudul(e.target.value)}
              placeholder="Judul pengumuman…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>

          {/* Target Audiens */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Target Audiens</label>
            <div className="flex gap-2">
              {(['umum', 'santri', 'orang_tua'] as const).map(a => (
                <button key={a} onClick={() => setTargetAudiens(a)}
                  className={`px-4 py-2 text-sm rounded-lg border font-medium transition-colors ${
                    targetAudiens === a
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}>
                  {a === 'umum' ? 'Umum' : a === 'santri' ? 'Santri' : 'Orang Tua'}
                </button>
              ))}
            </div>
          </div>

          {/* Konten */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Isi Pengumuman <span className="text-red-500">*</span>
            </label>
            <textarea value={konten} onChange={e => setKonten(e.target.value)}
              placeholder="Tulis isi pengumuman di sini…"
              rows={12}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-y leading-relaxed" />
          </div>

          {/* Berlaku sampai */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Berlaku Sampai <span className="text-gray-400">(opsional)</span>
            </label>
            <input type="date" value={tanggalBerlaku} onChange={e => setTanggalBerlaku(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
            <p className="text-xs text-gray-400 mt-1">Setelah tanggal ini, status otomatis berubah ke "Kedaluwarsa" saat dicek.</p>
          </div>

          {/* Lampiran */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Lampiran</label>
            {lampiran && (
              <div className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 mb-2">
                <span className="truncate">{lampiran}</span>
                <button onClick={() => setLampiran('')} className="text-xs text-red-500 hover:underline ml-auto shrink-0">Hapus</button>
              </div>
            )}
            <label className="block text-center text-xs text-primary-600 border border-dashed border-primary-300 rounded-lg py-3 cursor-pointer hover:bg-primary-50">
              {lampiran ? 'Ganti Lampiran' : 'Upload Lampiran (PDF, DOC)'}
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleLampiranUpload} />
            </label>
            <p className="text-xs text-gray-400 mt-1">Simulasi — file tidak dipersisten setelah refresh</p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button onClick={handleDraft}
              className="flex-1 border border-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-lg hover:bg-gray-50">
              Simpan Draft
            </button>
            <button onClick={handleSubmitApproval}
              disabled={!judul.trim()}
              className="flex-1 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">
              Kirim untuk Persetujuan
            </button>
          </div>
        </div>

        {/* Info panel */}
        <div className="w-64 shrink-0 border-l border-gray-100 bg-gray-50/50 p-5 overflow-y-auto">
          <h3 className="text-xs font-semibold text-gray-700 mb-3">Info</h3>
          <div className="space-y-3 text-xs text-gray-500">
            <div>
              <p className="font-medium text-gray-700 mb-1">Alur Persetujuan</p>
              <ol className="space-y-1">
                <li className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-[10px] shrink-0">1</span>Simpan sebagai draft</li>
                <li className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-[10px] shrink-0">2</span>Kirim untuk persetujuan</li>
                <li className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-[10px] shrink-0">3</span>Kepala Pesantren setujui</li>
              </ol>
            </div>
            <div>
              <p className="font-medium text-gray-700 mb-1">Target Audiens</p>
              <ul className="space-y-0.5">
                <li><strong>Umum</strong> — tampil di website publik</li>
                <li><strong>Santri</strong> — portal santri</li>
                <li><strong>Orang Tua</strong> — portal orang tua</li>
              </ul>
            </div>
            {existing && (
              <div>
                <p className="font-medium text-gray-700 mb-1">Terakhir diperbarui</p>
                <p>{existing.updated_at}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
