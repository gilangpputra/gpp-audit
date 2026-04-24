import { useState, useMemo } from 'react'
import { Plus, Edit2, ToggleLeft, ToggleRight, Users } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { ProgramBeasiswa, JenisBeasiswa, StatusProgramBeasiswa } from '@shared/types'

interface FormState {
  nama: string
  deskripsi: string
  jenis: JenisBeasiswa
  besaranPersen: string
  besaranNominal: string
  sumberDana: string
  tglMulai: string
  tglSelesai: string
  kuota: string
  kriteria: string
  status: StatusProgramBeasiswa
}

const DEFAULT_FORM: FormState = {
  nama: '', deskripsi: '', jenis: 'POTONGAN_TAGIHAN',
  besaranPersen: '', besaranNominal: '',
  sumberDana: '', tglMulai: '', tglSelesai: '',
  kuota: '', kriteria: '', status: 'AKTIF',
}

function getStatusBadge(status: StatusProgramBeasiswa) {
  if (status === 'AKTIF')    return 'bg-emerald-100 text-emerald-700'
  if (status === 'DRAFT')    return 'bg-gray-100 text-gray-600'
  return 'bg-red-100 text-red-700'
}

export function ProgramBeasiswaPage() {
  const [programs, setPrograms] = useState<ProgramBeasiswa[]>(() => [...db.programBeasiswa])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<StatusProgramBeasiswa | 'SEMUA'>('SEMUA')
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(DEFAULT_FORM)
  const [toast, setToast] = useState<string | null>(null)

  const filtered = useMemo(() => programs.filter(p => {
    if (filterStatus !== 'SEMUA' && p.status !== filterStatus) return false
    if (search && !p.nama.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [programs, filterStatus, search])

  const stats = useMemo(() => ({
    total: programs.length,
    aktif: programs.filter(p => p.status === 'AKTIF').length,
    draft: programs.filter(p => p.status === 'DRAFT').length,
    nonaktif: programs.filter(p => p.status === 'NONAKTIF').length,
  }), [programs])

  function countPenerima(programId: string) {
    return db.penerimaanBeasiswaFinance.filter(p => p.programId === programId && p.status === 'AKTIF').length
  }

  function openAdd() { setEditId(null); setForm(DEFAULT_FORM); setShowModal(true) }
  function openEdit(p: ProgramBeasiswa) {
    setEditId(p.id)
    setForm({
      nama: p.nama, deskripsi: p.deskripsi, jenis: p.jenis,
      besaranPersen: p.besaranPersen?.toString() ?? '',
      besaranNominal: p.besaranNominal?.toString() ?? '',
      sumberDana: p.sumberDana, tglMulai: p.tglMulai,
      tglSelesai: p.tglSelesai ?? '', kuota: p.kuota?.toString() ?? '',
      kriteria: p.kriteria, status: p.status,
    })
    setShowModal(true)
  }

  function handleSave() {
    if (!form.nama || !form.sumberDana || !form.tglMulai) {
      setToast('Nama, Sumber Dana, dan Tanggal Mulai wajib diisi'); setTimeout(() => setToast(null), 3000); return
    }
    const now = new Date().toISOString()
    if (editId) {
      const idx = db.programBeasiswa.findIndex(p => p.id === editId)
      if (idx >= 0) {
        db.programBeasiswa[idx] = { ...db.programBeasiswa[idx], ...buildProgram(form, now, editId) }
      }
    } else {
      db.programBeasiswa.push(buildProgram(form, now, generateId('prog-bsw')))
    }
    persistDb()
    setPrograms([...db.programBeasiswa])
    setShowModal(false)
    setToast(editId ? 'Program diperbarui' : 'Program ditambahkan'); setTimeout(() => setToast(null), 3000)
  }

  function buildProgram(f: FormState, now: string, id: string): ProgramBeasiswa {
    return {
      id, nama: f.nama, deskripsi: f.deskripsi, jenis: f.jenis,
      besaranPersen: f.jenis === 'POTONGAN_TAGIHAN' && f.besaranPersen ? Number(f.besaranPersen) : undefined,
      besaranNominal: f.jenis === 'BANTUAN_DANA' && f.besaranNominal ? Number(f.besaranNominal) : undefined,
      sumberDana: f.sumberDana, tglMulai: f.tglMulai,
      tglSelesai: f.tglSelesai || undefined, kuota: f.kuota ? Number(f.kuota) : undefined,
      kriteria: f.kriteria, status: f.status, createdAt: now, updatedAt: now,
    }
  }

  function toggleStatus(id: string) {
    const idx = db.programBeasiswa.findIndex(p => p.id === id)
    if (idx < 0) return
    const cur = db.programBeasiswa[idx].status
    db.programBeasiswa[idx].status = cur === 'AKTIF' ? 'NONAKTIF' : 'AKTIF'
    db.programBeasiswa[idx].updatedAt = new Date().toISOString()
    persistDb()
    setPrograms([...db.programBeasiswa])
  }

  return (
    <div className="space-y-5">
      {toast && <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-sm shadow-lg">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Program Beasiswa</h2>
          <p className="text-sm text-gray-500">Kelola program beasiswa dan keringanan biaya</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Tambah Program
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total', val: stats.total, color: 'text-gray-800' },
          { label: 'Aktif', val: stats.aktif, color: 'text-emerald-600' },
          { label: 'Draft', val: stats.draft, color: 'text-gray-500' },
          { label: 'Nonaktif', val: stats.nonaktif, color: 'text-red-500' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-gray-100 rounded-xl p-3 text-center">
            <p className={`text-xl font-bold ${s.color}`}>{s.val}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Cari program..."
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 w-56"
        />
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value as StatusProgramBeasiswa | 'SEMUA')}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none"
        >
          <option value="SEMUA">Semua Status</option>
          <option value="AKTIF">Aktif</option>
          <option value="DRAFT">Draft</option>
          <option value="NONAKTIF">Nonaktif</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Nama Program</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500">Jenis</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500">Besaran</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500">Sumber Dana</th>
                <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500">Kuota</th>
                <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500">Penerima</th>
                <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500">Status</th>
                <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400 text-sm">Tidak ada program.</td></tr>
              ) : filtered.map(p => (
                <tr key={p.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{p.nama}</p>
                    <p className="text-xs text-gray-400 truncate max-w-48">{p.deskripsi}</p>
                  </td>
                  <td className="px-3 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.jenis === 'POTONGAN_TAGIHAN' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                      {p.jenis === 'POTONGAN_TAGIHAN' ? 'Potongan' : 'Bantuan Dana'}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-700">
                    {p.jenis === 'POTONGAN_TAGIHAN' ? `${p.besaranPersen ?? '-'}%` : formatRupiah(p.besaranNominal ?? 0)}
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-600">{p.sumberDana}</td>
                  <td className="px-3 py-3 text-center text-sm text-gray-600">{p.kuota ?? '∞'}</td>
                  <td className="px-3 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Users className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-sm text-gray-700">{countPenerima(p.id)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusBadge(p.status)}`}>{p.status}</span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(p)} className="text-gray-400 hover:text-blue-600 transition-colors" title="Edit">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => toggleStatus(p.id)} className="text-gray-400 hover:text-emerald-600 transition-colors" title="Toggle status">
                        {p.status === 'AKTIF' ? <ToggleRight className="w-4 h-4 text-emerald-500" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">{editId ? 'Edit Program' : 'Tambah Program Beasiswa'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nama Program *</label>
                <input value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea value={form.deskripsi} onChange={e => setForm({ ...form, deskripsi: e.target.value })}
                  rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Jenis *</label>
                <div className="flex gap-4">
                  {(['POTONGAN_TAGIHAN', 'BANTUAN_DANA'] as JenisBeasiswa[]).map(j => (
                    <label key={j} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="jenis" value={j} checked={form.jenis === j}
                        onChange={() => setForm({ ...form, jenis: j })} className="text-primary" />
                      <span className="text-sm text-gray-700">{j === 'POTONGAN_TAGIHAN' ? 'Potongan Tagihan' : 'Bantuan Dana'}</span>
                    </label>
                  ))}
                </div>
              </div>
              {form.jenis === 'POTONGAN_TAGIHAN' ? (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Besaran Persen (%)</label>
                  <input type="number" min={1} max={100} value={form.besaranPersen}
                    onChange={e => setForm({ ...form, besaranPersen: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Besaran Nominal (Rp)</label>
                  <input type="number" min={0} value={form.besaranNominal}
                    onChange={e => setForm({ ...form, besaranNominal: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Sumber Dana *</label>
                  <input value={form.sumberDana} onChange={e => setForm({ ...form, sumberDana: e.target.value })}
                    placeholder="Yayasan, Donasi, Wakaf..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Kuota (kosongkan = tak terbatas)</label>
                  <input type="number" min={1} value={form.kuota} onChange={e => setForm({ ...form, kuota: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tgl Mulai *</label>
                  <input type="date" value={form.tglMulai} onChange={e => setForm({ ...form, tglMulai: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tgl Selesai (opsional)</label>
                  <input type="date" value={form.tglSelesai} onChange={e => setForm({ ...form, tglSelesai: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kriteria</label>
                <textarea value={form.kriteria} onChange={e => setForm({ ...form, kriteria: e.target.value })}
                  rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as StatusProgramBeasiswa })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="AKTIF">Aktif</option>
                  <option value="DRAFT">Draft</option>
                  <option value="NONAKTIF">Nonaktif</option>
                </select>
              </div>
            </div>
            <div className="px-5 pb-5 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">Batal</button>
              <button onClick={handleSave} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
