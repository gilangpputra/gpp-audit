import { useState } from 'react'
import { Plus, ChevronDown, ChevronRight, CheckCircle, Send, Lock, Eye } from 'lucide-react'
import { db, persistDb, formatRupiah, generateId } from '@shared/index'

type BadgeStatusProps = { status: string }
function BadgeStatus({ status }: BadgeStatusProps) {
  const map: Record<string, string> = {
    DRAFT: 'bg-gray-100 text-gray-700',
    MENUNGGU_PERSETUJUAN: 'bg-yellow-100 text-yellow-700',
    AKTIF: 'bg-green-100 text-green-700',
    DITUTUP: 'bg-red-100 text-red-700',
  }
  const label: Record<string, string> = {
    DRAFT: 'Draft',
    MENUNGGU_PERSETUJUAN: 'Menunggu Persetujuan',
    AKTIF: 'Aktif',
    DITUTUP: 'Ditutup',
  }
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${map[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {label[status] ?? status}
    </span>
  )
}

export function AnggaranPage() {
  const [, forceUpdate] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [closingId, setClosingId] = useState<string | null>(null)
  const [showPosModal, setShowPosModal] = useState(false)
  const [editingPosId, setEditingPosId] = useState<string | null>(null)
  const [formNama, setFormNama] = useState('')
  const [formTahun, setFormTahun] = useState(new Date().getFullYear() + 1)
  const [formSalin, setFormSalin] = useState(false)
  const [posNama, setPosNama] = useState('')
  const [posTipe, setPosTipe] = useState<'PENDAPATAN' | 'PENGELUARAN'>('PENDAPATAN')
  const [posJumlah, setPosJumlah] = useState('')
  const [posKet, setPosKet] = useState('')

  const anggaran = db.anggaranOperasional
  const selected = anggaran.find(a => a.id === selectedId)
  const selectedPos = db.posAnggaranOps.filter(p => p.anggaranId === selectedId)
  const isDraft = selected?.status === 'DRAFT'

  function refresh() { forceUpdate(n => n + 1) }

  function handleBuat() {
    const id = generateId('ang-ops')
    const now = new Date().toISOString()
    db.anggaranOperasional.push({ id, nama: formNama, tahun: formTahun, status: 'DRAFT', createdAt: now, updatedAt: now })
    if (formSalin) {
      const prev = db.anggaranOperasional.find(a => a.tahun === formTahun - 1)
      if (prev) {
        const prevPos = db.posAnggaranOps.filter(p => p.anggaranId === prev.id)
        prevPos.forEach(p => {
          db.posAnggaranOps.push({ id: generateId('pos-ops'), anggaranId: id, nama: p.nama, tipe: p.tipe, jumlahAnggaran: p.jumlahAnggaran, keterangan: p.keterangan })
        })
      }
    }
    persistDb()
    setFormNama(''); setFormTahun(new Date().getFullYear() + 1); setFormSalin(false)
    setShowModal(false)
    refresh()
  }

  function handleTransisi(id: string, status: string) {
    if (status === 'DITUTUP') { setClosingId(id); return }
    const a = db.anggaranOperasional.find(x => x.id === id)
    if (!a) return
    a.status = status as typeof a.status
    a.updatedAt = new Date().toISOString()
    if (status === 'AKTIF') { a.disetujuiOleh = 'Pak Kiai Abdurrahman'; a.disetujuiAt = new Date().toISOString() }
    persistDb(); refresh()
  }

  function confirmTutup() {
    const a = db.anggaranOperasional.find(x => x.id === closingId)
    if (a) { a.status = 'DITUTUP'; a.updatedAt = new Date().toISOString() }
    persistDb(); setClosingId(null); refresh()
  }

  function handleSimpanPos() {
    const now = new Date().toISOString()
    if (editingPosId) {
      const p = db.posAnggaranOps.find(x => x.id === editingPosId)
      if (p) { p.nama = posNama; p.tipe = posTipe; p.jumlahAnggaran = Number(posJumlah) || 0; p.keterangan = posKet }
    } else {
      db.posAnggaranOps.push({ id: generateId('pos-ops'), anggaranId: selectedId!, nama: posNama, tipe: posTipe, jumlahAnggaran: Number(posJumlah) || 0, keterangan: posKet || undefined })
    }
    const a = db.anggaranOperasional.find(x => x.id === selectedId)
    if (a) a.updatedAt = now
    persistDb(); refresh()
    setShowPosModal(false); setPosNama(''); setPosTipe('PENDAPATAN'); setPosJumlah(''); setPosKet(''); setEditingPosId(null)
  }

  function openEditPos(posId: string) {
    const p = db.posAnggaranOps.find(x => x.id === posId)
    if (!p) return
    setEditingPosId(posId); setPosNama(p.nama); setPosTipe(p.tipe); setPosJumlah(String(p.jumlahAnggaran)); setPosKet(p.keterangan ?? '')
    setShowPosModal(true)
  }

  function hapusPos(posId: string) {
    const idx = db.posAnggaranOps.findIndex(x => x.id === posId)
    if (idx !== -1) db.posAnggaranOps.splice(idx, 1)
    persistDb(); refresh()
  }

  const totalPend = selectedPos.filter(p => p.tipe === 'PENDAPATAN').reduce((s, p) => s + p.jumlahAnggaran, 0)
  const totalKel  = selectedPos.filter(p => p.tipe === 'PENGELUARAN').reduce((s, p) => s + p.jumlahAnggaran, 0)
  const surplus   = totalPend - totalKel

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Anggaran Operasional</h2>
          <p className="text-xs text-gray-500">Kelola anggaran tahunan per pos pendapatan & pengeluaran</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-primary-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Buat Anggaran
        </button>
      </div>

      {/* Tabel Daftar Anggaran */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Nama Anggaran</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Tahun</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Disetujui Oleh</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {anggaran.map(a => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{a.nama}</td>
                <td className="px-4 py-3 text-gray-700">{a.tahun}</td>
                <td className="px-4 py-3"><BadgeStatus status={a.status} /></td>
                <td className="px-4 py-3 text-gray-600 text-xs">{a.disetujuiOleh ?? '-'}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {(a.status === 'AKTIF' || a.status === 'DITUTUP') && (
                      <button onClick={() => setSelectedId(selectedId === a.id ? null : a.id)} className="text-xs text-primary-600 hover:underline flex items-center gap-1">
                        <Eye className="w-3 h-3" /> Lihat Pos
                        {selectedId === a.id ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                      </button>
                    )}
                    {a.status === 'DRAFT' && (
                      <>
                        <button onClick={() => setSelectedId(selectedId === a.id ? null : a.id)} className="text-xs text-blue-600 hover:underline">Edit Pos</button>
                        <button onClick={() => handleTransisi(a.id, 'MENUNGGU_PERSETUJUAN')} className="text-xs text-yellow-700 hover:underline flex items-center gap-1"><Send className="w-3 h-3" />Kirim</button>
                        <button onClick={() => handleTransisi(a.id, 'AKTIF')} className="text-xs text-green-700 hover:underline flex items-center gap-1"><CheckCircle className="w-3 h-3" />Aktifkan</button>
                      </>
                    )}
                    {a.status === 'MENUNGGU_PERSETUJUAN' && (
                      <>
                        <button onClick={() => handleTransisi(a.id, 'AKTIF')} className="text-xs text-green-700 hover:underline">Aktifkan</button>
                        <button onClick={() => handleTransisi(a.id, 'DRAFT')} className="text-xs text-gray-600 hover:underline">Tolak (DRAFT)</button>
                      </>
                    )}
                    {a.status === 'AKTIF' && (
                      <button onClick={() => handleTransisi(a.id, 'DITUTUP')} className="text-xs text-red-600 hover:underline flex items-center gap-1"><Lock className="w-3 h-3" />Tutup</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Pos */}
      {selectedId && selected && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Pos Anggaran — {selected.nama}</h3>
            {isDraft && (
              <button onClick={() => { setEditingPosId(null); setPosNama(''); setPosTipe('PENDAPATAN'); setPosJumlah(''); setPosKet(''); setShowPosModal(true) }}
                className="flex items-center gap-1 bg-primary-600 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-primary-700">
                <Plus className="w-3 h-3" /> Tambah Pos
              </button>
            )}
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-gray-600">Nama Pos</th>
                <th className="text-left px-3 py-2 font-semibold text-gray-600">Tipe</th>
                <th className="text-right px-3 py-2 font-semibold text-gray-600">Anggaran</th>
                <th className="text-right px-3 py-2 font-semibold text-gray-600">Realisasi</th>
                <th className="text-left px-3 py-2 font-semibold text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {selectedPos.map(p => (
                <tr key={p.id}>
                  <td className="px-3 py-2 text-gray-900">{p.nama}</td>
                  <td className="px-3 py-2">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${p.tipe === 'PENDAPATAN' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{p.tipe}</span>
                  </td>
                  <td className="px-3 py-2 text-right font-medium">{formatRupiah(p.jumlahAnggaran)}</td>
                  <td className="px-3 py-2 text-right text-gray-500">
                    <span className="text-xs">Rp 0 <span className="bg-blue-100 text-blue-700 px-1 py-0.5 rounded text-xs">[Jurnal P2]</span></span>
                  </td>
                  <td className="px-3 py-2">
                    {isDraft && (
                      <div className="flex gap-2">
                        <button onClick={() => openEditPos(p.id)} className="text-xs text-blue-600 hover:underline">Edit</button>
                        <button onClick={() => hapusPos(p.id)} className="text-xs text-red-500 hover:underline">Hapus</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-gray-200 bg-gray-50">
              <tr>
                <td colSpan={2} className="px-3 py-2 font-semibold text-gray-700">Total Pendapatan</td>
                <td className="px-3 py-2 text-right font-semibold text-green-700">{formatRupiah(totalPend)}</td>
                <td colSpan={2}></td>
              </tr>
              <tr>
                <td colSpan={2} className="px-3 py-2 font-semibold text-gray-700">Total Pengeluaran</td>
                <td className="px-3 py-2 text-right font-semibold text-red-700">{formatRupiah(totalKel)}</td>
                <td colSpan={2}></td>
              </tr>
              <tr>
                <td colSpan={2} className="px-3 py-2 font-bold text-gray-900">Surplus / Defisit</td>
                <td className={`px-3 py-2 text-right font-bold ${surplus >= 0 ? 'text-green-700' : 'text-red-700'}`}>{formatRupiah(surplus)}</td>
                <td colSpan={2}></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Modal Buat Anggaran */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-bold text-gray-900 mb-4">Buat Anggaran Baru</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-700">Nama Anggaran *</label>
                <input value={formNama} onChange={e => setFormNama(e.target.value)} placeholder="Anggaran TA 2026/2027" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Tahun *</label>
                <input type="number" value={formTahun} onChange={e => setFormTahun(Number(e.target.value))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input type="checkbox" checked={formSalin} onChange={e => setFormSalin(e.target.checked)} className="rounded" />
                Salin pos dari tahun sebelumnya
              </label>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 text-gray-700 text-sm py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={handleBuat} disabled={!formNama} className="flex-1 bg-primary-600 text-white text-sm py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50">Buat</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah/Edit Pos */}
      {showPosModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-bold text-gray-900 mb-4">{editingPosId ? 'Edit Pos' : 'Tambah Pos'}</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-700">Nama Pos *</label>
                <input value={posNama} onChange={e => setPosNama(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Tipe</label>
                <select value={posTipe} onChange={e => setPosTipe(e.target.value as typeof posTipe)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                  <option value="PENDAPATAN">Pendapatan</option>
                  <option value="PENGELUARAN">Pengeluaran</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Jumlah Anggaran (Rp) *</label>
                <input type="number" value={posJumlah} onChange={e => setPosJumlah(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Keterangan</label>
                <input value={posKet} onChange={e => setPosKet(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => { setShowPosModal(false); setEditingPosId(null) }} className="flex-1 border border-gray-200 text-gray-700 text-sm py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={handleSimpanPos} disabled={!posNama || !posJumlah} className="flex-1 bg-primary-600 text-white text-sm py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* Konfirmasi tutup anggaran */}
      {closingId && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl space-y-4">
            <h3 className="font-semibold text-gray-900">Tutup Anggaran?</h3>
            <p className="text-sm text-gray-600">Anggaran yang ditutup tidak dapat diubah kembali.</p>
            <div className="flex gap-3">
              <button onClick={() => setClosingId(null)} className="flex-1 border border-gray-200 text-gray-700 text-sm py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={confirmTutup} className="flex-1 bg-red-600 text-white text-sm py-2 rounded-lg hover:bg-red-700">Ya, Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
