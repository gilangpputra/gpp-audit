import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { generateId, persistDb, formatRupiah } from '@shared/index'
import type { Karyawan, StatusKontrak, GolonganKaryawan } from '@shared/types'
import { UserPlus, Search, X, ChevronDown } from 'lucide-react'

type Tab = 'profil' | 'riwayat' | 'dokumen' | 'pelatihan'

const DEPARTEMEN = ['Akademik', 'Keuangan', 'Boarding', 'SDM', 'Keamanan', 'Dapur', 'IT', 'Kebersihan', 'Pusat']
const KONTRAK: StatusKontrak[] = ['TETAP', 'KONTRAK', 'HONORER', 'MAGANG']
const GOLONGAN: GolonganKaryawan[] = ['I', 'II', 'III', 'IV']

const EMPTY: Omit<Karyawan, 'id' | 'createdAt' | 'updatedAt'> = {
  nip: '', nama: '', tempatLahir: '', tanggalLahir: '', jenisKelamin: 'L',
  alamat: '', nomorTelpon: '', email: '',
  jabatan: '', departemen: DEPARTEMEN[0], unitKerja: '',
  statusKontrak: 'TETAP', statusKaryawan: 'AKTIF', golongan: 'II',
  tanggalMasuk: new Date().toISOString().slice(0, 10), gajiPokok: 0,
}

export function KaryawanPage() {
  const [search, setSearch] = useState('')
  const [depFilter, setDepFilter] = useState('all')
  const [ktFilter, setKtFilter] = useState('all')
  const [selected, setSelected] = useState<Karyawan | null>(null)
  const [tab, setTab] = useState<Tab>('profil')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ ...EMPTY })
  const [karyawan, setKaryawan] = useState(db.karyawan)

  const filtered = useMemo(() => karyawan.filter(k =>
    (depFilter === 'all' || k.departemen === depFilter) &&
    (ktFilter === 'all' || k.statusKontrak === ktFilter) &&
    (k.nama.toLowerCase().includes(search.toLowerCase()) || k.nip.includes(search))
  ), [karyawan, depFilter, ktFilter, search])

  function handleSimpan(e: React.FormEvent) {
    e.preventDefault()
    const now = new Date().toISOString()
    const baru: Karyawan = { ...form, id: generateId('kar'), createdAt: now, updatedAt: now }
    db.karyawan.push(baru)
    persistDb()
    setKaryawan([...db.karyawan])
    setShowForm(false)
    setForm({ ...EMPTY })
  }

  const kontrakColor: Record<string, string> = {
    TETAP: 'bg-blue-100 text-blue-700',
    KONTRAK: 'bg-purple-100 text-purple-700',
    HONORER: 'bg-orange-100 text-orange-700',
    MAGANG: 'bg-teal-100 text-teal-700',
  }
  const statusColor: Record<string, string> = {
    AKTIF: 'bg-green-100 text-green-700',
    NONAKTIF: 'bg-gray-100 text-gray-500',
    CUTI_PANJANG: 'bg-amber-100 text-amber-700',
    RESIGN: 'bg-red-100 text-red-600',
  }

  const detailDokumen = selected ? db.dokumenKaryawan.filter(d => d.karyawanId === selected.id) : []
  const detailPelatihan = selected ? db.pelatihanKaryawan.filter(p => p.karyawanId === selected.id) : []
  const detailRiwayat = selected ? db.riwayatJabatan.filter(r => r.karyawanId === selected.id) : []

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Data Karyawan</h1>
          <p className="text-sm text-gray-500 mt-0.5">Kelola master data karyawan pesantren</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
          <UserPlus className="w-4 h-4" /> Tambah Karyawan
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama atau NIP..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
        </div>
        <select value={depFilter} onChange={e => setDepFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="all">Semua Departemen</option>
          {DEPARTEMEN.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={ktFilter} onChange={e => setKtFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="all">Semua Kontrak</option>
          {KONTRAK.map(k => <option key={k} value={k}>{k}</option>)}
        </select>
      </div>

      <div className={`flex gap-4 ${selected ? '' : ''}`}>
        {/* Tabel */}
        <div className={`bg-white rounded-xl border border-gray-200 overflow-hidden ${selected ? 'flex-1' : 'w-full'}`}>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Karyawan</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Jabatan</th>
                {!selected && <th className="text-center px-4 py-3 font-medium text-gray-600">Kontrak</th>}
                {!selected && <th className="text-right px-4 py-3 font-medium text-gray-600">Gaji Pokok</th>}
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(k => (
                <tr key={k.id}
                  onClick={() => { setSelected(k === selected ? null : k); setTab('profil') }}
                  className={`hover:bg-gray-50 cursor-pointer ${selected?.id === k.id ? 'bg-primary-50' : ''}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{k.nama}</p>
                    <p className="text-xs text-gray-400">{k.nip}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-gray-700">{k.jabatan}</p>
                    <p className="text-xs text-gray-400">{k.departemen}</p>
                  </td>
                  {!selected && (
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${kontrakColor[k.statusKontrak]}`}>
                        {k.statusKontrak}
                      </span>
                    </td>
                  )}
                  {!selected && (
                    <td className="px-4 py-3 text-right text-gray-700">{formatRupiah(k.gajiPokok)}</td>
                  )}
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[k.statusKaryawan]}`}>
                      {k.statusKaryawan}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">Tidak ada karyawan ditemukan</div>
          )}
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="w-80 shrink-0 bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">Detail</span>
              <button onClick={() => setSelected(null)}><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="flex border-b border-gray-200">
              {(['profil', 'riwayat', 'dokumen', 'pelatihan'] as Tab[]).map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`flex-1 py-2 text-xs font-medium transition-colors ${
                    tab === t ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'
                  }`}>
                  {t === 'profil' ? 'Profil' : t === 'riwayat' ? 'Riwayat' : t === 'dokumen' ? 'Dok' : 'Pelatihan'}
                </button>
              ))}
            </div>
            <div className="p-4 overflow-y-auto max-h-[calc(100vh-300px)]">
              {tab === 'profil' && (
                <div className="space-y-2 text-xs">
                  {[
                    ['NIP', selected.nip], ['Jabatan', selected.jabatan],
                    ['Departemen', selected.departemen], ['Unit Kerja', selected.unitKerja],
                    ['Kontrak', selected.statusKontrak], ['Golongan', `Gol. ${selected.golongan}`],
                    ['Masuk', selected.tanggalMasuk], ['Email', selected.email],
                    ['Telpon', selected.nomorTelpon],
                    ['Gaji Pokok', formatRupiah(selected.gajiPokok)],
                  ].map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <span className="text-gray-400 w-20 shrink-0">{k}</span>
                      <span className="text-gray-800">{v}</span>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'riwayat' && (
                <div className="space-y-3">
                  {detailRiwayat.length === 0 && <p className="text-gray-400 text-xs text-center py-4">Belum ada riwayat</p>}
                  {detailRiwayat.map(r => (
                    <div key={r.id} className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs font-semibold text-gray-800">{r.jabatan}</p>
                      <p className="text-xs text-gray-500">{r.departemen}</p>
                      <p className="text-xs text-gray-400 mt-1">{r.tanggalMulai}{r.tanggalSelesai ? ` — ${r.tanggalSelesai}` : ' — skrg'}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'dokumen' && (
                <div className="space-y-2">
                  {detailDokumen.length === 0 && <p className="text-gray-400 text-xs text-center py-4">Belum ada dokumen</p>}
                  {detailDokumen.map(d => (
                    <div key={d.id} className="border border-gray-100 rounded-lg p-2">
                      <p className="text-xs font-medium text-gray-800">{d.jenisDokumen}</p>
                      <p className="text-xs text-gray-400">{d.namaFile}</p>
                      <span className={`text-xs px-1.5 py-0.5 rounded mt-1 inline-block ${
                        d.status === 'TERVERIFIKASI' ? 'bg-green-100 text-green-700' :
                        d.status === 'MENUNGGU' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'
                      }`}>{d.status}</span>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'pelatihan' && (
                <div className="space-y-2">
                  {detailPelatihan.length === 0 && <p className="text-gray-400 text-xs text-center py-4">Belum ada pelatihan</p>}
                  {detailPelatihan.map(p => (
                    <div key={p.id} className="border border-gray-100 rounded-lg p-2">
                      <p className="text-xs font-semibold text-gray-800">{p.namaPelatihan}</p>
                      <p className="text-xs text-gray-500">{p.penyelenggara}</p>
                      <p className="text-xs text-gray-400">{p.tanggal} · {p.durasi} hari</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal Tambah */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 pt-5 pb-3 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Tambah Karyawan Baru</h2>
            </div>
            <form onSubmit={handleSimpan} className="px-6 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'nip', label: 'NIP', placeholder: '19XXXXXXXXXX' },
                  { key: 'nama', label: 'Nama Lengkap', placeholder: 'Nama lengkap' },
                  { key: 'email', label: 'Email', placeholder: 'email@...' },
                  { key: 'nomorTelpon', label: 'No. Telpon', placeholder: '08...' },
                  { key: 'jabatan', label: 'Jabatan', placeholder: 'Guru / Staf / ...' },
                  { key: 'unitKerja', label: 'Unit Kerja', placeholder: 'MTs / Pusat / ...' },
                  { key: 'tanggalMasuk', label: 'Tanggal Masuk', placeholder: '' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-xs font-medium text-gray-600 block mb-1">{f.label}</label>
                    <input
                      value={String(form[f.key as keyof typeof form])}
                      onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      type={f.key === 'tanggalMasuk' ? 'date' : 'text'}
                      placeholder={f.placeholder} required
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  </div>
                ))}
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Gaji Pokok</label>
                  <input type="number" value={form.gajiPokok} min={0}
                    onChange={e => setForm(f => ({ ...f, gajiPokok: Number(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Departemen</label>
                  <select value={form.departemen} onChange={e => setForm(f => ({ ...f, departemen: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                    {DEPARTEMEN.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Status Kontrak</label>
                  <select value={form.statusKontrak} onChange={e => setForm(f => ({ ...f, statusKontrak: e.target.value as StatusKontrak }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                    {KONTRAK.map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Golongan</label>
                  <select value={form.golongan} onChange={e => setForm(f => ({ ...f, golongan: e.target.value as GolonganKaryawan }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                    {GOLONGAN.map(g => <option key={g} value={g}>Gol. {g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Jenis Kelamin</label>
                  <select value={form.jenisKelamin} onChange={e => setForm(f => ({ ...f, jenisKelamin: e.target.value as 'L' | 'P' }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">
                  Batal
                </button>
                <button type="submit"
                  className="flex-1 bg-primary-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
