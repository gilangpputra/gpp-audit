import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Loader2, Info, X } from 'lucide-react'
import {
  listGelombang, listLembagaAll,
  createGelombang, updateGelombang, deleteGelombang,
} from '../../lib/ppsbApi'
import type { GelombangItem, LembagaItem, GelombangCreateBody } from '../../lib/ppsbApi'

const STATUS_LABEL: Record<string, string> = { DRAFT: 'Draft', BUKA: 'Buka', TUTUP: 'Tutup' }
const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-500',
  BUKA:  'bg-green-100 text-green-700',
  TUTUP: 'bg-red-50 text-red-600',
}

const EMPTY: GelombangCreateBody = {
  nama: '', tahun: new Date().getFullYear(),
  lembagaId: '', kuota: 0,
  tanggalBuka: '', tanggalTutup: '', status: 'DRAFT',
  komponenUjian: [
    { nama: 'Wawancara', bobot: 20 },
    { nama: 'Akademik', bobot: 40 },
    { nama: 'Baca Quran', bobot: 40 },
  ]
}

export function GelombangPage() {
  const [rows, setRows] = useState<GelombangItem[]>([])
  const [lembagaList, setLembagaList] = useState<LembagaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState<GelombangItem | null>(null)
  const [form, setForm] = useState<GelombangCreateBody>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [gelRes, lemRes] = await Promise.all([listGelombang(), listLembagaAll()])
      setRows(gelRes.data)
      setLembagaList(lemRes.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  function openCreate() {
    setEditTarget(null)
    setForm(EMPTY)
    setShowModal(true)
  }

  function openEdit(item: GelombangItem) {
    setEditTarget(item)
    setForm({
      nama: item.nama,
      tahun: item.tahun ?? new Date().getFullYear(),
      lembagaId: item.lembagaId,
      kuota: item.kuota ?? 0,
      tanggalBuka: item.tanggalBuka ?? '',
      tanggalTutup: item.tanggalTutup ?? '',
      status: item.status,
      komponenUjian: item.komponen?.map(k => ({ nama: k.nama, bobot: k.bobot })) ?? []
    })
    setShowModal(true)
  }

  async function handleSave() {
    if (!form.nama || !form.lembagaId || !form.tanggalBuka || !form.tanggalTutup) {
      setError('Nama, lembaga, dan tanggal buka/tutup wajib diisi')
      return
    }
    const totalBobot = form.komponenUjian?.reduce((s, k) => s + k.bobot, 0) ?? 0
    if (totalBobot !== 100) {
      setError(`Total bobot harus 100% (saat ini ${totalBobot}%)`)
      return
    }

    setSaving(true)
    setError('')
    try {
      if (editTarget) {
        await updateGelombang(editTarget.id, form)
      } else {
        await createGelombang(form)
      }
      setShowModal(false)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  function addKomponen() {
    setForm(f => ({
      ...f,
      komponenUjian: [...(f.komponenUjian ?? []), { nama: '', bobot: 0 }]
    }))
  }

  function removeKomponen(idx: number) {
    setForm(f => ({
      ...f,
      komponenUjian: f.komponenUjian?.filter((_, i) => i !== idx)
    }))
  }

  function updateKomponen(idx: number, field: 'nama' | 'bobot', val: string | number) {
    setForm(f => ({
      ...f,
      komponenUjian: f.komponenUjian?.map((k, i) => i === idx ? { ...k, [field]: val } : k)
    }))
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus gelombang ini? Pastikan belum ada pendaftar yang terhubung.')) return
    setDeletingId(id)
    setError('')
    try {
      await deleteGelombang(id)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menghapus')
    } finally {
      setDeletingId(null)
    }
  }

  const lembagaMap = Object.fromEntries(lembagaList.map(l => [l.id, l.nama]))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Gelombang Pendaftaran</h1>
          <p className="text-sm text-gray-500">{rows.length} gelombang terdaftar</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-1.5 text-sm bg-primary-600 text-white rounded-lg px-3 py-2 hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Gelombang
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2">{error}</div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-gray-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Memuat...
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Nama</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Lembaga</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Tahun</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Kuota</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Komponen Ujian</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Periode</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-gray-400 py-10">Belum ada gelombang.</td></tr>
              ) : rows.map(r => (
                <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{r.nama}</td>
                  <td className="px-4 py-3 text-gray-600">{lembagaMap[r.lembagaId] ?? r.lembagaId.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{r.tahun ?? '-'}</td>
                  <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{r.kuota ?? 0}</td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-gray-500 flex items-center gap-1">
                        <Info className="w-3 h-3 text-primary-400" /> {r.komponen?.length ?? 0} Komponen
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {r.komponen?.map(k => (
                          <span key={k.id} className="inline-block bg-primary-50 text-[10px] text-primary-700 px-1.5 py-0.5 rounded border border-primary-100">
                            {k.nama} ({k.bobot}%)
                          </span>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 hidden lg:table-cell">
                    {r.tanggalBuka ? r.tanggalBuka.slice(0, 10) : '-'} → {r.tanggalTutup ? r.tanggalTutup.slice(0, 10) : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[r.status]}`}>
                      {STATUS_LABEL[r.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openEdit(r)} className="p-1 text-gray-400 hover:text-primary-600">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(r.id)} disabled={deletingId === r.id}
                        className="p-1 text-gray-400 hover:text-red-600 disabled:opacity-50">
                        {deletingId === r.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">{editTarget ? 'Edit Gelombang' : 'Tambah Gelombang'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
            </div>
            <div className="px-6 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">{error}</div>}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Nama Gelombang *</label>
                  <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Gelombang 1 TA 2025/2026" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Lembaga *</label>
                  <select value={form.lembagaId} onChange={e => setForm(f => ({ ...f, lembagaId: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option value="">-- Pilih Lembaga --</option>
                    {lembagaList.filter(l => l.isActive).map(l => (
                      <option key={l.id} value={l.id}>{l.nama}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tahun</label>
                  <input type="number" value={form.tahun} onChange={e => setForm(f => ({ ...f, tahun: Number(e.target.value) }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Kuota</label>
                  <input type="number" min={0} value={form.kuota} onChange={e => setForm(f => ({ ...f, kuota: Number(e.target.value) }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as GelombangCreateBody['status'] }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option value="DRAFT">Draft</option>
                    <option value="BUKA">Buka</option>
                    <option value="TUTUP">Tutup</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tanggal Buka *</label>
                  <input type="date" value={form.tanggalBuka} onChange={e => setForm(f => ({ ...f, tanggalBuka: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tanggal Tutup *</label>
                  <input type="date" value={form.tanggalTutup} onChange={e => setForm(f => ({ ...f, tanggalTutup: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>

                {/* Komponen Ujian Section */}
                <div className="col-span-2 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-gray-900">Komponen Ujian</h3>
                    <button onClick={addKomponen} className="text-xs text-primary-600 font-bold hover:underline py-1 px-2">+ Tambah Komponen</button>
                  </div>
                  <div className="space-y-2">
                    {form.komponenUjian?.map((komp, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <input 
                          value={komp.nama} 
                          onChange={e => updateKomponen(idx, 'nama', e.target.value)}
                          placeholder="Nama (misal: Wawancara)"
                          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <div className="relative w-24">
                          <input 
                            type="number" 
                            value={komp.bobot} 
                            onChange={e => updateKomponen(idx, 'bobot', Number(e.target.value))}
                            className="w-full border border-gray-300 rounded-lg pl-3 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                          />
                          <span className="absolute right-3 top-2 text-gray-400 text-sm">%</span>
                        </div>
                        <button onClick={() => removeKomponen(idx)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {form.komponenUjian?.length === 0 && (
                      <div className="text-center py-4 bg-gray-50 rounded-xl text-xs text-gray-400">
                        Belum ada komponen ujian. Klik "Tambah Komponen" untuk mulai.
                      </div>
                    )}
                    <div className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-xl">
                      <span className="text-xs font-medium text-gray-600">Total Bobot:</span>
                      <span className={`text-sm font-bold ${form.komponenUjian?.reduce((s, k) => s + k.bobot, 0) === 100 ? 'text-green-600' : 'text-red-600'}`}>
                        {form.komponenUjian?.reduce((s, k) => s + k.bobot, 0) ?? 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg">Batal</button>
              <button onClick={handleSave} disabled={saving}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center gap-1.5">
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
