import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { useAcademicStore } from '../../../store/academicStore'
import type { MataPelajaran, KomponenNilai, KomponenNilaiType, LembagaId } from '@shared/types'
import { Plus, Search, Trash2, X } from 'lucide-react'

const TIPE_OPTIONS: KomponenNilaiType[] = ['TUGAS', 'UTS', 'UAS', 'PRAKTIK']
const TIPE_LABEL: Record<KomponenNilaiType, string> = {
  TUGAS: 'Tugas', UTS: 'UTS', UAS: 'UAS', PRAKTIK: 'Praktik',
}

function MapelModal({ mapel, onClose }: { mapel?: MataPelajaran; onClose: () => void }) {
  const { addMapel, updateMapel } = useAcademicStore()

  const [nama, setNama]         = useState(mapel?.nama ?? '')
  const [kode, setKode]         = useState(mapel?.kode ?? '')
  const [lembaga, setLembaga]   = useState<LembagaId>(mapel?.lembagaId as LembagaId ?? 'MTs')
  const [kkm, setKkm]           = useState(mapel?.kkm?.toString() ?? '75')
  const [komponen, setKomponen] = useState<KomponenNilai[]>(
    mapel?.komponenNilai ?? [
      { tipe: 'TUGAS', bobot: 20, label: 'Tugas Harian' },
      { tipe: 'UTS',   bobot: 30, label: 'UTS' },
      { tipe: 'UAS',   bobot: 40, label: 'UAS' },
      { tipe: 'PRAKTIK', bobot: 10, label: 'Praktik' },
    ]
  )
  const [error, setError] = useState('')

  const totalBobot = komponen.reduce((sum, k) => sum + (Number(k.bobot) || 0), 0)
  const bobotOk    = totalBobot === 100

  function addKomponen() {
    if (komponen.length >= 5) return
    setKomponen(prev => [...prev, { tipe: 'TUGAS', bobot: 0, label: '' }])
  }

  function updateKomponen(idx: number, field: keyof KomponenNilai, value: string) {
    setKomponen(prev => prev.map((k, i) =>
      i === idx ? { ...k, [field]: field === 'bobot' ? Number(value) : value } : k
    ))
  }

  function removeKomponen(idx: number) {
    if (komponen.length <= 1) return
    setKomponen(prev => prev.filter((_, i) => i !== idx))
  }

  function handleSave() {
    if (!nama || !kode || !kkm) { setError('Nama, kode, dan KKM wajib diisi'); return }
    if (!bobotOk) { setError(`Total bobot harus 100% (saat ini ${totalBobot}%)`); return }
    const duplikat = db.mataPelajaran.find(m => m.kode === kode.toUpperCase() && m.lembagaId === lembaga && m.id !== mapel?.id)
    if (duplikat) { setError(`Kode ${kode.toUpperCase()} sudah digunakan di ${lembaga}`); return }

    const data = {
      nama, kode: kode.toUpperCase(), lembagaId: lembaga,
      kkm: parseInt(kkm), komponenNilai: komponen, isActive: true,
    }
    mapel ? updateMapel(mapel.id, data) : addMapel(data)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">{mapel ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{error}</p>}

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Nama Mata Pelajaran</label>
            <input value={nama} onChange={e => setNama(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Matematika" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Kode</label>
            <input value={kode} onChange={e => setKode(e.target.value.toUpperCase())}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="MTK" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Lembaga</label>
            <select value={lembaga} onChange={e => setLembaga(e.target.value as LembagaId)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="MI">MI</option>
              <option value="MTs">MTs</option>
              <option value="MA">MA</option>
              <option value="SMK">SMK</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">KKM (0–100)</label>
            <input type="number" min={0} max={100} value={kkm} onChange={e => setKkm(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
        </div>

        {/* Komponen Nilai */}
        <div className="border border-gray-200 rounded-lg p-3 mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-gray-700">Komponen Nilai</h3>
            <span className={`text-xs font-semibold ${bobotOk ? 'text-green-600' : 'text-orange-600'}`}>
              Total: {totalBobot}% {!bobotOk && `— ${totalBobot < 100 ? `kurang ${100 - totalBobot}%` : `lebih ${totalBobot - 100}%`}`}
            </span>
          </div>
          <div className="space-y-2">
            {komponen.map((k, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select value={k.tipe} onChange={e => updateKomponen(idx, 'tipe', e.target.value)}
                  className="w-28 border border-gray-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500">
                  {TIPE_OPTIONS.map(t => <option key={t} value={t}>{TIPE_LABEL[t]}</option>)}
                </select>
                <input value={k.label} onChange={e => updateKomponen(idx, 'label', e.target.value)}
                  className="flex-1 border border-gray-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500"
                  placeholder="Label (misal: Tugas Harian)" />
                <div className="flex items-center gap-1">
                  <input type="number" min={0} max={100} value={k.bobot}
                    onChange={e => updateKomponen(idx, 'bobot', e.target.value)}
                    className="w-16 border border-gray-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500" />
                  <span className="text-xs text-gray-400">%</span>
                </div>
                <button onClick={() => removeKomponen(idx)} disabled={komponen.length <= 1}
                  className="text-gray-300 hover:text-red-400 disabled:opacity-30">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          {komponen.length < 5 && (
            <button onClick={addKomponen}
              className="mt-2 text-xs text-primary-600 hover:text-primary-800 flex items-center gap-1">
              <Plus className="w-3 h-3" /> Tambah Komponen
            </button>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
          <button onClick={handleSave} disabled={!bobotOk}
            className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed">
            {mapel ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function MataPelajaranPage() {
  const { deactivateMapel } = useAcademicStore()

  const [search, setSearch]               = useState('')
  const [filterLembaga, setFilterLembaga] = useState('')
  const [showNonaktif, setShowNonaktif]   = useState(false)
  const [showModal, setShowModal]         = useState(false)
  const [editMapel, setEditMapel]         = useState<MataPelajaran | undefined>()
  const [, forceRender]                   = useState(0)

  const mapelList = useMemo(() => {
    return db.mataPelajaran.filter(m => {
      if (!showNonaktif && !m.isActive) return false
      if (filterLembaga && m.lembagaId !== filterLembaga) return false
      if (search && !m.nama.toLowerCase().includes(search.toLowerCase()) && !m.kode.toLowerCase().includes(search.toLowerCase())) return false
      return true
    }).sort((a, b) => a.kode.localeCompare(b.kode))
  }, [search, filterLembaga, showNonaktif])

  function formatKomponen(k: MataPelajaran) {
    return k.komponenNilai.map(c => `${c.label} ${c.bobot}%`).join(' · ')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900">Mata Pelajaran</h1>
        <button onClick={() => { setEditMapel(undefined); setShowModal(true) }}
          className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Mata Pelajaran
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Cari nama/kode..." />
        </div>
        <select value={filterLembaga} onChange={e => setFilterLembaga(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Lembaga</option>
          <option value="MI">MI</option>
          <option value="MTs">MTs</option>
          <option value="MA">MA</option>
          <option value="SMK">SMK</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input type="checkbox" checked={showNonaktif} onChange={e => setShowNonaktif(e.target.checked)}
            className="rounded border-gray-300 text-primary-600" />
          Tampilkan Nonaktif
        </label>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100 bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Kode</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Nama</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Lembaga</th>
              <th className="text-center py-3 px-4 font-medium text-gray-500 text-xs">KKM</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Komponen Nilai</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Status</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500 text-xs">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {mapelList.length === 0 ? (
              <tr><td colSpan={7} className="py-10 text-center text-sm text-gray-400">Tidak ada mata pelajaran ditemukan</td></tr>
            ) : mapelList.map(m => (
              <tr key={m.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-3 px-4 font-mono font-bold text-primary-700 text-xs">{m.kode}</td>
                <td className="py-3 px-4 font-medium text-gray-800">{m.nama}</td>
                <td className="py-3 px-4 text-gray-600">{m.lembagaId}</td>
                <td className="py-3 px-4 text-center font-semibold text-gray-800">{m.kkm}</td>
                <td className="py-3 px-4 text-xs text-gray-500 max-w-xs truncate">{formatKomponen(m)}</td>
                <td className="py-3 px-4">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${m.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {m.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => { setEditMapel(m); setShowModal(true) }}
                    className="text-xs text-primary-600 hover:text-primary-800 mr-3">Edit</button>
                  {m.isActive && (
                    <button onClick={() => { deactivateMapel(m.id); forceRender(n => n + 1) }}
                      className="text-xs text-red-500 hover:text-red-700">Nonaktifkan</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <MapelModal mapel={editMapel} onClose={() => { setShowModal(false); forceRender(n => n + 1) }} />
      )}
    </div>
  )
}
