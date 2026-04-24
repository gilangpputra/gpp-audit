import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, Bold, Italic, List, ListOrdered, Quote, Heading1, Heading2, Heading3, Link } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import { useAuthPanel } from '../../../store/authStore'
import { FormArtikelSidebar } from './FormArtikelSidebar'
import type { StatusKontenCMS } from '@shared/types'

const AUTOSAVE_KEY = (id: string) => `cms_autosave_art_${id}`

function insertWrap(ta: HTMLTextAreaElement, before: string, after: string) {
  const start = ta.selectionStart
  const end = ta.selectionEnd
  const val = ta.value
  const selected = val.slice(start, end)
  const replacement = before + (selected || 'teks') + after
  ta.setRangeText(replacement, start, end, 'select')
  ta.focus()
}

function insertLine(ta: HTMLTextAreaElement, prefix: string) {
  const start = ta.selectionStart
  const val = ta.value
  const lineStart = val.lastIndexOf('\n', start - 1) + 1
  ta.setRangeText('\n' + prefix, start, start, 'end')
  ta.focus()
}

export function FormArtikelPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const session = useAuthPanel(s => s.session)
  const { createArtikel, updateArtikel, submitArtikelForApproval } = useCmsStore()

  const existing = isEdit ? db.artikel.find(a => a.id === id) : null

  const [judul, setJudul] = useState(existing?.judul || '')
  const [konten, setKonten] = useState(existing?.konten || '')
  const [excerpt, setExcerpt] = useState(existing?.excerpt || '')
  const [kategoriId, setKategoriId] = useState(existing?.kategori_id || '')
  const [tagIds, setTagIds] = useState<string[]>(existing?.tag_ids || [])
  const [gambarSampul, setGambarSampul] = useState(existing?.gambar_sampul || '')
  const [status] = useState<StatusKontenCMS>(existing?.status || 'draft')
  const [isFeatured, setIsFeatured] = useState(existing?.is_featured || false)
  const [metaTitle, setMetaTitle] = useState(existing?.meta_title || '')
  const [metaDesc, setMetaDesc] = useState(existing?.meta_desc || '')

  const [isSaving, setIsSaving] = useState(false)
  const [autosaveTime, setAutosaveTime] = useState('')
  const [toast, setToast] = useState('')
  const [showRecovery, setShowRecovery] = useState(false)
  const [recoveryData, setRecoveryData] = useState<{ judul: string; konten: string } | null>(null)

  const taRef = useRef<HTMLTextAreaElement>(null)
  const autosaveKey = AUTOSAVE_KEY(id || 'new')

  // Check for autosave recovery
  useEffect(() => {
    const saved = localStorage.getItem(autosaveKey)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (parsed.judul || parsed.konten) {
          setRecoveryData(parsed)
          if (!isEdit) setShowRecovery(true)
        }
      } catch { /* ignore */ }
    }
  }, [autosaveKey, isEdit])

  // Autosave every 60s
  const doAutosave = useCallback(() => {
    if (!judul && !konten) return
    setIsSaving(true)
    localStorage.setItem(autosaveKey, JSON.stringify({ judul, konten, excerpt, kategoriId, tagIds, gambarSampul, isFeatured, metaTitle, metaDesc }))
    setTimeout(() => {
      setIsSaving(false)
      setAutosaveTime(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }))
    }, 600)
  }, [judul, konten, excerpt, kategoriId, tagIds, gambarSampul, isFeatured, metaTitle, metaDesc, autosaveKey])

  useEffect(() => {
    const interval = setInterval(doAutosave, 60_000)
    return () => clearInterval(interval)
  }, [doAutosave])

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  function applyRecovery() {
    if (!recoveryData) return
    setJudul(recoveryData.judul || judul)
    setKonten(recoveryData.konten || konten)
    setShowRecovery(false)
    showToast('Draft dipulihkan')
  }

  function dismissRecovery() {
    localStorage.removeItem(autosaveKey)
    setShowRecovery(false)
  }

  function getPayload() {
    return {
      judul: judul.trim(),
      slug: '', // auto-generated in store
      konten,
      excerpt: excerpt.trim(),
      kategori_id: kategoriId,
      tag_ids: tagIds,
      gambar_sampul: gambarSampul,
      penulis_id: session?.user?.id || 'staf-001',
      status: 'draft' as StatusKontenCMS,
      is_featured: isFeatured,
      meta_title: metaTitle,
      meta_desc: metaDesc,
    }
  }

  function handleDraft() {
    if (!judul.trim()) { showToast('Judul tidak boleh kosong'); return }
    if (isEdit && existing) {
      updateArtikel(existing.id, getPayload())
      showToast('Draft tersimpan')
    } else {
      createArtikel(getPayload())
      localStorage.removeItem(autosaveKey)
      showToast('Draft tersimpan')
      navigate('/cms/artikel')
    }
  }

  function handleSubmitApproval() {
    if (!judul.trim()) { showToast('Judul tidak boleh kosong'); return }
    if (!kategoriId) { showToast('Pilih kategori terlebih dahulu'); return }
    if (!konten.trim()) { showToast('Konten tidak boleh kosong'); return }

    let artId = id
    if (!isEdit) {
      const newArt = createArtikel(getPayload())
      artId = newArt.id
    } else if (existing) {
      updateArtikel(existing.id, getPayload())
    }
    if (artId) submitArtikelForApproval(artId)
    localStorage.removeItem(autosaveKey)
    showToast('Artikel dikirim untuk persetujuan')
    setTimeout(() => navigate('/cms/artikel'), 1000)
  }

  function handlePreview() {
    sessionStorage.setItem('cms_preview', JSON.stringify({ judul, konten, excerpt, gambarSampul }))
    window.open('/preview-artikel', '_blank')
  }

  // Toolbar helpers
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
    // Sync textarea value with React state
    setTimeout(() => setKonten(ta.value), 10)
  }

  const pageTitle = isEdit ? 'Edit Artikel' : 'Artikel Baru'

  return (
    <div className="flex flex-col h-full">
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>
      )}

      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/cms/artikel')}
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base font-semibold text-gray-900">{pageTitle}</h1>
          {isEdit && existing && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
              {existing.status === 'published' ? 'Terbit' : existing.status === 'waiting_approval' ? 'Menunggu Approval' : 'Draft'}
            </span>
          )}
        </div>
        <button onClick={handlePreview}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50">
          <Eye className="w-4 h-4" /> Preview
        </button>
      </div>

      {/* Recovery banner */}
      {showRecovery && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 flex items-center justify-between">
          <p className="text-sm text-amber-800">Draft tersimpan otomatis ditemukan. Pulihkan?</p>
          <div className="flex gap-2">
            <button onClick={applyRecovery}
              className="text-sm font-medium text-amber-700 hover:underline">Pulihkan Draft</button>
            <button onClick={dismissRecovery}
              className="text-sm text-gray-500 hover:underline">Abaikan</button>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Judul */}
          <input
            value={judul}
            onChange={e => setJudul(e.target.value)}
            placeholder="Judul artikel…"
            className="w-full text-3xl font-bold text-gray-900 placeholder-gray-300 focus:outline-none border-0 bg-transparent"
          />

          {/* Excerpt */}
          <textarea
            value={excerpt}
            onChange={e => setExcerpt(e.target.value)}
            placeholder="Ringkasan singkat (opsional, max 300 karakter)…"
            maxLength={300}
            rows={2}
            className="w-full text-base text-gray-500 placeholder-gray-300 focus:outline-none border-0 bg-transparent resize-none leading-relaxed"
          />

          <div className="border-t border-gray-100 pt-4">
            {/* Toolbar */}
            <div className="flex items-center gap-0.5 mb-3 flex-wrap">
              {[
                { icon: Heading1, action: 'h1', title: 'H1' },
                { icon: Heading2, action: 'h2', title: 'H2' },
                { icon: Heading3, action: 'h3', title: 'H3' },
                { icon: Bold, action: 'bold', title: 'Bold' },
                { icon: Italic, action: 'italic', title: 'Italic' },
                { icon: Link, action: 'link', title: 'Link' },
                { icon: List, action: 'ul', title: 'Bullet List' },
                { icon: ListOrdered, action: 'ol', title: 'Numbered List' },
                { icon: Quote, action: 'quote', title: 'Quote' },
              ].map(({ icon: Icon, action, title }) => (
                <button key={action} onClick={() => toolbar(action)} title={title}
                  className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors">
                  <Icon className="w-4 h-4" />
                </button>
              ))}
              <span className="ml-2 text-xs text-gray-300">Markdown</span>
            </div>

            {/* WYSIWYG textarea */}
            <textarea
              ref={taRef}
              value={konten}
              onChange={e => setKonten(e.target.value)}
              placeholder="Tulis konten artikel di sini…&#10;&#10;Gunakan toolbar di atas atau Markdown langsung:&#10;# Heading 1&#10;## Heading 2&#10;**tebal** _miring_ [link](url)&#10;- item bullet&#10;> kutipan"
              className="w-full min-h-[480px] text-sm text-gray-800 leading-relaxed focus:outline-none border border-gray-100 rounded-xl p-4 bg-white resize-y font-mono"
            />
            <p className="text-xs text-gray-400 mt-1.5">Format Markdown didukung. WYSIWYG penuh tersedia di versi produksi.</p>
          </div>
        </div>

        {/* Sidebar */}
        <FormArtikelSidebar
          kategoriId={kategoriId} setKategoriId={setKategoriId}
          tagIds={tagIds} setTagIds={setTagIds}
          gambarSampul={gambarSampul} setGambarSampul={setGambarSampul}
          status={status} setStatus={() => {}}
          isFeatured={isFeatured} setIsFeatured={setIsFeatured}
          metaTitle={metaTitle} setMetaTitle={setMetaTitle}
          metaDesc={metaDesc} setMetaDesc={setMetaDesc}
          onDraft={handleDraft}
          onSubmitApproval={handleSubmitApproval}
          isSaving={isSaving}
          autosaveTime={autosaveTime}
        />
      </div>
    </div>
  )
}
