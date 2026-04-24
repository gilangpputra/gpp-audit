import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import type { TipeSoal, TingkatKesulitan } from '@shared/types'
import { addBankSoal, updateBankSoal } from '../../../store/academicStoreLanjutan'

const TIPE_BADGE = {
  PILIHAN_GANDA: 'bg-blue-100 text-blue-700',
  ESSAY:         'bg-purple-100 text-purple-700',
}
const SULIT_BADGE = {
  MUDAH: 'bg-green-100 text-green-700',
  SEDANG: 'bg-yellow-100 text-yellow-700',
  SULIT: 'bg-red-100 text-red-700',
}

const defaultForm = {
  mataPelajaranId: '',
  tipe: 'PILIHAN_GANDA' as TipeSoal,
  tingkatKesulitan: 'SEDANG' as TingkatKesulitan,
  pertanyaan: '',
  pilihan: ['', '', '', ''],
  jawabanBenar: '',
  poin: 10,
}

export function BankSoalPage() {
  const semuaMapel = db.mataPelajaran.filter(m => m.isActive)
  const [filterMapelId, setFilterMapelId] = useState('')
  const [filterTipe, setFilterTipe] = useState<TipeSoal | ''>('')
  const [filterSulit, setFilterSulit] = useState<TingkatKesulitan | ''>('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...defaultForm })

  const filtered = useMemo(() => {
    return db.bankSoal.filter(b => {
      if (filterMapelId && b.mataPelajaranId !== filterMapelId) return false
      if (filterTipe && b.tipe !== filterTipe) return false
      if (filterSulit && b.tingkatKesulitan !== filterSulit) return false
      return true
    })
  }, [filterMapelId, filterTipe, filterSulit])

  function openEdit(id: string) {
    const b = db.bankSoal.find(s => s.id === id)
    if (!b) return
    setForm({
      mataPelajaranId: b.mataPelajaranId,
      tipe: b.tipe,
      tingkatKesulitan: b.tingkatKesulitan,
      pertanyaan: b.pertanyaan,
      pilihan: b.pilihan ?? ['', '', '', ''],
      jawabanBenar: b.jawabanBenar,
      poin: b.poin,
    })
    setEditId(id)
    setShowModal(true)
  }

  function handleSave() {
    if (!form.pertanyaan || !form.mataPelajaranId) return
    const payload = {
      mataPelajaranId: form.mataPelajaranId,
      tipe: form.tipe,
      tingkatKesulitan: form.tingkatKesulitan,
      pertanyaan: form.pertanyaan,
      pilihan: form.tipe === 'PILIHAN_GANDA' ? form.pilihan.filter(p => p.trim()) : undefined,
      jawabanBenar: form.jawabanBenar,
      poin: form.poin,
      createdBy: 'staf-003',
    }
    if (editId) {
      updateBankSoal(editId, payload)
    } else {
      addBankSoal(payload)
    }
    setShowModal(false)
    setEditId(null)
    setForm({ ...defaultForm })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800">Bank Soal</h1>
        <button onClick={() => { setForm({ ...defaultForm }); setEditId(null); setShowModal(true) }}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
          + Tambah Soal
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Mata Pelajaran</label>
            <select value={filterMapelId} onChange={e => setFilterMapelId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Semua --</option>
              {semuaMapel.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Tipe</label>
            <select value={filterTipe} onChange={e => setFilterTipe(e.target.value as TipeSoal | '')}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Semua --</option>
              <option value="PILIHAN_GANDA">Pilihan Ganda</option>
              <option value="ESSAY">Essay</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Tingkat Kesulitan</label>
            <select value={filterSulit} onChange={e => setFilterSulit(e.target.value as TingkatKesulitan | '')}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Semua --</option>
              <option value="MUDAH">Mudah</option>
              <option value="SEDANG">Sedang</option>
              <option value="SULIT">Sulit</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-xs">
            <tr>
              <th className="px-3 py-2 text-left w-8">No</th>
              <th className="px-3 py-2 text-left">Pertanyaan</th>
              <th className="px-3 py-2 text-center">Tipe</th>
              <th className="px-3 py-2 text-center">Kesulitan</th>
              <th className="px-3 py-2 text-center">Poin</th>
              <th className="px-3 py-2 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400">Belum ada soal.</td></tr>
            ) : filtered.map((b, i) => (
              <>
                <tr key={b.id}
                  className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setExpandedId(expandedId === b.id ? null : b.id)}>
                  <td className="px-3 py-2 text-gray-400 text-xs">{i + 1}</td>
                  <td className="px-3 py-2 text-gray-700 max-w-xs">
                    {b.pertanyaan.length > 80 ? b.pertanyaan.slice(0, 80) + '...' : b.pertanyaan}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${TIPE_BADGE[b.tipe]}`}>
                      {b.tipe === 'PILIHAN_GANDA' ? 'PG' : 'Essay'}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${SULIT_BADGE[b.tingkatKesulitan]}`}>
                      {b.tingkatKesulitan}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-center font-semibold">{b.poin}</td>
                  <td className="px-3 py-2 text-center">
                    <button onClick={e => { e.stopPropagation(); openEdit(b.id) }}
                      className="text-xs text-primary-600 hover:underline">Edit</button>
                  </td>
                </tr>
                {expandedId === b.id && (
                  <tr className="bg-blue-50">
                    <td colSpan={6} className="px-6 py-3">
                      <div className="text-sm text-gray-700 mb-2"><strong>Pertanyaan:</strong> {b.pertanyaan}</div>
                      {b.pilihan && (
                        <div className="mb-2">
                          <strong className="text-sm text-gray-600">Pilihan:</strong>
                          <ul className="ml-4 mt-1 space-y-0.5">
                            {b.pilihan.map((p, pi) => (
                              <li key={pi} className={`text-sm ${p === b.jawabanBenar ? 'text-green-700 font-semibold' : 'text-gray-600'}`}>
                                {String.fromCharCode(65 + pi)}. {p} {p === b.jawabanBenar ? '✓' : ''}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {b.tipe === 'ESSAY' && (
                        <div className="text-sm text-gray-600"><strong>Kunci Jawaban:</strong> {b.jawabanBenar}</div>
                      )}
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold">{editId ? 'Edit Soal' : 'Tambah Soal Baru'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 text-xl">×</button>
            </div>
            <div className="p-6 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Mata Pelajaran</label>
                  <select value={form.mataPelajaranId} onChange={e => setForm(f => ({ ...f, mataPelajaranId: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                    <option value="">-- Pilih --</option>
                    {semuaMapel.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Tipe</label>
                  <select value={form.tipe} onChange={e => setForm(f => ({ ...f, tipe: e.target.value as TipeSoal }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                    <option value="PILIHAN_GANDA">Pilihan Ganda</option>
                    <option value="ESSAY">Essay</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Kesulitan</label>
                  <select value={form.tingkatKesulitan} onChange={e => setForm(f => ({ ...f, tingkatKesulitan: e.target.value as TingkatKesulitan }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                    <option value="MUDAH">Mudah</option>
                    <option value="SEDANG">Sedang</option>
                    <option value="SULIT">Sulit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Poin</label>
                  <input type="number" value={form.poin} onChange={e => setForm(f => ({ ...f, poin: Number(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Pertanyaan</label>
                <textarea rows={3} value={form.pertanyaan} onChange={e => setForm(f => ({ ...f, pertanyaan: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              {form.tipe === 'PILIHAN_GANDA' && (
                <div className="space-y-2">
                  <label className="block text-xs text-gray-500">Pilihan</label>
                  {form.pilihan.map((p, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <span className="text-xs text-gray-400 w-5">{String.fromCharCode(65 + i)}.</span>
                      <input type="text" value={p} onChange={e => {
                        const newP = [...form.pilihan]; newP[i] = e.target.value
                        setForm(f => ({ ...f, pilihan: newP }))
                      }} className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm" />
                      <input type="radio" name="jawaban" checked={form.jawabanBenar === p}
                        onChange={() => setForm(f => ({ ...f, jawabanBenar: p }))}
                        className="w-4 h-4" title="Tandai jawaban benar" />
                    </div>
                  ))}
                </div>
              )}
              {form.tipe === 'ESSAY' && (
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Kunci Jawaban</label>
                  <textarea rows={3} value={form.jawabanBenar} onChange={e => setForm(f => ({ ...f, jawabanBenar: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">Batal</button>
                <button onClick={handleSave}
                  disabled={!form.pertanyaan || !form.mataPelajaranId}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-40">
                  Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
