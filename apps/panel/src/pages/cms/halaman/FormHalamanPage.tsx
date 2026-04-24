import { useState, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Bold, Italic, List, ListOrdered, Quote, Heading1, Heading2, Heading3, Link, History, RotateCcw } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import type { TemplateHalaman } from '@shared/types'

function slugify(str: string) {
  return str.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '')
}

function insertWrap(ta: HTMLTextAreaElement, before: string, after: string) {
  const s = ta.selectionStart, e = ta.selectionEnd
  const val = ta.value
  const selected = val.slice(s, e)
  ta.setRangeText(before + (selected || 'teks') + after, s, e, 'select')
  ta.focus()
}

function insertLine(ta: HTMLTextAreaElement, prefix: string) {
  const s = ta.selectionStart
  ta.setRangeText('\n' + prefix, s, s, 'end')
  ta.focus()
}

const TEMPLATES: { value: TemplateHalaman; label: string; desc: string }[] = [
  { value: 'default', label: 'Default', desc: 'Layout standar dengan sidebar' },
  { value: 'full-width', label: 'Full Width', desc: 'Konten penuh tanpa sidebar' },
  { value: 'landing', label: 'Landing Page', desc: 'Halaman promosi/kampanye' },
]

export function FormHalamanPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id) && id !== 'baru'
  const navigate = useNavigate()
  const { createHalaman, updateHalaman, publishHalaman, revertToRevisi } = useCmsStore()

  const existing = isEdit ? db.halamanStatis.find(h => h.id === id) : null
  const revisions = isEdit ? db.revisiHalaman.filter(r => r.halaman_id === id).sort((a, b) => b.created_at.localeCompare(a.created_at)) : []

  const [tab, setTab] = useState<'editor' | 'revisi'>('editor')
  const [judul, setJudul] = useState(existing?.judul || '')
  const [konten, setKonten] = useState(existing?.konten || '')
  const [slug, setSlug] = useState(existing?.slug || '')
  const [slugEdited, setSlugEdited] = useState(false)
  const [template, setTemplate] = useState<TemplateHalaman>(existing?.template || 'default')
  const [parentId, setParentId] = useState<string | undefined>(existing?.parent_id)
  const [metaTitle, setMetaTitle] = useState(existing?.meta_title || '')
  const [metaDesc, setMetaDesc] = useState(existing?.meta_desc || '')
  const [toast, setToast] = useState('')
  const [showRedirectDialog, setShowRedirectDialog] = useState(false)
  const [pendingSlug, setPendingSlug] = useState('')

  const taRef = useRef<HTMLTextAreaElement>(null)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function handleJudulChange(val: string) {
    setJudul(val)
    if (!slugEdited) setSlug(slugify(val))
  }

  function handleSlugChange(val: string) {
    setSlug(val)
    setSlugEdited(true)
  }

  function toolbar(action: string) {
    const ta = taRef.current
    if (!ta) return
    switch (action) {
      case 'h1': insertLine(ta, '# '); break
      case 'h2': insertLine(ta, '## '); break
      case 'h3': insertLine(ta, '### '); break
      case 'bold': insertWrap(ta, '**', '**'); break
      case 'italic': insertWrap(ta, '_', '_'); break
      case 'link': insertWrap(ta, '[', '](url)'); break
      case 'ul': insertLine(ta, '- '); break
      case 'ol': insertLine(ta, '1. '); break
      case 'quote': insertLine(ta, '> '); break
    }
    setTimeout(() => setKonten(ta.value), 10)
  }

  function getPayload() {
    return {
      judul: judul.trim(),
      slug: slug || slugify(judul.trim()),
      konten,
      template,
      parent_id: parentId || undefined,
      meta_title: metaTitle.trim() || undefined,
      meta_desc: metaDesc.trim() || undefined,
      status: (existing?.status ?? 'draft') as any,
      created_by: 'staf-001',
    }
  }

  function handleSaveDraft() {
    if (!judul.trim()) { showToast('Judul tidak boleh kosong'); return }
    if (isEdit && existing) {
      updateHalaman(existing.id, getPayload(), false)
      showToast('Draft tersimpan')
    } else {
      createHalaman(getPayload())
      showToast('Halaman dibuat sebagai draft')
      navigate('/cms/halaman')
    }
  }

  function handlePublish() {
    if (!judul.trim()) { showToast('Judul tidak boleh kosong'); return }
    if (!konten.trim()) { showToast('Konten tidak boleh kosong'); return }

    const newSlug = slug || slugify(judul.trim())
    const slugChanged = isEdit && existing && existing.status === 'published' && existing.slug !== newSlug

    if (slugChanged) {
      setPendingSlug(newSlug)
      setShowRedirectDialog(true)
      return
    }

    doPublish(false)
  }

  function doPublish(createRedirect: boolean) {
    const payload = getPayload()
    if (pendingSlug) payload.slug = pendingSlug

    if (isEdit && existing) {
      updateHalaman(existing.id, payload, createRedirect)
      publishHalaman(existing.id)
      showToast('Halaman dipublikasikan')
    } else {
      const h = createHalaman({ ...payload, status: 'draft' })
      publishHalaman(h.id)
      showToast('Halaman dipublikasikan')
      navigate('/cms/halaman')
    }
    setShowRedirectDialog(false)
  }

  function handleRevert(revisiId: string) {
    if (!isEdit || !existing) return
    revertToRevisi(revisiId)
    const rev = db.revisiHalaman.find(r => r.id === revisiId)
    if (rev) setKonten(rev.konten)
    setTab('editor')
    showToast('Konten dikembalikan ke revisi yang dipilih')
  }

  const topLevelPages = db.halamanStatis.filter(h => !h.parent_id && h.id !== id)

  return (
    <div className="flex flex-col h-full">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      {/* Redirect dialog */}
      {showRedirectDialog && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-md w-full space-y-4">
            <h3 className="font-bold text-gray-900">Slug berubah</h3>
            <p className="text-sm text-gray-600">
              Slug halaman ini diubah dari <code className="bg-gray-100 px-1 rounded text-xs">{existing?.slug}</code> ke{' '}
              <code className="bg-gray-100 px-1 rounded text-xs">{pendingSlug}</code>.
              Buat redirect otomatis dari URL lama?
            </p>
            <div className="flex gap-3">
              <button onClick={() => doPublish(true)}
                className="flex-1 bg-primary-600 text-white text-sm font-medium py-2 rounded-xl hover:bg-primary-700">
                Ya, Buat Redirect
              </button>
              <button onClick={() => doPublish(false)}
                className="flex-1 border border-gray-200 text-gray-700 text-sm font-medium py-2 rounded-xl hover:bg-gray-50">
                Tidak Perlu
              </button>
            </div>
            <button onClick={() => setShowRedirectDialog(false)} className="w-full text-xs text-gray-400 hover:text-gray-600">Batal</button>
          </div>
        </div>
      )}

      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/cms/halaman')}
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base font-semibold text-gray-900">{isEdit ? 'Edit Halaman' : 'Halaman Baru'}</h1>
          {isEdit && existing && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${existing.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              {existing.status === 'published' ? 'Dipublikasikan' : existing.status === 'draft' ? 'Draft' : 'Arsip'}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={handleSaveDraft}
            className="border border-gray-200 text-gray-700 text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-gray-50">
            Simpan Draft
          </button>
          <button onClick={handlePublish}
            className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-1.5 rounded-lg">
            Publikasikan
          </button>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor panel */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-gray-100 bg-white px-4 pt-2 gap-1 shrink-0">
            <button onClick={() => setTab('editor')}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${tab === 'editor' ? 'text-primary-700 border-b-2 border-primary-600 bg-primary-50/40' : 'text-gray-500 hover:text-gray-700'}`}>
              Editor
            </button>
            <button onClick={() => setTab('revisi')}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${tab === 'revisi' ? 'text-primary-700 border-b-2 border-primary-600 bg-primary-50/40' : 'text-gray-500 hover:text-gray-700'}`}>
              <History className="w-3.5 h-3.5" />
              Riwayat Revisi
              {revisions.length > 0 && <span className="text-xs bg-gray-100 text-gray-600 rounded-full px-1.5">{revisions.length}</span>}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {tab === 'editor' ? (
              <div className="p-6 space-y-4">
                <input
                  value={judul}
                  onChange={e => handleJudulChange(e.target.value)}
                  placeholder="Judul halaman…"
                  className="w-full text-2xl font-bold text-gray-900 placeholder-gray-300 focus:outline-none border-0 bg-transparent"
                />
                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-0.5 mb-3 flex-wrap">
                    {[
                      { icon: Heading1, action: 'h1' }, { icon: Heading2, action: 'h2' }, { icon: Heading3, action: 'h3' },
                      { icon: Bold, action: 'bold' }, { icon: Italic, action: 'italic' }, { icon: Link, action: 'link' },
                      { icon: List, action: 'ul' }, { icon: ListOrdered, action: 'ol' }, { icon: Quote, action: 'quote' },
                    ].map(({ icon: Icon, action }) => (
                      <button key={action} onClick={() => toolbar(action)}
                        className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors">
                        <Icon className="w-4 h-4" />
                      </button>
                    ))}
                    <span className="ml-2 text-xs text-gray-300">Markdown</span>
                  </div>
                  <textarea
                    ref={taRef}
                    value={konten}
                    onChange={e => setKonten(e.target.value)}
                    placeholder="Tulis konten halaman di sini…"
                    className="w-full min-h-[400px] text-sm text-gray-800 leading-relaxed focus:outline-none border border-gray-100 rounded-xl p-4 bg-white resize-y font-mono"
                  />
                  <p className="text-xs text-gray-400 mt-1.5">Format Markdown didukung. WYSIWYG penuh tersedia di versi produksi.</p>
                </div>
              </div>
            ) : (
              <div className="p-6">
                {revisions.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <History className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">Belum ada riwayat revisi</p>
                    <p className="text-sm mt-1">Revisi disimpan otomatis setiap kali halaman dipublikasikan ulang</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-500 mb-4">{revisions.length} revisi tersimpan</p>
                    {revisions.map((rev, idx) => (
                      <div key={rev.id} className="bg-white border border-gray-100 rounded-xl p-4 flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-semibold text-gray-700">
                              {idx === 0 ? 'Versi terbaru' : `Revisi ${revisions.length - idx}`}
                            </span>
                            <span className="text-xs text-gray-400">{rev.created_at}</span>
                            <span className="text-xs text-gray-400">oleh {rev.created_by}</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{rev.konten.slice(0, 120)}…</p>
                          {rev.catatan && <p className="text-xs text-gray-400 italic mt-0.5">{rev.catatan}</p>}
                        </div>
                        <button onClick={() => handleRevert(rev.id)}
                          className="shrink-0 flex items-center gap-1.5 text-xs text-primary-600 hover:bg-primary-50 px-3 py-1.5 rounded-lg border border-primary-200">
                          <RotateCcw className="w-3 h-3" /> Kembalikan
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Metadata sidebar */}
        <div className="w-72 shrink-0 border-l border-gray-100 overflow-y-auto bg-white">
          <div className="p-5 space-y-5">
            {/* Slug */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Slug (URL)</label>
              <div className="flex items-center gap-1.5 border border-gray-200 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-primary-300">
                <span className="text-xs text-gray-400 shrink-0">/</span>
                <input
                  value={slug}
                  onChange={e => handleSlugChange(e.target.value)}
                  placeholder="slug-halaman"
                  className="flex-1 text-sm focus:outline-none min-w-0 font-mono"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">URL: /halaman/{slug || 'slug-halaman'}</p>
            </div>

            {/* Template */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-2">Template</label>
              <div className="space-y-2">
                {TEMPLATES.map(t => (
                  <label key={t.value} className={`flex items-start gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors ${template === t.value ? 'border-primary-200 bg-primary-50' : 'border-gray-100 hover:bg-gray-50'}`}>
                    <input type="radio" name="template" value={t.value} checked={template === t.value} onChange={() => setTemplate(t.value)} className="mt-0.5 accent-primary-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-800">{t.label}</p>
                      <p className="text-xs text-gray-500">{t.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Parent */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Halaman Induk</label>
              <select
                value={parentId || ''}
                onChange={e => setParentId(e.target.value || undefined)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300 bg-white"
              >
                <option value="">Tidak ada (halaman utama)</option>
                {topLevelPages.map(p => (
                  <option key={p.id} value={p.id}>{p.judul}</option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">Hanya 1 level kedalaman yang diizinkan</p>
            </div>

            {/* SEO */}
            <div className="border-t border-gray-100 pt-4 space-y-3">
              <h3 className="text-xs font-semibold text-gray-700 uppercase tracking-wide">SEO</h3>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Meta Title</label>
                <input
                  value={metaTitle}
                  onChange={e => setMetaTitle(e.target.value)}
                  placeholder={judul || 'Judul untuk mesin pencari'}
                  maxLength={60}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300"
                />
                <p className={`text-xs mt-0.5 ${metaTitle.length > 50 ? 'text-amber-500' : 'text-gray-400'}`}>{metaTitle.length}/60 karakter</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Meta Description</label>
                <textarea
                  value={metaDesc}
                  onChange={e => setMetaDesc(e.target.value)}
                  placeholder="Deskripsi singkat untuk Google"
                  maxLength={160}
                  rows={3}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                />
                <p className={`text-xs mt-0.5 ${metaDesc.length > 140 ? 'text-amber-500' : 'text-gray-400'}`}>{metaDesc.length}/160 karakter</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
