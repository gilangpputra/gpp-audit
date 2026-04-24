import { useState, useMemo } from 'react'
import { Users, Plus, Edit2, XCircle, Search, Tag } from 'lucide-react'
import { db } from '@shared/index'
import { generateId, persistDb, formatRupiah } from '@shared/index'
import type { PenerimaanBeasiswaFinance } from '@shared/types'
import { TambahPenerimaModal } from './TambahPenerimaModal'

type ModalMode = 'tambah' | 'edit' | 'nonaktifkan' | null

interface FormEdit {
  tglMulai: string
  tglSelesai: string
  keterangan: string
}

const STATUS_COLORS: Record<PenerimaanBeasiswaFinance['status'], string> = {
  AKTIF:    'bg-emerald-100 text-emerald-700',
  NONAKTIF: 'bg-gray-100 text-gray-600',
  BERAKHIR: 'bg-orange-100 text-orange-700',
}

export function PenerimaanBeasiswaPage() {
  const [filterProgram, setFilterProgram] = useState('')
  const [filterStatus, setFilterStatus]   = useState<PenerimaanBeasiswaFinance['status'] | 'SEMUA'>('SEMUA')
  const [search, setSearch]               = useState('')
  const [modalMode, setModalMode]         = useState<ModalMode>(null)
  const [selectedId, setSelectedId]       = useState<string | null>(null)
  const [alasanNonaktif, setAlasanNonaktif] = useState('')
  const [formEdit, setFormEdit]           = useState<FormEdit>({ tglMulai: '', tglSelesai: '', keterangan: '' })
  const [toast, setToast]                 = useState<string | null>(null)
  const [refresh, setRefresh]             = useState(0)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 3500) }

  const programs  = useMemo(() => db.programBeasiswa, [])

  const filtered = useMemo(() => {
    return db.penerimaanBeasiswaFinance.filter(p => {
      if (filterProgram && p.programId !== filterProgram) return false
      if (filterStatus !== 'SEMUA' && p.status !== filterStatus) return false
      if (search && !p.namaSantri.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [filterProgram, filterStatus, search, refresh])

  const selected = useMemo(() => db.penerimaanBeasiswaFinance.find(p => p.id === selectedId), [selectedId])

  function getProgram(id: string) {
    return programs.find(p => p.id === id)
  }

  function getBesaran(programId: string) {
    const prog = getProgram(programId)
    if (!prog) return '-'
    if (prog.jenis === 'POTONGAN_TAGIHAN' && prog.besaranPersen != null) return `${prog.besaranPersen}%`
    if (prog.jenis === 'BANTUAN_DANA' && prog.besaranNominal != null) return formatRupiah(prog.besaranNominal)
    return '-'
  }

  function openEdit(item: PenerimaanBeasiswaFinance) {
    setSelectedId(item.id)
    setFormEdit({ tglMulai: item.tglMulai, tglSelesai: item.tglSelesai ?? '', keterangan: item.keterangan ?? '' })
    setModalMode('edit')
  }

  function openNonaktifkan(item: PenerimaanBeasiswaFinance) {
    setSelectedId(item.id)
    setAlasanNonaktif('')
    setModalMode('nonaktifkan')
  }

  function openTambah() {
    setModalMode('tambah')
  }

  function terapkanKeTagihan(item: PenerimaanBeasiswaFinance) {
    const prog = getProgram(item.programId)
    if (!prog || prog.jenis !== 'POTONGAN_TAGIHAN' || !prog.besaranPersen) return
    const tagihanBelumBayar = db.tagihan.filter(t =>
      t.santri_id === item.santriId &&
      (t.status === 'UNPAID' || t.status === 'OVERDUE')
    )
    if (tagihanBelumBayar.length === 0) {
      showToast('Tidak ada tagihan UNPAID/OVERDUE untuk santri ini.')
      return
    }
    const today = new Date().toISOString().slice(0, 10)
    tagihanBelumBayar.forEach(t => {
      const potongan = Math.round(t.nominal * prog.besaranPersen! / 100)
      t.nominal = Math.max(0, t.nominal - potongan)
      if (t.nominal === 0) t.status = 'WAIVED'
      // Jurnal: debit Piutang SPP (potongan keluar), kredit Beban Beasiswa
      db.jurnalAkuntansi.push({
        id: generateId('jrn'),
        tanggal: today,
        keterangan: `Potongan beasiswa ${prog.nama} — ${item.namaSantri}`,
        debit: '5009',
        kredit: t.tipe === 'UANG_PANGKAL' ? '1102' : '1101',
        nominal: potongan,
        refId: item.id,
        refType: 'pembayaran_tagihan',
      })
    })
    persistDb()
    showToast(`Potongan ${prog.besaranPersen}% diterapkan ke ${tagihanBelumBayar.length} tagihan.`)
  }

  function saveEdit() {
    if (!formEdit.tglMulai) return
    const idx = db.penerimaanBeasiswaFinance.findIndex(p => p.id === selectedId)
    if (idx === -1) return
    db.penerimaanBeasiswaFinance[idx] = {
      ...db.penerimaanBeasiswaFinance[idx],
      tglMulai: formEdit.tglMulai,
      tglSelesai: formEdit.tglSelesai || undefined,
      keterangan: formEdit.keterangan || undefined,
    }
    persistDb()
    setModalMode(null)
  }

  function saveNonaktifkan() {
    const idx = db.penerimaanBeasiswaFinance.findIndex(p => p.id === selectedId)
    if (idx === -1) return
    db.penerimaanBeasiswaFinance[idx] = {
      ...db.penerimaanBeasiswaFinance[idx],
      status: 'NONAKTIF',
      keterangan: alasanNonaktif || db.penerimaanBeasiswaFinance[idx].keterangan,
    }
    persistDb()
    setModalMode(null)
  }

  const stats = useMemo(() => ({
    total:    db.penerimaanBeasiswaFinance.length,
    aktif:    db.penerimaanBeasiswaFinance.filter(p => p.status === 'AKTIF').length,
    nonaktif: db.penerimaanBeasiswaFinance.filter(p => p.status === 'NONAKTIF').length,
    berakhir: db.penerimaanBeasiswaFinance.filter(p => p.status === 'BERAKHIR').length,
  }), [modalMode])

  return (
    <div className="space-y-5">
      {toast && <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-sm shadow-lg">{toast}</div>}
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-base font-bold text-gray-900">Penerima Beasiswa</h2>
          <p className="text-sm text-gray-500">Daftar santri aktif penerima beasiswa</p>
        </div>
        <button onClick={openTambah}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" /> Tambah Manual
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Penerima', value: stats.total,    color: 'text-gray-800' },
          { label: 'Aktif',          value: stats.aktif,    color: 'text-emerald-700' },
          { label: 'Nonaktif',       value: stats.nonaktif, color: 'text-gray-500' },
          { label: 'Berakhir',       value: stats.berakhir, color: 'text-orange-700' },
        ].map(s => (
          <div key={s.label} className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap items-center">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari santri..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <select value={filterProgram} onChange={e => setFilterProgram(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option value="">Semua Program</option>
          {programs.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as typeof filterStatus)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option value="SEMUA">Semua Status</option>
          <option value="AKTIF">Aktif</option>
          <option value="NONAKTIF">Nonaktif</option>
          <option value="BERAKHIR">Berakhir</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <Users className="w-10 h-10 text-gray-200 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Tidak ada data penerima beasiswa.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Santri</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Program</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Jenis</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Besaran</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Tgl Mulai</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Tgl Selesai</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(item => {
                const prog = getProgram(item.programId)
                return (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">{item.namaSantri}</td>
                    <td className="px-4 py-3 text-gray-600">{prog?.nama ?? '-'}</td>
                    <td className="px-4 py-3">
                      {prog && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${prog.jenis === 'POTONGAN_TAGIHAN' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                          {prog.jenis === 'POTONGAN_TAGIHAN' ? 'Potongan' : 'Bantuan Dana'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-700 font-medium">{getBesaran(item.programId)}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(item.tglMulai))}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {item.tglSelesai
                        ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(item.tglSelesai))
                        : <span className="text-gray-400 italic text-xs">Tidak terbatas</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[item.status]}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {item.status === 'AKTIF' ? (
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(item)}
                            className="flex items-center gap-1 text-xs text-primary hover:underline">
                            <Edit2 className="w-3 h-3" /> Edit
                          </button>
                          {prog?.jenis === 'POTONGAN_TAGIHAN' && (
                            <button onClick={() => terapkanKeTagihan(item)}
                              className="flex items-center gap-1 text-xs text-emerald-600 hover:underline">
                              <Tag className="w-3 h-3" /> Terapkan
                            </button>
                          )}
                          <button onClick={() => openNonaktifkan(item)}
                            className="flex items-center gap-1 text-xs text-red-500 hover:underline">
                            <XCircle className="w-3 h-3" /> Nonaktifkan
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400 italic">
                          {item.keterangan ? item.keterangan.substring(0, 30) + (item.keterangan.length > 30 ? '…' : '') : '-'}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Edit Masa Berlaku */}
      {modalMode === 'edit' && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-gray-900">Edit Masa Berlaku</h3>
            <p className="text-sm text-gray-600">Penerima: <span className="font-semibold">{selected.namaSantri}</span></p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tgl Mulai <span className="text-red-500">*</span></label>
                <input type="date" value={formEdit.tglMulai} onChange={e => setFormEdit(p => ({ ...p, tglMulai: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tgl Selesai (opsional)</label>
                <input type="date" value={formEdit.tglSelesai} onChange={e => setFormEdit(p => ({ ...p, tglSelesai: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
                <textarea value={formEdit.keterangan} onChange={e => setFormEdit(p => ({ ...p, keterangan: e.target.value }))}
                  rows={2} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setModalMode(null)} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={saveEdit} disabled={!formEdit.tglMulai}
                className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nonaktifkan */}
      {modalMode === 'nonaktifkan' && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-gray-900">Nonaktifkan Penerima</h3>
            <p className="text-sm text-gray-600">
              Nonaktifkan beasiswa untuk <span className="font-semibold">{selected.namaSantri}</span>?
              Tindakan ini dapat dibatalkan oleh Admin Keuangan.
            </p>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Alasan (opsional)</label>
              <textarea value={alasanNonaktif} onChange={e => setAlasanNonaktif(e.target.value)}
                rows={2} placeholder="Mis: Tidak memenuhi syarat, pindah pesantren..."
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-200 resize-none" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setModalMode(null)} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={saveNonaktifkan}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Nonaktifkan</button>
            </div>
          </div>
        </div>
      )}

      {modalMode === 'tambah' && (
        <TambahPenerimaModal
          onClose={() => setModalMode(null)}
          onSuccess={() => setRefresh(r => r + 1)}
        />
      )}
    </div>
  )
}
