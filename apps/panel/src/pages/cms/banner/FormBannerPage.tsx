import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Upload } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import type { TipeBanner } from '@shared/types'

const TIPE_OPTIONS: { value: TipeBanner; label: string }[] = [
  { value: 'umum', label: 'Umum' },
  { value: 'pendaftaran', label: 'Pendaftaran (PPDB)' },
  { value: 'event', label: 'Event / Kegiatan' },
]

export function FormBannerPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id) && id !== 'baru'
  const navigate = useNavigate()
  const { createBanner, updateBanner, setBannerStatus } = useCmsStore()

  const existing = isEdit ? db.bannerCMS.find(b => b.id === id) : null

  const [judul, setJudul] = useState(existing?.judul || '')
  const [gambarUrl, setGambarUrl] = useState(existing?.gambar_url || '')
  const [gambarPreview, setGambarPreview] = useState(existing?.gambar_url || '')
  const [teks, setTeks] = useState(existing?.teks || '')
  const [labelTombol, setLabelTombol] = useState(existing?.label_tombol || '')
  const [linkTujuan, setLinkTujuan] = useState(existing?.link_tujuan || '')
  const [tipe, setTipe] = useState<TipeBanner>(existing?.tipe || 'umum')
  const [tanggalMulai, setTanggalMulai] = useState(existing?.tanggal_mulai || '')
  const [tanggalSelesai, setTanggalSelesai] = useState(existing?.tanggal_selesai || '')
  const [toast, setToast] = useState('')

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setGambarUrl(url)
    setGambarPreview(url)
  }

  function getPayload() {
    return { judul: judul.trim() || undefined, gambar_url: gambarUrl, teks: teks.trim() || undefined, label_tombol: labelTombol.trim() || undefined, link_tujuan: linkTujuan.trim() || undefined, tipe, tanggal_mulai: tanggalMulai || undefined, tanggal_selesai: tanggalSelesai || undefined, status: (existing?.status ?? 'draft') as any, created_by: 'staf-001' }
  }

  function handleSaveDraft() {
    if (!gambarUrl) { showToast('Upload gambar banner terlebih dahulu'); return }
    if (isEdit && existing) { updateBanner(existing.id, getPayload()); showToast('Banner disimpan') }
    else { createBanner({ ...getPayload(), status: 'draft' }); showToast('Banner disimpan sebagai draft'); navigate('/cms/banner') }
  }

  function handlePublish() {
    if (!gambarUrl) { showToast('Upload gambar banner terlebih dahulu'); return }
    if (isEdit && existing) {
      updateBanner(existing.id, getPayload())
      setBannerStatus(existing.id, tanggalMulai && tanggalMulai > new Date().toISOString().split('T')[0] ? 'scheduled' : 'active')
      showToast('Banner dipublikasikan')
    } else {
      const b = createBanner({ ...getPayload(), status: 'draft' })
      setBannerStatus(b.id, tanggalMulai && tanggalMulai > new Date().toISOString().split('T')[0] ? 'scheduled' : 'active')
      showToast('Banner dipublikasikan')
      navigate('/cms/banner')
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/cms/banner')} className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">{isEdit ? 'Edit Banner' : 'Banner Baru'}</h1>
      </div>

      {/* Gambar */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 text-sm">Gambar Banner <span className="text-red-500">*</span></h2>
        {gambarPreview && (
          <img src={gambarPreview} alt="Preview" className="w-full h-40 object-cover rounded-lg border border-gray-200" />
        )}
        <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl py-4 cursor-pointer hover:bg-gray-50 text-sm text-primary-600">
          <Upload className="w-4 h-4" /> {gambarPreview ? 'Ganti Gambar' : 'Upload Gambar (1920×600 disarankan)'}
          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
        </label>
        <p className="text-xs text-gray-400">Simulasi — gambar tidak persisten setelah refresh</p>
      </div>

      {/* Konten */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 text-sm">Konten Overlay</h2>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Judul</label>
          <input value={judul} onChange={e => setJudul(e.target.value)} placeholder="Judul besar di banner"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Teks Deskripsi</label>
          <input value={teks} onChange={e => setTeks(e.target.value)} placeholder="Sub-teks di bawah judul"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Label Tombol</label>
            <input value={labelTombol} onChange={e => setLabelTombol(e.target.value)} placeholder="Mis: Daftar Sekarang"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">URL Tujuan</label>
            <input value={linkTujuan} onChange={e => setLinkTujuan(e.target.value)} placeholder="/masuk atau https://…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
        </div>
      </div>

      {/* Pengaturan */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 text-sm">Pengaturan Tayang</h2>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Tipe Banner</label>
          <div className="flex gap-2">
            {TIPE_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => setTipe(opt.value)}
                className={`px-3 py-2 text-sm rounded-lg border font-medium transition-colors ${tipe === opt.value ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Tanggal Mulai</label>
            <input type="date" value={tanggalMulai} onChange={e => setTanggalMulai(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Tanggal Selesai</label>
            <input type="date" value={tanggalSelesai} onChange={e => setTanggalSelesai(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
        </div>
        {tanggalMulai && (
          <p className="text-xs text-blue-600">
            {tanggalMulai > new Date().toISOString().split('T')[0]
              ? `Banner akan aktif pada ${tanggalMulai} (status: Terjadwal)`
              : 'Banner akan langsung aktif saat dipublikasikan'}
          </p>
        )}
      </div>

      {/* Preview mockup */}
      {gambarPreview && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-semibold text-gray-900 text-sm mb-3">Preview Mockup</h2>
          <div className="relative rounded-lg overflow-hidden" style={{ aspectRatio: '16/5' }}>
            <img src={gambarPreview} alt="Preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white text-center px-6">
              {judul && <p className="text-xl font-bold mb-1 drop-shadow">{judul}</p>}
              {teks && <p className="text-sm opacity-90 drop-shadow">{teks}</p>}
              {labelTombol && (
                <button className="mt-3 px-4 py-1.5 bg-white text-gray-900 text-sm font-semibold rounded-full">{labelTombol}</button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button onClick={handleSaveDraft}
          className="flex-1 border border-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-xl hover:bg-gray-50">
          Simpan Draft
        </button>
        <button onClick={handlePublish} disabled={!gambarUrl}
          className="flex-1 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium py-2.5 rounded-xl disabled:opacity-50">
          Publikasikan
        </button>
      </div>
    </div>
  )
}
