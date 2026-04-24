import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { formatRupiah, formatTanggal } from '@shared/index'
import { useAsetStore } from '../../../store/asetStore'
import { Plus, Search, X, Wrench, ChevronRight } from 'lucide-react'
import type { Aset, StatusAset, SumberPerolehanAset } from '@shared/types'

const STATUS_COLOR: Record<StatusAset, string> = {
  AKTIF: 'bg-green-100 text-green-700',
  DALAM_PERBAIKAN: 'bg-yellow-100 text-yellow-700',
  TIDAK_LAYAK: 'bg-red-100 text-red-700',
  DIHAPUSKAN: 'bg-gray-100 text-gray-600',
}
const STATUS_LABEL: Record<StatusAset, string> = {
  AKTIF: 'Aktif', DALAM_PERBAIKAN: 'Dalam Perbaikan', TIDAK_LAYAK: 'Tidak Layak', DIHAPUSKAN: 'Dihapuskan',
}

export function DaftarAsetPage() {
  const { addAset, updateAset, updateStatusAset } = useAsetStore()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterKat, setFilterKat] = useState('')
  const [selected, setSelected] = useState<Aset | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [statusTarget, setStatusTarget] = useState<StatusAset>('AKTIF')
  const [editMode, setEditMode] = useState(false)
  const [, forceUpdate] = useState(0)

  const [form, setForm] = useState({
    namaAset: '', kategoriId: '', sumberPerolehan: 'PEMBELIAN' as SumberPerolehanAset,
    tanggalPerolehan: '', nilaiPerolehan: '', masaManfaat: '', nilaiSisa: '0',
    lokasi: '', penanggungJawab: '', nomorSeri: '', deskripsi: '',
  })

  const filtered = useMemo(() => db.aset.filter(a => {
    if (filterStatus && a.status !== filterStatus) return false
    if (filterKat && a.kategoriId !== filterKat) return false
    if (search && !a.namaAset.toLowerCase().includes(search.toLowerCase()) &&
        !a.kodeAset.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [search, filterStatus, filterKat, forceUpdate])

  function handleAdd() {
    addAset({
      namaAset: form.namaAset, kategoriId: form.kategoriId,
      status: 'AKTIF', sumberPerolehan: form.sumberPerolehan,
      tanggalPerolehan: form.tanggalPerolehan, nilaiPerolehan: Number(form.nilaiPerolehan),
      masaManfaat: Number(form.masaManfaat), nilaiSisa: Number(form.nilaiSisa),
      lokasi: form.lokasi, penanggungJawab: form.penanggungJawab,
      nomorSeri: form.nomorSeri || undefined, deskripsi: form.deskripsi || undefined,
      createdBy: 'staf-001',
    })
    setShowModal(false)
    resetForm()
    forceUpdate(n => n + 1)
  }

  function handleEdit() {
    if (!selected) return
    updateAset(selected.id, {
      namaAset: form.namaAset, lokasi: form.lokasi, penanggungJawab: form.penanggungJawab,
      nomorSeri: form.nomorSeri || undefined, deskripsi: form.deskripsi || undefined,
    }, 'staf-001')
    const updated = db.aset.find(a => a.id === selected.id)!
    setSelected(updated)
    setEditMode(false)
    forceUpdate(n => n + 1)
  }

  function handleStatusChange() {
    if (!selected) return
    updateStatusAset(selected.id, statusTarget, '', 'staf-001')
    const updated = db.aset.find(a => a.id === selected.id)!
    setSelected(updated)
    setShowStatusModal(false)
    forceUpdate(n => n + 1)
  }

  function openEdit(a: Aset) {
    setForm(f => ({ ...f, namaAset: a.namaAset, lokasi: a.lokasi, penanggungJawab: a.penanggungJawab, nomorSeri: a.nomorSeri ?? '', deskripsi: a.deskripsi ?? '' }))
    setEditMode(true)
  }

  function resetForm() {
    setForm({ namaAset: '', kategoriId: '', sumberPerolehan: 'PEMBELIAN', tanggalPerolehan: '', nilaiPerolehan: '', masaManfaat: '', nilaiSisa: '0', lokasi: '', penanggungJawab: '', nomorSeri: '', deskripsi: '' })
  }

  const getKatNama = (id: string) => db.kategoriAset.find(k => k.id === id)?.nama ?? '-'
  const getMutasi = (id: string) => db.mutasiAset.filter(m => m.asetId === id)
  const getWOAktif = (id: string) => db.workOrderAset.filter(w => w.asetId === id && !['DIVERIFIKASI','DIBATALKAN'].includes(w.status))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Daftar Aset</h1>
          <p className="text-sm text-gray-500">Total {db.aset.length} aset terdaftar</p>
        </div>
        <button onClick={() => { setShowModal(true); resetForm() }}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus size={16} /> Tambah Aset
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama atau kode aset..."
            className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-primary-300" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Status</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={filterKat} onChange={e => setFilterKat(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Kategori</option>
          {db.kategoriAset.filter(k => k.isAktif).map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
      </div>

      {/* Table + Panel */}
      <div className="flex gap-4">
        <div className="flex-1 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Kode','Nama Aset','Kategori','Lokasi','Status','Nilai Perolehan',''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id} onClick={() => setSelected(a)}
                  className={`border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${selected?.id === a.id ? 'bg-primary-50' : ''}`}>
                  <td className="px-4 py-3 font-mono text-xs text-gray-600">{a.kodeAset}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{a.namaAset}</td>
                  <td className="px-4 py-3 text-gray-600">{getKatNama(a.kategoriId)}</td>
                  <td className="px-4 py-3 text-gray-600 max-w-[140px] truncate">{a.lokasi}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[a.status]}`}>
                      {STATUS_LABEL[a.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{formatRupiah(a.nilaiPerolehan)}</td>
                  <td className="px-4 py-3"><ChevronRight size={14} className="text-gray-400" /></td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">Tidak ada aset ditemukan</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="w-80 bg-white rounded-xl border border-gray-200 p-4 space-y-4 shrink-0 overflow-y-auto max-h-[600px]">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 text-sm">Detail Aset</h3>
              <button onClick={() => setSelected(null)}><X size={16} className="text-gray-400" /></button>
            </div>
            <div className="space-y-2 text-sm">
              <div><span className="text-gray-500">Kode:</span> <span className="font-mono font-medium">{selected.kodeAset}</span></div>
              <div><span className="text-gray-500">Nama:</span> <span className="font-medium">{selected.namaAset}</span></div>
              <div><span className="text-gray-500">Kategori:</span> {getKatNama(selected.kategoriId)}</div>
              <div><span className="text-gray-500">Sumber:</span> {selected.sumberPerolehan.replace('_', ' ')}</div>
              <div><span className="text-gray-500">Perolehan:</span> {formatTanggal(selected.tanggalPerolehan)}</div>
              <div><span className="text-gray-500">Nilai:</span> {formatRupiah(selected.nilaiPerolehan)}</div>
              <div><span className="text-gray-500">Masa Manfaat:</span> {selected.masaManfaat} tahun</div>
              <div><span className="text-gray-500">Lokasi:</span> {selected.lokasi}</div>
              <div><span className="text-gray-500">Penanggung Jawab:</span> {selected.penanggungJawab}</div>
              {selected.nomorSeri && <div><span className="text-gray-500">No. Seri:</span> {selected.nomorSeri}</div>}
              <div>
                <span className="text-gray-500">Status:</span>{' '}
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[selected.status]}`}>
                  {STATUS_LABEL[selected.status]}
                </span>
              </div>
            </div>

            {/* WO Aktif */}
            {(() => {
              const wos = getWOAktif(selected.id)
              if (!wos.length) return null
              return (
                <div>
                  <p className="text-xs font-semibold text-orange-600 mb-1.5 flex items-center gap-1">
                    <Wrench size={12} /> Work Order Aktif
                  </p>
                  {wos.map(w => (
                    <div key={w.id} className="bg-orange-50 rounded-lg p-2 text-xs">
                      <p className="font-medium text-orange-800">{w.judulKerusakan}</p>
                      <p className="text-orange-600">{w.status}</p>
                    </div>
                  ))}
                </div>
              )
            })()}

            {/* Riwayat Mutasi */}
            {(() => {
              const ms = getMutasi(selected.id)
              if (!ms.length) return null
              return (
                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-1.5">Riwayat Mutasi Lokasi</p>
                  <div className="space-y-1.5">
                    {ms.map(m => (
                      <div key={m.id} className="bg-gray-50 rounded p-2 text-xs">
                        <p className="text-gray-700">{m.lokasiLama} → {m.lokasiBaru}</p>
                        <p className="text-gray-500">{m.tanggalMutasi} · {m.alasan}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })()}

            <div className="flex gap-2 pt-2">
              <button onClick={() => openEdit(selected)}
                className="flex-1 bg-primary-600 text-white py-1.5 rounded-lg text-xs font-medium hover:bg-primary-700">
                Edit
              </button>
              {(selected.status === 'AKTIF' || selected.status === 'TIDAK_LAYAK') && (
                <button onClick={() => {
                  setStatusTarget(selected.status === 'AKTIF' ? 'TIDAK_LAYAK' : 'AKTIF')
                  setShowStatusModal(true)
                }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium ${
                    selected.status === 'AKTIF' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'
                  }`}>
                  {selected.status === 'AKTIF' ? 'Tidak Layak' : 'Aktifkan'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tambah Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[520px] max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-900">Tambah Aset Baru</h2>
              <button onClick={() => setShowModal(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Nama Aset', key: 'namaAset', type: 'text' },
                { label: 'Lokasi', key: 'lokasi', type: 'text' },
                { label: 'Penanggung Jawab', key: 'penanggungJawab', type: 'text' },
                { label: 'Tanggal Perolehan', key: 'tanggalPerolehan', type: 'date' },
                { label: 'Nilai Perolehan (Rp)', key: 'nilaiPerolehan', type: 'number' },
                { label: 'Masa Manfaat (tahun)', key: 'masaManfaat', type: 'number' },
                { label: 'Nilai Sisa (Rp)', key: 'nilaiSisa', type: 'number' },
                { label: 'No. Seri (opsional)', key: 'nomorSeri', type: 'text' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-medium text-gray-700 mb-1">{f.label}</label>
                  <input type={f.type}
                    value={(form as any)[f.key]}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kategori</label>
                <select value={form.kategoriId} onChange={e => setForm(f => ({ ...f, kategoriId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih kategori...</option>
                  {db.kategoriAset.filter(k => k.isAktif).map(k => <option key={k.id} value={k.id}>{k.nama} ({k.kodeKategori})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Sumber Perolehan</label>
                <select value={form.sumberPerolehan} onChange={e => setForm(f => ({ ...f, sumberPerolehan: e.target.value as SumberPerolehanAset }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  {['PEMBELIAN','HIBAH','WAKAF','PRODUKSI_SENDIRI'].map(v => <option key={v} value={v}>{v.replace('_',' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Deskripsi (opsional)</label>
                <textarea value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))} rows={2}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)}
                className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50">Batal</button>
              <button onClick={handleAdd} disabled={!form.namaAset || !form.kategoriId || !form.tanggalPerolehan}
                className="flex-1 bg-primary-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editMode && selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[420px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-900">Edit Aset</h2>
              <button onClick={() => setEditMode(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Nama Aset', key: 'namaAset' },
                { label: 'Lokasi', key: 'lokasi' },
                { label: 'Penanggung Jawab', key: 'penanggungJawab' },
                { label: 'No. Seri', key: 'nomorSeri' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-medium text-gray-700 mb-1">{f.label}</label>
                  <input value={(form as any)[f.key]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                </div>
              ))}
              <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                Perubahan lokasi atau penanggung jawab akan otomatis dicatat sebagai mutasi aset.
              </p>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setEditMode(false)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600">Batal</button>
              <button onClick={handleEdit} className="flex-1 bg-primary-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-primary-700">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* Status Modal */}
      {showStatusModal && selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[380px] p-6">
            <h2 className="font-bold text-gray-900 mb-3">Ubah Status Aset</h2>
            <p className="text-sm text-gray-600 mb-4">
              Ubah status <strong>{selected.namaAset}</strong> menjadi{' '}
              <strong>{STATUS_LABEL[statusTarget]}</strong>?
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowStatusModal(false)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm">Batal</button>
              <button onClick={handleStatusChange}
                className={`flex-1 text-white rounded-lg py-2 text-sm font-medium ${statusTarget === 'TIDAK_LAYAK' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}>
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
