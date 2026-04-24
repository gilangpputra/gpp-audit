import { useState } from 'react'
import { Plus, CheckCircle, XCircle } from 'lucide-react'
import { db, persistDb, formatRupiah, generateId } from '@shared/index'

export function Badge({ label, color }: { label: string; color: string }) {
  return <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${color}`}>{label}</span>
}

// ─── Tab Program ─────────────────────────────────────────────────────────────
export function TabProgram({ refresh }: { refresh: () => void }) {
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [formNama, setFormNama] = useState('')
  const [formDeskripsi, setFormDeskripsi] = useState('')
  const [formJenis, setFormJenis] = useState<'DONASI' | 'WAKAF'>('DONASI')
  const [formTarget, setFormTarget] = useState('')

  const programs = db.programDonasi

  function openBuat() {
    setEditId(null); setFormNama(''); setFormDeskripsi(''); setFormJenis('DONASI'); setFormTarget('')
    setShowModal(true)
  }
  function openEdit(id: string) {
    const p = programs.find(x => x.id === id)!
    setEditId(id); setFormNama(p.nama); setFormDeskripsi(p.deskripsi); setFormJenis(p.jenis); setFormTarget(p.targetDana ? String(p.targetDana) : '')
    setShowModal(true)
  }
  function simpan() {
    const now = new Date().toISOString()
    if (editId) {
      const p = programs.find(x => x.id === editId)!
      p.nama = formNama; p.deskripsi = formDeskripsi; p.jenis = formJenis
      p.targetDana = formTarget ? Number(formTarget) : undefined; p.updatedAt = now
    } else {
      programs.push({ id: generateId('prgd'), nama: formNama, deskripsi: formDeskripsi, jenis: formJenis, targetDana: formTarget ? Number(formTarget) : undefined, totalTerkumpul: 0, status: 'AKTIF', createdAt: now, updatedAt: now })
    }
    persistDb(); refresh(); setShowModal(false)
  }
  function toggleStatus(id: string) {
    const p = programs.find(x => x.id === id)!
    p.status = p.status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF'
    p.updatedAt = new Date().toISOString()
    persistDb(); refresh()
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{programs.length} program tercatat</p>
        <button onClick={openBuat} className="flex items-center gap-2 bg-primary-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-primary-700"><Plus className="w-4 h-4" />Tambah Program</button>
      </div>
      <div className="grid gap-3">
        {programs.map(p => {
          const persen = p.targetDana ? Math.min(100, Math.round((p.totalTerkumpul / p.targetDana) * 100)) : null
          const tercapai = p.targetDana && p.totalTerkumpul >= p.targetDana
          return (
            <div key={p.id} className="bg-white border border-gray-100 rounded-xl p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-900">{p.nama}</span>
                    <Badge label={p.jenis} color={p.jenis === 'DONASI' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'} />
                    <Badge label={p.status} color={p.status === 'AKTIF' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'} />
                    {tercapai && <span className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">Target Tercapai</span>}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{p.deskripsi}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => openEdit(p.id)} className="text-xs text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => toggleStatus(p.id)} className="text-xs text-gray-600 hover:underline">{p.status === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan'}</button>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-600">Terkumpul: <strong className="text-green-700">{formatRupiah(p.totalTerkumpul)}</strong></span>
                {p.targetDana && <span className="text-gray-500">Target: {formatRupiah(p.targetDana)}</span>}
                {persen !== null && <span className="text-gray-500">{persen}%</span>}
              </div>
              {persen !== null && (
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${persen}%` }} />
                </div>
              )}
            </div>
          )
        })}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-bold text-gray-900 mb-4">{editId ? 'Edit Program' : 'Tambah Program'}</h3>
            <div className="space-y-3">
              <div><label className="text-xs font-medium text-gray-700">Nama Program *</label>
                <input value={formNama} onChange={e => setFormNama(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              <div><label className="text-xs font-medium text-gray-700">Deskripsi</label>
                <textarea value={formDeskripsi} onChange={e => setFormDeskripsi(e.target.value)} rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              <div><label className="text-xs font-medium text-gray-700">Jenis</label>
                <select value={formJenis} onChange={e => setFormJenis(e.target.value as typeof formJenis)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                  <option value="DONASI">Donasi</option><option value="WAKAF">Wakaf</option>
                </select></div>
              <div><label className="text-xs font-medium text-gray-700">Target Dana (Rp) — opsional</label>
                <input type="number" value={formTarget} onChange={e => setFormTarget(e.target.value)} placeholder="Kosongkan jika tidak ada target" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 text-gray-700 text-sm py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={simpan} disabled={!formNama} className="flex-1 bg-primary-600 text-white text-sm py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Tab Donatur ─────────────────────────────────────────────────────────────
export function TabDonatur({ refresh }: { refresh: () => void }) {
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [formNama, setFormNama] = useState('')
  const [formJenis, setFormJenis] = useState<'PERORANGAN' | 'LEMBAGA'>('PERORANGAN')
  const [formTelp, setFormTelp] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formNpwp, setFormNpwp] = useState('')

  const donaturList = db.donatur

  function totalDonasi(id: string) {
    return db.transaksiDonasi.filter(t => t.donaturId === id && t.status === 'LUNAS').reduce((s, t) => s + t.jumlah, 0)
  }
  function openBuat() {
    setEditId(null); setFormNama(''); setFormJenis('PERORANGAN'); setFormTelp(''); setFormEmail(''); setFormNpwp('')
    setShowModal(true)
  }
  function openEdit(id: string) {
    const d = donaturList.find(x => x.id === id)!
    setEditId(id); setFormNama(d.nama); setFormJenis(d.jenis); setFormTelp(d.telepon ?? ''); setFormEmail(d.email ?? ''); setFormNpwp(d.npwp ?? '')
    setShowModal(true)
  }
  function simpan() {
    const now = new Date().toISOString()
    if (editId) {
      const d = donaturList.find(x => x.id === editId)!
      d.nama = formNama; d.jenis = formJenis; d.telepon = formTelp || undefined; d.email = formEmail || undefined; d.npwp = formNpwp || undefined
    } else {
      donaturList.push({ id: generateId('don'), nama: formNama, jenis: formJenis, telepon: formTelp || undefined, email: formEmail || undefined, npwp: formNpwp || undefined, isAktif: true, createdAt: now })
    }
    persistDb(); refresh(); setShowModal(false)
  }
  function toggleAktif(id: string) {
    const d = donaturList.find(x => x.id === id)!
    d.isAktif = !d.isAktif
    persistDb(); refresh()
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{donaturList.length} donatur terdaftar</p>
        <button onClick={openBuat} className="flex items-center gap-2 bg-primary-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-primary-700"><Plus className="w-4 h-4" />Tambah Donatur</button>
      </div>
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Nama</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Jenis</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Telepon</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Total Donasi</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {donaturList.map(d => (
              <tr key={d.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{d.nama}</td>
                <td className="px-4 py-3"><Badge label={d.jenis} color={d.jenis === 'LEMBAGA' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'} /></td>
                <td className="px-4 py-3 text-gray-600 text-xs">{d.telepon ?? '-'}</td>
                <td className="px-4 py-3 text-right font-medium text-green-700">{formatRupiah(totalDonasi(d.id))}</td>
                <td className="px-4 py-3"><Badge label={d.isAktif ? 'Aktif' : 'Nonaktif'} color={d.isAktif ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'} /></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(d.id)} className="text-xs text-blue-600 hover:underline">Edit</button>
                    <button onClick={() => toggleAktif(d.id)} className="text-xs text-gray-600 hover:underline">{d.isAktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-bold text-gray-900 mb-4">{editId ? 'Edit Donatur' : 'Tambah Donatur'}</h3>
            <div className="space-y-3">
              <div><label className="text-xs font-medium text-gray-700">Nama *</label>
                <input value={formNama} onChange={e => setFormNama(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              <div><label className="text-xs font-medium text-gray-700">Jenis</label>
                <select value={formJenis} onChange={e => setFormJenis(e.target.value as typeof formJenis)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                  <option value="PERORANGAN">Perorangan</option><option value="LEMBAGA">Lembaga</option>
                </select></div>
              <div><label className="text-xs font-medium text-gray-700">Telepon</label>
                <input value={formTelp} onChange={e => setFormTelp(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              <div><label className="text-xs font-medium text-gray-700">Email</label>
                <input value={formEmail} onChange={e => setFormEmail(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              <div><label className="text-xs font-medium text-gray-700">NPWP (Lembaga)</label>
                <input value={formNpwp} onChange={e => setFormNpwp(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 text-gray-700 text-sm py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={simpan} disabled={!formNama} className="flex-1 bg-primary-600 text-white text-sm py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Tab Transaksi ───────────────────────────────────────────────────────────
export function TabTransaksiDonasi({ refresh }: { refresh: () => void }) {
  const [filterStatus, setFilterStatus] = useState('')
  const [filterProgram, setFilterProgram] = useState('')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [formDonaturId, setFormDonaturId] = useState('')
  const [formNamaLain, setFormNamaLain] = useState('')
  const [formProgram, setFormProgram] = useState('')
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().slice(0, 10))
  const [formJumlah, setFormJumlah] = useState('')
  const [formMetode, setFormMetode] = useState<'TUNAI' | 'TRANSFER'>('TUNAI')
  const [formKet, setFormKet] = useState('')
  const [toast, setToast] = useState<string | null>(null)

  const transaksi = db.transaksiDonasi.filter(t => {
    if (filterStatus && t.status !== filterStatus) return false
    if (filterProgram && t.programId !== filterProgram) return false
    if (search && !t.namaDonatur.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })
  const programAktif = db.programDonasi.filter(p => p.status === 'AKTIF')
  const donaturAktif = db.donatur.filter(d => d.isAktif)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 3000) }

  function konfirmasi(id: string) {
    const t = db.transaksiDonasi.find(x => x.id === id)!
    t.status = 'LUNAS'; t.dikonfirmasiOleh = 'Bu Rini Wulandari'; t.dikonfirmasiAt = new Date().toISOString()
    if (t.programId) {
      const prog = db.programDonasi.find(p => p.id === t.programId)
      if (prog) {
        prog.totalTerkumpul += t.jumlah; prog.updatedAt = new Date().toISOString()
        if (prog.targetDana && prog.totalTerkumpul >= prog.targetDana) showToast(`Target program "${prog.nama}" tercapai!`)
      }
    }
    persistDb(); refresh()
  }
  function batalkan(id: string) {
    db.transaksiDonasi.find(x => x.id === id)!.status = 'DIBATALKAN'
    persistDb(); refresh()
  }
  function catat() {
    const donaturRec = db.donatur.find(d => d.id === formDonaturId)
    const namaDonatur = donaturRec ? donaturRec.nama : (formNamaLain || 'Anonim')
    const now = new Date().toISOString()
    const status = formMetode === 'TUNAI' ? 'LUNAS' : 'MENUNGGU_KONFIRMASI'
    db.transaksiDonasi.push({ id: generateId('trd'), donaturId: formDonaturId || 'don-003', namaDonatur, programId: formProgram || undefined, tanggal: formTanggal, jumlah: Number(formJumlah), metode: formMetode, keterangan: formKet || undefined, status, createdAt: now })
    if (status === 'LUNAS' && formProgram) {
      const prog = db.programDonasi.find(p => p.id === formProgram)
      if (prog) {
        prog.totalTerkumpul += Number(formJumlah); prog.updatedAt = now
        if (prog.targetDana && prog.totalTerkumpul >= prog.targetDana) showToast(`Target program "${prog.nama}" tercapai!`)
      }
    }
    persistDb(); refresh(); setShowModal(false)
    setFormDonaturId(''); setFormNamaLain(''); setFormProgram(''); setFormJumlah(''); setFormKet('')
  }

  const statusBadge: Record<string, string> = {
    MENUNGGU_KONFIRMASI: 'bg-yellow-100 text-yellow-700',
    LUNAS: 'bg-green-100 text-green-700',
    DIBATALKAN: 'bg-red-100 text-red-700',
  }

  return (
    <div className="space-y-3">
      {toast && <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-4 py-3 rounded-xl text-sm shadow-lg">{toast}</div>}
      <div className="flex items-center gap-3 flex-wrap">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama donatur..." className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none" />
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="">Semua Status</option>
          <option value="MENUNGGU_KONFIRMASI">Menunggu Konfirmasi</option>
          <option value="LUNAS">Lunas</option>
          <option value="DIBATALKAN">Dibatalkan</option>
        </select>
        <select value={filterProgram} onChange={e => setFilterProgram(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="">Semua Program</option>
          {db.programDonasi.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
        </select>
        <button onClick={() => setShowModal(true)} className="ml-auto flex items-center gap-2 bg-primary-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-primary-700"><Plus className="w-4 h-4" />Catat Donasi</button>
      </div>
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Tanggal</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Donatur</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Program</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Jumlah</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Metode</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {transaksi.length === 0 && (
              <tr><td colSpan={7} className="text-center py-8 text-gray-400 text-sm">Tidak ada transaksi</td></tr>
            )}
            {transaksi.map(t => {
              const prog = db.programDonasi.find(p => p.id === t.programId)
              return (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-700">{t.tanggal}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{t.namaDonatur}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{prog?.nama ?? '-'}</td>
                  <td className="px-4 py-3 text-right font-medium text-green-700">{formatRupiah(t.jumlah)}</td>
                  <td className="px-4 py-3"><Badge label={t.metode} color="bg-gray-100 text-gray-700" /></td>
                  <td className="px-4 py-3"><Badge label={t.status.replace('_', ' ')} color={statusBadge[t.status] ?? 'bg-gray-100 text-gray-600'} /></td>
                  <td className="px-4 py-3">
                    {t.status === 'MENUNGGU_KONFIRMASI' && (
                      <div className="flex gap-2">
                        <button onClick={() => konfirmasi(t.id)} className="flex items-center gap-1 text-xs text-green-700 hover:underline"><CheckCircle className="w-3 h-3" />Konfirmasi</button>
                        <button onClick={() => batalkan(t.id)} className="flex items-center gap-1 text-xs text-red-600 hover:underline"><XCircle className="w-3 h-3" />Batalkan</button>
                      </div>
                    )}
                    {t.status === 'LUNAS' && <span className="text-xs text-gray-500">Dikonfirmasi {t.dikonfirmasiAt?.slice(0,10)}</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-bold text-gray-900 mb-4">Catat Donasi Baru</h3>
            <div className="space-y-3">
              <div><label className="text-xs font-medium text-gray-700">Donatur</label>
                <select value={formDonaturId} onChange={e => setFormDonaturId(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                  <option value="">-- Ketik nama baru --</option>
                  {donaturAktif.map(d => <option key={d.id} value={d.id}>{d.nama}</option>)}
                </select></div>
              {!formDonaturId && (
                <div><label className="text-xs font-medium text-gray-700">Nama Donatur</label>
                  <input value={formNamaLain} onChange={e => setFormNamaLain(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              )}
              <div><label className="text-xs font-medium text-gray-700">Program</label>
                <select value={formProgram} onChange={e => setFormProgram(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                  <option value="">-- Tanpa program --</option>
                  {programAktif.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
                </select></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-gray-700">Tanggal *</label>
                  <input type="date" value={formTanggal} onChange={e => setFormTanggal(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
                <div><label className="text-xs font-medium text-gray-700">Jumlah *</label>
                  <input type="number" value={formJumlah} onChange={e => setFormJumlah(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              </div>
              <div><label className="text-xs font-medium text-gray-700">Metode</label>
                <select value={formMetode} onChange={e => setFormMetode(e.target.value as typeof formMetode)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                  <option value="TUNAI">Tunai (langsung Lunas)</option>
                  <option value="TRANSFER">Transfer (Menunggu Konfirmasi)</option>
                </select></div>
              <div><label className="text-xs font-medium text-gray-700">Keterangan</label>
                <input value={formKet} onChange={e => setFormKet(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 text-gray-700 text-sm py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={catat} disabled={!formJumlah} className="flex-1 bg-primary-600 text-white text-sm py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50">Catat</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
