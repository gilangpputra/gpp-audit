import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Loader2, SlidersHorizontal, ToggleLeft, ToggleRight, AlertCircle } from 'lucide-react'
import {
  listGelombang, listKomponenUjian,
  createKomponenUjian, updateKomponenUjian,
  toggleKomponenUjian, deleteKomponenUjian,
} from '../../lib/ppsbApi'
import type { GelombangItem, KomponenUjianItem } from '../../lib/ppsbApi'

export function KomponenUjianPage() {
  const [gelombangList, setGelombangList] = useState<GelombangItem[]>([])
  const [komponenList, setKomponenList] = useState<KomponenUjianItem[]>([])
  const [selectedGelombang, setSelectedGelombang] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState<KomponenUjianItem | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)

  // Form state
  const [formNama, setFormNama] = useState('')
  const [formBobot, setFormBobot] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    void (async () => {
      const res = await listGelombang()
      setGelombangList(res.data)
      if (res.data.length > 0) setSelectedGelombang(res.data[0].id)
    })()
  }, [])

  useEffect(() => {
    if (!selectedGelombang) { setKomponenList([]); return }
    setLoading(true)
    void listKomponenUjian(selectedGelombang)
      .then(r => setKomponenList(r.data))
      .catch(e => setError(e instanceof Error ? e.message : 'Gagal memuat'))
      .finally(() => setLoading(false))
  }, [selectedGelombang])

  const totalBobot = komponenList.filter(k => k.isActive).reduce((s, k) => s + k.bobot, 0)

  function openCreate() {
    setEditTarget(null)
    setFormNama('')
    setFormBobot('')
    setFormError('')
    setShowModal(true)
  }

  function openEdit(k: KomponenUjianItem) {
    setEditTarget(k)
    setFormNama(k.nama)
    setFormBobot(String(k.bobot))
    setFormError('')
    setShowModal(true)
  }

  async function handleSave() {
    if (!formNama.trim()) { setFormError('Nama wajib diisi'); return }
    const bobot = parseInt(formBobot)
    if (isNaN(bobot) || bobot < 1 || bobot > 100) { setFormError('Bobot harus 1–100'); return }
    setFormError('')
    setSaving(true)
    try {
      if (editTarget) {
        await updateKomponenUjian(editTarget.id, { nama: formNama.trim(), bobot })
      } else {
        await createKomponenUjian({ gelombangId: selectedGelombang, nama: formNama.trim(), bobot })
      }
      const r = await listKomponenUjian(selectedGelombang)
      setKomponenList(r.data)
      setShowModal(false)
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  async function handleToggle(k: KomponenUjianItem) {
    setToggling(k.id)
    try {
      await toggleKomponenUjian(k.id)
      const r = await listKomponenUjian(selectedGelombang)
      setKomponenList(r.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal')
    } finally {
      setToggling(null)
    }
  }

  async function handleDelete(k: KomponenUjianItem) {
    if (!confirm(`Hapus komponen "${k.nama}"?`)) return
    setDeleting(k.id)
    try {
      await deleteKomponenUjian(k.id)
      setKomponenList(prev => prev.filter(x => x.id !== k.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menghapus')
    } finally {
      setDeleting(null)
    }
  }

  const bobotColor = totalBobot === 100 ? 'text-green-600' : totalBobot > 100 ? 'text-red-600' : 'text-amber-600'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-primary-500" />
            Komponen Ujian
          </h1>
          <p className="text-sm text-gray-500">Kelola komponen penilaian dan bobot per gelombang</p>
        </div>
        <button
          disabled={!selectedGelombang}
          onClick={openCreate}
          className="flex items-center gap-1.5 text-sm bg-primary-600 text-white rounded-lg px-3 py-2 hover:bg-primary-700 transition-colors disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Tambah Komponen
        </button>
      </div>

      {/* Pilih Gelombang */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700 shrink-0">Gelombang:</label>
        <select
          value={selectedGelombang}
          onChange={e => setSelectedGelombang(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Pilih gelombang...</option>
          {gelombangList.map(g => (
            <option key={g.id} value={g.id}>{g.nama} ({g.status})</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Bobot Summary */}
      {selectedGelombang && (
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-900">Daftar Komponen</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Total bobot aktif:</span>
              <span className={`text-sm font-bold ${bobotColor}`}>{totalBobot}%</span>
              {totalBobot !== 100 && (
                <span className="text-xs text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full">
                  {totalBobot < 100 ? `kurang ${100 - totalBobot}%` : `lebih ${totalBobot - 100}%`}
                </span>
              )}
            </div>
          </div>

          {/* Bobot bar */}
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
            {komponenList.filter(k => k.isActive).map((k, i) => {
              const colors = ['bg-primary-500', 'bg-green-500', 'bg-amber-500', 'bg-purple-500', 'bg-red-400', 'bg-cyan-500']
              return (
                <div
                  key={k.id}
                  className={`h-full ${colors[i % colors.length]} inline-block`}
                  style={{ width: `${Math.min(k.bobot, 100)}%` }}
                  title={`${k.nama}: ${k.bobot}%`}
                />
              )
            })}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8 gap-2 text-gray-400 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> Memuat...
            </div>
          ) : komponenList.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              Belum ada komponen ujian untuk gelombang ini.
              <br />
              <button onClick={openCreate} className="mt-2 text-primary-600 font-medium hover:underline text-xs">
                + Tambah komponen pertama
              </button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs text-gray-500 font-medium py-2 pr-4">Nama Komponen</th>
                  <th className="text-center text-xs text-gray-500 font-medium py-2 px-4">Bobot</th>
                  <th className="text-center text-xs text-gray-500 font-medium py-2 px-4">Status</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {komponenList.map(k => (
                  <tr key={k.id} className={`hover:bg-gray-50 transition-colors ${!k.isActive ? 'opacity-50' : ''}`}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-gray-900">{k.nama}</p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 font-semibold text-xs">
                        {k.bobot}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleToggle(k)}
                        disabled={toggling === k.id}
                        className="flex items-center gap-1 mx-auto text-xs font-medium transition-colors"
                      >
                        {toggling === k.id ? (
                          <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        ) : k.isActive ? (
                          <><ToggleRight className="w-5 h-5 text-green-500" /><span className="text-green-600">Aktif</span></>
                        ) : (
                          <><ToggleLeft className="w-5 h-5 text-gray-400" /><span className="text-gray-400">Nonaktif</span></>
                        )}
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(k)}
                          className="p-1.5 text-gray-400 hover:text-primary-600 transition-colors rounded-lg hover:bg-primary-50"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(k)}
                          disabled={deleting === k.id}
                          className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50 disabled:opacity-50"
                        >
                          {deleting === k.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={e => { if (e.target === e.currentTarget) setShowModal(false) }}>
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4">
            <h2 className="font-bold text-gray-900 text-lg">
              {editTarget ? 'Edit Komponen' : 'Tambah Komponen Ujian'}
            </h2>
            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg px-3 py-2">
                {formError}
              </div>
            )}
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 font-medium">Nama Komponen *</label>
                <input
                  value={formNama}
                  onChange={e => setFormNama(e.target.value)}
                  placeholder="cth: Akademik, Baca Quran, Wawancara"
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 font-medium">
                  Bobot (%) * &nbsp;
                  <span className="font-normal text-gray-400">
                    Sisa: {100 - totalBobot + (editTarget ? editTarget.bobot : 0)}%
                  </span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={formBobot}
                  onChange={e => setFormBobot(e.target.value)}
                  placeholder="cth: 40"
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                className="flex-1 text-sm border border-gray-300 rounded-lg py-2 hover:bg-gray-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 text-sm bg-primary-600 text-white rounded-lg py-2 hover:bg-primary-700 disabled:opacity-50"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
