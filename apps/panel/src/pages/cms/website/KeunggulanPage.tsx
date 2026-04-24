import { useState } from 'react'
import { db } from '@shared/index'
import { persistDb, generateId } from '@shared/index'
import type { KeunggulanPesantren } from '@shared/types'
import { Plus, GripVertical, Pencil, Trash2, Eye, EyeOff, BookOpen, Award, Home, Star, Users, Heart, Zap, Globe, Shield } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const ICON_OPTIONS: { name: string; label: string; icon: LucideIcon }[] = [
  { name: 'BookOpen', label: 'Buku', icon: BookOpen },
  { name: 'Award', label: 'Award', icon: Award },
  { name: 'Home', label: 'Rumah', icon: Home },
  { name: 'Star', label: 'Bintang', icon: Star },
  { name: 'Users', label: 'Komunitas', icon: Users },
  { name: 'Heart', label: 'Hati', icon: Heart },
  { name: 'Zap', label: 'Energi', icon: Zap },
  { name: 'Globe', label: 'Global', icon: Globe },
  { name: 'Shield', label: 'Keamanan', icon: Shield },
]

const ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  ICON_OPTIONS.map(o => [o.name, o.icon])
)

type FormData = { judul: string; deskripsi: string; icon_name: string }
const EMPTY_FORM: FormData = { judul: '', deskripsi: '', icon_name: 'BookOpen' }

export function KeunggulanPage() {
  const [items, setItems] = useState<KeunggulanPesantren[]>(() =>
    [...db.keunggulanPesantren].sort((a, b) => a.urutan - b.urutan)
  )
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<KeunggulanPesantren | null>(null)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  function sync(updated: KeunggulanPesantren[]) {
    setItems(updated)
    db.keunggulanPesantren.splice(0, db.keunggulanPesantren.length, ...updated)
    persistDb()
  }

  function openAdd() {
    setEditTarget(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  function openEdit(item: KeunggulanPesantren) {
    setEditTarget(item)
    setForm({ judul: item.judul, deskripsi: item.deskripsi, icon_name: item.icon_name })
    setModalOpen(true)
  }

  function saveForm() {
    if (!form.judul.trim() || !form.deskripsi.trim()) return
    if (editTarget) {
      const updated = items.map(i =>
        i.id === editTarget.id ? { ...i, ...form } : i
      )
      sync(updated)
    } else {
      const maxUrutan = items.length > 0 ? Math.max(...items.map(i => i.urutan)) : 0
      const newItem: KeunggulanPesantren = {
        id: generateId('kgl'),
        ...form,
        urutan: maxUrutan + 1,
        aktif: true,
      }
      sync([...items, newItem])
    }
    setModalOpen(false)
  }

  function toggleAktif(id: string) {
    sync(items.map(i => i.id === id ? { ...i, aktif: !i.aktif } : i))
  }

  function confirmDelete(id: string) {
    setDeleteConfirm(id)
  }

  function doDelete(id: string) {
    sync(items.filter(i => i.id !== id).map((i, idx) => ({ ...i, urutan: idx + 1 })))
    setDeleteConfirm(null)
  }

  function moveUp(id: string) {
    const idx = items.findIndex(i => i.id === id)
    if (idx <= 0) return
    const updated = [...items]
    ;[updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]]
    sync(updated.map((i, n) => ({ ...i, urutan: n + 1 })))
  }

  function moveDown(id: string) {
    const idx = items.findIndex(i => i.id === id)
    if (idx >= items.length - 1) return
    const updated = [...items]
    ;[updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]]
    sync(updated.map((i, n) => ({ ...i, urutan: n + 1 })))
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Keunggulan Pesantren</h1>
          <p className="text-sm text-gray-500 mt-0.5">Ditampilkan di bagian "Mengapa Kami?" pada halaman beranda</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 bg-primary-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-400 border border-dashed border-gray-200 rounded-xl">
          <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">Belum ada item keunggulan</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => {
            const Icon = ICON_MAP[item.icon_name] ?? BookOpen
            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 bg-white border rounded-xl px-4 py-3 ${
                  item.aktif ? 'border-gray-200' : 'border-gray-100 opacity-60'
                }`}
              >
                {/* Urutan handle */}
                <div className="flex flex-col gap-0.5">
                  <button
                    onClick={() => moveUp(item.id)}
                    disabled={idx === 0}
                    className="text-gray-300 hover:text-gray-500 disabled:opacity-20 text-xs leading-none"
                  >▲</button>
                  <button
                    onClick={() => moveDown(item.id)}
                    disabled={idx === items.length - 1}
                    className="text-gray-300 hover:text-gray-500 disabled:opacity-20 text-xs leading-none"
                  >▼</button>
                </div>

                <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-primary-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{item.judul}</p>
                  <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{item.deskripsi}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => toggleAktif(item.id)}
                    title={item.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                    className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    {item.aktif ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => openEdit(item)}
                    className="p-1.5 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-gray-50"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => confirmDelete(item.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-gray-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal tambah/edit */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="px-6 pt-6 pb-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">{editTarget ? 'Edit Keunggulan' : 'Tambah Keunggulan'}</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Judul</label>
                <input
                  value={form.judul}
                  onChange={e => setForm(f => ({ ...f, judul: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                  placeholder="mis. Hafalan Quran"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea
                  value={form.deskripsi}
                  onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                  placeholder="Deskripsi singkat tentang keunggulan ini"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ikon</label>
                <div className="grid grid-cols-5 gap-2">
                  {ICON_OPTIONS.map(opt => {
                    const Ic = opt.icon
                    return (
                      <button
                        key={opt.name}
                        onClick={() => setForm(f => ({ ...f, icon_name: opt.name }))}
                        title={opt.label}
                        className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-colors ${
                          form.icon_name === opt.name
                            ? 'border-primary-500 bg-primary-50 text-primary-600'
                            : 'border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                      >
                        <Ic className="w-5 h-5" />
                        <span className="text-[10px]">{opt.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-2 justify-end">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={saveForm}
                disabled={!form.judul.trim() || !form.deskripsi.trim()}
                className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-40"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Konfirmasi hapus */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6">
            <h3 className="font-bold text-gray-900 mb-2">Hapus item ini?</h3>
            <p className="text-sm text-gray-500 mb-5">Tindakan ini tidak bisa dibatalkan.</p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={() => doDelete(deleteConfirm)}
                className="px-4 py-2 text-sm font-medium bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
