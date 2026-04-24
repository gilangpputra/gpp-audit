import { useState } from 'react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'

export function FooterConfigPage() {
  const { updateSiteConfig } = useCmsStore()
  const config = db.siteConfig[0]

  const [namaPesantren, setNamaPesantren] = useState(config?.nama_pesantren || '')
  const [alamat, setAlamat] = useState(config?.alamat || '')
  const [telp, setTelp] = useState(config?.telp || '')
  const [email, setEmail] = useState(config?.email || '')
  const [facebook, setFacebook] = useState(config?.facebook_url || '')
  const [instagram, setInstagram] = useState(config?.instagram_url || '')
  const [youtube, setYoutube] = useState(config?.youtube_url || '')
  const [copyright, setCopyright] = useState(config?.copyright_text || '')
  const [showViews, setShowViews] = useState(config?.show_views_counter ?? true)
  const [toast, setToast] = useState('')

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function handleSave() {
    if (!config) return
    updateSiteConfig({
      nama_pesantren: namaPesantren,
      alamat,
      telp,
      email,
      facebook_url: facebook || undefined,
      instagram_url: instagram || undefined,
      youtube_url: youtube || undefined,
      copyright_text: copyright,
      show_views_counter: showViews,
    })
    showToast('Konfigurasi disimpan')
  }

  if (!config) return (
    <div className="p-6 text-gray-400 text-center py-12">
      <p>Konfigurasi belum tersedia</p>
    </div>
  )

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      <div>
        <h1 className="text-xl font-bold text-gray-900">Konfigurasi Website</h1>
        <p className="text-sm text-gray-500 mt-0.5">Informasi dasar yang tampil di header, footer, dan metadata</p>
      </div>

      {/* Info Dasar */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 text-sm">Informasi Pesantren</h2>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nama Pesantren</label>
          <input value={namaPesantren} onChange={e => setNamaPesantren(e.target.value)}
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Alamat</label>
          <textarea value={alamat} onChange={e => setAlamat(e.target.value)} rows={2}
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Telepon</label>
            <input value={telp} onChange={e => setTelp(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
        </div>
      </div>

      {/* Social Media */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 text-sm">Media Sosial</h2>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Facebook URL</label>
          <input value={facebook} onChange={e => setFacebook(e.target.value)} placeholder="https://facebook.com/…"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Instagram URL</label>
          <input value={instagram} onChange={e => setInstagram(e.target.value)} placeholder="https://instagram.com/…"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">YouTube URL</label>
          <input value={youtube} onChange={e => setYoutube(e.target.value)} placeholder="https://youtube.com/…"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 text-sm">Footer & Tampilan</h2>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Teks Copyright</label>
          <input value={copyright} onChange={e => setCopyright(e.target.value)}
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
        </div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={showViews} onChange={e => setShowViews(e.target.checked)}
            className="rounded border-gray-300 text-primary-600 focus:ring-primary-300" />
          <div>
            <p className="text-sm font-medium text-gray-700">Tampilkan jumlah views di artikel</p>
            <p className="text-xs text-gray-400">Counter views ditampilkan di bawah judul artikel</p>
          </div>
        </label>
      </div>

      <button onClick={handleSave}
        className="w-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium py-2.5 rounded-xl">
        Simpan Konfigurasi
      </button>
    </div>
  )
}
