import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { useAcademicStore } from '../../../store/academicStore'
import type { Kelas, JenisKelaminKelas, LembagaId } from '@shared/types'
import { Plus, Search, X } from 'lucide-react'

const GENDER_LABEL: Record<JenisKelaminKelas, string> = {
  PUTRA: 'Putra', PUTRI: 'Putri', CAMPURAN: 'Campuran',
}

function KelasModal({ kelas, onClose }: { kelas?: Kelas; onClose: () => void }) {
  const { addClass, updateClass } = useAcademicStore()
  const taAktif = db.tahunAjaran.find(t => t.status === 'AKTIF')

  const [nama, setNama]       = useState(kelas?.nama ?? '')
  const [lembaga, setLembaga] = useState<LembagaId>(kelas?.lembagaId as LembagaId ?? 'MTs')
  const [tingkat, setTingkat] = useState(kelas?.tingkat?.toString() ?? '7')
  const [taId, setTaId]       = useState(kelas?.tahunAjaranId ?? taAktif?.id ?? '')
  const [gender, setGender]   = useState<JenisKelaminKelas>(kelas?.jenisKelamin ?? 'PUTRA')
  const [kapasitas, setKap]   = useState(kelas?.kapasitas?.toString() ?? '30')
  const [waliId, setWaliId]   = useState(kelas?.waliKelasId ?? '')
  const [error, setError]     = useState('')

  function handleSave() {
    if (!nama || !taId || !tingkat || !kapasitas) { setError('Nama, tingkat, kapasitas, dan tahun ajaran wajib diisi'); return }
    const duplikat = db.kelas.find(k => k.nama === nama && k.tahunAjaranId === taId && k.id !== kelas?.id)
    if (duplikat) { setError(`Kelas ${nama} sudah ada di tahun ajaran ini`); return }

    const data = {
      nama, lembagaId: lembaga, tingkat: parseInt(tingkat), tahunAjaranId: taId,
      jenisKelamin: gender, kapasitas: parseInt(kapasitas),
      waliKelasId: waliId || undefined, isActive: true,
    }
    kelas ? updateClass(kelas.id, data) : addClass(data)
    onClose()
  }

  const guruList = db.staf.filter(s => s.aktif)

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">{kelas ? 'Edit Kelas' : 'Tambah Kelas'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{error}</p>}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Nama Kelas</label>
            <input value={nama} onChange={e => setNama(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="VII-A" />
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
            <label className="text-xs font-medium text-gray-600 block mb-1">Tingkat</label>
            <input type="number" min={1} max={12} value={tingkat} onChange={e => setTingkat(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Kapasitas</label>
            <input type="number" min={1} value={kapasitas} onChange={e => setKap(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Jenis Kelamin</label>
            <select value={gender} onChange={e => setGender(e.target.value as JenisKelaminKelas)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="PUTRA">Putra</option>
              <option value="PUTRI">Putri</option>
              <option value="CAMPURAN">Campuran</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Tahun Ajaran</label>
            <select value={taId} onChange={e => setTaId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              {db.tahunAjaran.map(ta => <option key={ta.id} value={ta.id}>{ta.nama}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-600 block mb-1">Wali Kelas (opsional)</label>
            <select value={waliId} onChange={e => setWaliId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">— Belum Ditentukan —</option>
              {guruList.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
          <button onClick={handleSave} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            {kelas ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function KelasPage() {
  const { deactivateClass } = useAcademicStore()
  const taAktif = db.tahunAjaran.find(t => t.status === 'AKTIF')

  const [search, setSearch]         = useState('')
  const [filterTaId, setFilterTaId] = useState(taAktif?.id ?? '')
  const [filterLembaga, setFilterLembaga] = useState('')
  const [showNonaktif, setShowNonaktif]   = useState(false)
  const [showModal, setShowModal]         = useState(false)
  const [editKelas, setEditKelas]         = useState<Kelas | undefined>()
  const [confirmId, setConfirmId]         = useState<string | null>(null)
  const [, forceRender]                   = useState(0)

  const kelasList = useMemo(() => {
    return db.kelas.filter(k => {
      if (!showNonaktif && !k.isActive) return false
      if (filterTaId && k.tahunAjaranId !== filterTaId) return false
      if (filterLembaga && k.lembagaId !== filterLembaga) return false
      if (search && !k.nama.toLowerCase().includes(search.toLowerCase())) return false
      return true
    }).sort((a, b) => a.nama.localeCompare(b.nama))
  }, [search, filterTaId, filterLembaga, showNonaktif])

  function countSantri(kelasNama: string) {
    return db.masterSantri.filter(s => s.status === 'AKTIF' && s.kelas === kelasNama).length
  }

  function handleNonaktif(id: string, kelasNama: string) {
    const count = countSantri(kelasNama)
    if (count > 0) {
      setConfirmId(id)
    } else {
      deactivateClass(id)
      forceRender(n => n + 1)
    }
  }

  const confirmKelas = db.kelas.find(k => k.id === confirmId)

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900">Kelas</h1>
        <button onClick={() => { setEditKelas(undefined); setShowModal(true) }}
          className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Kelas
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Cari kelas..." />
        </div>
        <select value={filterTaId} onChange={e => setFilterTaId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Tahun Ajaran</option>
          {db.tahunAjaran.map(ta => <option key={ta.id} value={ta.id}>{ta.nama}</option>)}
        </select>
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
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Nama Kelas</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Lembaga</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Tingkat</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Jenis</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Wali Kelas</th>
              <th className="text-center py-3 px-4 font-medium text-gray-500 text-xs">Kapasitas</th>
              <th className="text-center py-3 px-4 font-medium text-gray-500 text-xs">Santri</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Status</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500 text-xs">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {kelasList.length === 0 ? (
              <tr><td colSpan={9} className="py-10 text-center text-sm text-gray-400">Tidak ada kelas ditemukan</td></tr>
            ) : kelasList.map(k => {
              const wali = k.waliKelasId ? db.staf.find(s => s.id === k.waliKelasId) : null
              const jumlahSantri = countSantri(k.nama)
              return (
                <tr key={k.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4 font-semibold text-gray-800">{k.nama}</td>
                  <td className="py-3 px-4 text-gray-600">{k.lembagaId}</td>
                  <td className="py-3 px-4 text-gray-600">{k.tingkat}</td>
                  <td className="py-3 px-4 text-gray-600">{GENDER_LABEL[k.jenisKelamin]}</td>
                  <td className="py-3 px-4 text-gray-600">{wali?.nama ?? <span className="text-gray-300">—</span>}</td>
                  <td className="py-3 px-4 text-center text-gray-600">{k.kapasitas}</td>
                  <td className="py-3 px-4 text-center font-semibold text-gray-800">{jumlahSantri}</td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${k.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {k.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => { setEditKelas(k); setShowModal(true) }}
                      className="text-xs text-primary-600 hover:text-primary-800 mr-3">Edit</button>
                    {k.isActive && (
                      <button onClick={() => handleNonaktif(k.id, k.nama)}
                        className="text-xs text-red-500 hover:text-red-700">Nonaktifkan</button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <KelasModal kelas={editKelas} onClose={() => { setShowModal(false); forceRender(n => n + 1) }} />
      )}

      {/* Konfirmasi nonaktifkan kelas berisi santri */}
      {confirmId && confirmKelas && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5">
            <h2 className="font-bold text-gray-900 mb-2">Nonaktifkan Kelas?</h2>
            <p className="text-sm text-gray-600">
              Kelas <strong>{confirmKelas.nama}</strong> memiliki{' '}
              <strong>{countSantri(confirmKelas.nama)} santri aktif</strong>.
              Yakin inaktifkan?
            </p>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setConfirmId(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={() => {
                deactivateClass(confirmId)
                setConfirmId(null)
                forceRender(n => n + 1)
              }} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">
                Nonaktifkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
