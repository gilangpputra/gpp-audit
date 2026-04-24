import { useState } from 'react'
import { ChevronDown, ChevronUp, X, Plus } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import type { StatusKontenCMS } from '@shared/types'

interface Props {
  kategoriId: string
  setKategoriId: (v: string) => void
  tagIds: string[]
  setTagIds: (v: string[]) => void
  gambarSampul: string
  setGambarSampul: (v: string) => void
  status: StatusKontenCMS
  setStatus: (v: StatusKontenCMS) => void
  isFeatured: boolean
  setIsFeatured: (v: boolean) => void
  metaTitle: string
  setMetaTitle: (v: string) => void
  metaDesc: string
  setMetaDesc: (v: string) => void
  onDraft: () => void
  onSubmitApproval: () => void
  isSaving?: boolean
  autosaveTime?: string
}

export function FormArtikelSidebar({
  kategoriId, setKategoriId, tagIds, setTagIds,
  gambarSampul, setGambarSampul, status, setStatus,
  isFeatured, setIsFeatured,
  metaTitle, setMetaTitle, metaDesc, setMetaDesc,
  onDraft, onSubmitApproval, isSaving, autosaveTime,
}: Props) {
  const { createTag } = useCmsStore()
  const [seoOpen, setSeoOpen] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [tagSuggestions, setTagSuggestions] = useState<typeof db.tagKonten>([])

  function handleTagInput(val: string) {
    setTagInput(val)
    if (val.trim().length > 0) {
      setTagSuggestions(db.tagKonten.filter(t =>
        t.nama.toLowerCase().includes(val.toLowerCase()) && !tagIds.includes(t.id)
      ))
    } else {
      setTagSuggestions([])
    }
  }

  function addTag(id: string) {
    if (!tagIds.includes(id)) setTagIds([...tagIds, id])
    setTagInput(''); setTagSuggestions([])
  }

  function addNewTag() {
    if (!tagInput.trim()) return
    const existing = db.tagKonten.find(t => t.nama.toLowerCase() === tagInput.toLowerCase())
    if (existing) { addTag(existing.id); return }
    const newTag = createTag(tagInput.trim())
    addTag(newTag.id)
  }

  function handleImageUrl(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setGambarSampul(url)
  }

  return (
    <div className="w-72 shrink-0 border-l border-gray-100 bg-gray-50/50 p-5 space-y-5 overflow-y-auto">
      {/* Autosave indicator */}
      <div className="text-xs text-gray-400">
        {isSaving ? '⏳ Menyimpan…' : autosaveTime ? `✓ Tersimpan otomatis ${autosaveTime}` : ''}
        <span className="ml-1 text-gray-300">(Simulasi)</span>
      </div>

      {/* Kategori */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Kategori <span className="text-red-500">*</span></label>
        <select value={kategoriId} onChange={e => setKategoriId(e.target.value)}
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300">
          <option value="">-- Pilih Kategori --</option>
          {db.kategoriKonten.filter(k => k.isAktif).map(k => (
            <option key={k.id} value={k.id}>{k.nama}</option>
          ))}
        </select>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Tags</label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {tagIds.map(id => {
            const tag = db.tagKonten.find(t => t.id === id)
            return tag ? (
              <span key={id} className="flex items-center gap-1 text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full">
                {tag.nama}
                <button onClick={() => setTagIds(tagIds.filter(t => t !== id))}><X className="w-3 h-3" /></button>
              </span>
            ) : null
          })}
        </div>
        <div className="relative">
          <input value={tagInput} onChange={e => handleTagInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addNewTag())}
            placeholder="Ketik nama tag…" className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          {tagSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-sm z-10 max-h-32 overflow-y-auto">
              {tagSuggestions.map(t => (
                <button key={t.id} onClick={() => addTag(t.id)}
                  className="w-full text-left text-sm px-3 py-1.5 hover:bg-gray-50">{t.nama}</button>
              ))}
            </div>
          )}
        </div>
        {tagInput.trim() && (
          <button onClick={addNewTag}
            className="flex items-center gap-1 text-xs text-primary-600 mt-1.5 hover:underline">
            <Plus className="w-3 h-3" /> Buat tag "{tagInput}"
          </button>
        )}
      </div>

      {/* Gambar Sampul */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">Gambar Sampul</label>
        {gambarSampul && <img src={gambarSampul} alt="" className="w-full h-28 object-cover rounded-lg mb-2" />}
        <label className="block text-center text-xs text-primary-600 border border-dashed border-primary-300 rounded-lg py-3 cursor-pointer hover:bg-primary-50">
          {gambarSampul ? 'Ganti Gambar' : 'Upload Gambar'}
          <input type="file" accept="image/*" className="hidden" onChange={handleImageUrl} />
        </label>
        <p className="text-xs text-gray-400 mt-1">Simulasi — tidak persisten setelah refresh</p>
        {gambarSampul && (
          <div className="mt-2">
            <p className="text-xs text-gray-500 mb-1">Atau pilih dari library:</p>
            <div className="grid grid-cols-3 gap-1">
              {db.mediaLibrary.filter(m => m.tipe === 'gambar' && !m.deleted_at).slice(0, 6).map(m => (
                <button key={m.id} onClick={() => setGambarSampul(m.url)}>
                  <img src={m.url} alt={m.nama_file} className="w-full h-12 object-cover rounded border-2 border-transparent hover:border-primary-400" />
                </button>
              ))}
            </div>
          </div>
        )}
        {!gambarSampul && (
          <div className="mt-2">
            <p className="text-xs text-gray-500 mb-1">Pilih dari library:</p>
            <div className="grid grid-cols-3 gap-1">
              {db.mediaLibrary.filter(m => m.tipe === 'gambar' && !m.deleted_at).slice(0, 6).map(m => (
                <button key={m.id} onClick={() => setGambarSampul(m.url)}>
                  <img src={m.url} alt={m.nama_file} className="w-full h-12 object-cover rounded border-2 border-transparent hover:border-primary-400" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SEO Accordion */}
      <div>
        <button onClick={() => setSeoOpen(o => !o)}
          className="w-full flex items-center justify-between text-xs font-semibold text-gray-700 py-2">
          <span>SEO & Meta</span>
          {seoOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {seoOpen && (
          <div className="space-y-3 mt-1">
            <div>
              <label className="text-xs text-gray-600">Meta Title <span className="text-gray-400">({metaTitle.length}/60)</span></label>
              <input value={metaTitle} onChange={e => setMetaTitle(e.target.value)} maxLength={60}
                className="w-full mt-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
            </div>
            <div>
              <label className="text-xs text-gray-600">Meta Description <span className="text-gray-400">({metaDesc.length}/160)</span></label>
              <textarea value={metaDesc} onChange={e => setMetaDesc(e.target.value)} maxLength={160} rows={3}
                className="w-full mt-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" />
            </div>
          </div>
        )}
      </div>

      {/* Featured Toggle */}
      <label className="flex items-center gap-3 cursor-pointer">
        <input type="checkbox" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)}
          className="rounded border-gray-300 text-primary-600 focus:ring-primary-300" />
        <span className="text-sm font-medium text-gray-700">Artikel Unggulan (Featured)</span>
      </label>

      {/* Actions */}
      <div className="pt-3 border-t border-gray-100 space-y-2">
        <button onClick={onDraft}
          className="w-full border border-gray-200 text-gray-700 text-sm font-medium py-2 rounded-lg hover:bg-gray-50">
          Simpan Draft
        </button>
        <button onClick={onSubmitApproval}
          disabled={!kategoriId}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium py-2 rounded-lg disabled:opacity-50">
          Kirim untuk Persetujuan
        </button>
      </div>
    </div>
  )
}
