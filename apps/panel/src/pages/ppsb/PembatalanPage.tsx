import { useState, useMemo } from 'react'
import { db, generateId, formatRupiah, persistDb } from '@shared/index'
import type { PengajuanPembatalan, StatusPembatalan, AlasanPembatalan } from '@shared/types'
import { Plus, CheckCircle, XCircle, DollarSign } from 'lucide-react'

const STATUS_COLORS: Record<StatusPembatalan, string> = {
  DIAJUKAN: 'bg-yellow-100 text-yellow-700',
  DISETUJUI: 'bg-green-100 text-green-700',
  DITOLAK: 'bg-red-100 text-red-700',
  DIPROSES: 'bg-blue-100 text-blue-700',
  SELESAI: 'bg-gray-100 text-gray-600',
  DIBATALKAN_CALON: 'bg-orange-100 text-orange-700',
}

const ALASAN_LABELS: Record<AlasanPembatalan, string> = {
  PINDAH_SEKOLAH: 'Pindah Sekolah',
  ALASAN_EKONOMI: 'Alasan Ekonomi',
  DITERIMA_PESANTREN_LAIN: 'Diterima Pesantren Lain',
  TIDAK_BERMINAT: 'Tidak Berminat',
  MENINGGAL_DUNIA: 'Meninggal Dunia',
  LAINNYA: 'Lainnya',
}

export function PembatalanPage() {
  const [filterStatus, setFilterStatus] = useState('')
  const [filterPengaju, setFilterPengaju] = useState('')
  const [search, setSearch] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [approveModal, setApproveModal] = useState<{ open: boolean; item: PengajuanPembatalan | null }>({ open: false, item: null })
  const [tolakModal, setTolakModal] = useState<{ open: boolean; item: PengajuanPembatalan | null }>({ open: false, item: null })
  const [refundModal, setRefundModal] = useState<{ open: boolean; item: PengajuanPembatalan | null }>({ open: false, item: null })
  const [buatModal, setBuatModal] = useState(false)
  const [approveForm, setApproveForm] = useState({ perluRefund: false, nominal: 0, catatan: '' })
  const [refundError, setRefundError] = useState('')
  const [alasanTolak, setAlasanTolak] = useState('')
  const [newForm, setNewForm] = useState({ pendaftaranId: '', namaCalon: '', alasan: 'LAINNYA' as AlasanPembatalan, keterangan: '' })

  const list = useMemo(() => {
    let items = [...db.pengajuanPembatalan]
    if (filterStatus) items = items.filter(p => p.status === filterStatus)
    if (filterPengaju) items = items.filter(p => p.pengaju === filterPengaju)
    if (search) items = items.filter(p => p.namaCalonSantri.toLowerCase().includes(search.toLowerCase()))
    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [filterStatus, filterPengaju, search, refresh])

  const stats = useMemo(() => ({
    diajukan: db.pengajuanPembatalan.filter(p => p.status === 'DIAJUKAN').length,
    disetujui: db.pengajuanPembatalan.filter(p => p.status === 'DISETUJUI').length,
    selesai: db.pengajuanPembatalan.filter(p => p.status === 'SELESAI').length,
  }), [refresh])

  function prosesRefund() {
    if (!refundModal.item) return
    const item = refundModal.item
    const idx = db.pengajuanPembatalan.findIndex(p => p.id === item.id)
    db.pengajuanPembatalan[idx].status = 'SELESAI'
    db.pengajuanPembatalan[idx].statusRefund = 'SELESAI'
    db.pengajuanPembatalan[idx].updatedAt = new Date().toISOString()
    const nominal = item.nominalRefund ?? 0
    if (nominal > 0) {
      db.jurnalAkuntansi.push({
        id: generateId('jrn'),
        tanggal: new Date().toISOString().slice(0, 10),
        keterangan: `Refund pembatalan PPSB - ${item.namaCalonSantri}`,
        debit: '4004', kredit: '1001',
        nominal,
        refId: item.id, refType: 'refund_pembatalan',
      })
    }
    persistDb()
    setRefundModal({ open: false, item: null })
    setRefresh(r => r + 1)
  }

  function approve() {
    if (!approveModal.item) return
    if (approveForm.perluRefund && approveForm.nominal > 0) {
      const totalDibayar = db.pembayaran
        .filter(p => p.tagihan_id === approveModal.item!.pendaftaranId && p.nominal > 0)
        .reduce((s, p) => s + p.nominal, 0)
      if (approveForm.nominal > totalDibayar) {
        setRefundError(`Nominal refund melebihi total pembayaran yang diterima (${formatRupiah(totalDibayar)})`)
        return
      }
    }
    setRefundError('')
    const idx = db.pengajuanPembatalan.findIndex(p => p.id === approveModal.item!.id)
    db.pengajuanPembatalan[idx].status = 'DISETUJUI'
    db.pengajuanPembatalan[idx].catatanPanitia = approveForm.catatan || 'Pembatalan disetujui'
    db.pengajuanPembatalan[idx].perluRefund = approveForm.perluRefund
    db.pengajuanPembatalan[idx].nominalRefund = approveForm.perluRefund ? approveForm.nominal : undefined
    db.pengajuanPembatalan[idx].statusRefund = approveForm.perluRefund ? 'PENDING' : undefined
    db.pengajuanPembatalan[idx].updatedAt = new Date().toISOString()
    persistDb()
    setApproveModal({ open: false, item: null })
    setApproveForm({ perluRefund: false, nominal: 0, catatan: '' })
    setRefundError('')
    setRefresh(r => r + 1)
  }

  function tolak() {
    if (!tolakModal.item || !alasanTolak) return
    const idx = db.pengajuanPembatalan.findIndex(p => p.id === tolakModal.item!.id)
    db.pengajuanPembatalan[idx].status = 'DITOLAK'
    db.pengajuanPembatalan[idx].alasanTolak = alasanTolak
    db.pengajuanPembatalan[idx].updatedAt = new Date().toISOString()
    persistDb()
    setTolakModal({ open: false, item: null })
    setAlasanTolak('')
    setRefresh(r => r + 1)
  }

  function selesaikan(id: string) {
    const idx = db.pengajuanPembatalan.findIndex(p => p.id === id)
    db.pengajuanPembatalan[idx].status = 'SELESAI'
    db.pengajuanPembatalan[idx].updatedAt = new Date().toISOString()
    persistDb()
    setRefresh(r => r + 1)
  }

  function buatPembatalan() {
    if (!newForm.pendaftaranId || !newForm.namaCalon) return
    const now = new Date().toISOString()
    db.pengajuanPembatalan.push({
      id: generateId('pmb'), pendaftaranId: newForm.pendaftaranId,
      namaCalonSantri: newForm.namaCalon, pengaju: 'PANITIA',
      alasan: newForm.alasan, keteranganAlasan: newForm.keterangan,
      status: 'DIAJUKAN', perluRefund: false,
      createdAt: now, updatedAt: now,
    })
    persistDb()
    setBuatModal(false)
    setNewForm({ pendaftaranId: '', namaCalon: '', alasan: 'LAINNYA', keterangan: '' })
    setRefresh(r => r + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pembatalan Pendaftaran</h1>
          <p className="text-gray-500 text-sm mt-1">Kelola pengajuan pembatalan dari calon santri</p>
        </div>
        <button onClick={() => setBuatModal(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Buat Manual
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Diajukan', value: stats.diajukan, color: 'text-yellow-600' },
          { label: 'Disetujui', value: stats.disetujui, color: 'text-green-600' },
          { label: 'Selesai', value: stats.selesai, color: 'text-gray-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Status</option>
          {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterPengaju} onChange={e => setFilterPengaju(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Pengaju</option>
          <option value="CALON">Calon</option>
          <option value="PANITIA">Panitia</option>
        </select>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama calon..."
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none w-48" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="text-left p-3">Nama Calon</th>
              <th className="text-left p-3">Pengaju</th>
              <th className="text-left p-3">Alasan</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Refund</th>
              <th className="text-left p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map(p => (
              <tr key={p.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="p-3 font-medium">{p.namaCalonSantri}</td>
                <td className="p-3">{p.pengaju}</td>
                <td className="p-3 text-gray-600">{ALASAN_LABELS[p.alasan]}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[p.status]}`}>{p.status}</span></td>
                <td className="p-3">
                  {p.perluRefund && (
                    <span className="flex items-center gap-1 text-xs text-green-600">
                      <DollarSign className="w-3 h-3" /> {formatRupiah(p.nominalRefund ?? 0)}
                      {p.statusRefund && <span className={`ml-1 px-1.5 rounded ${p.statusRefund === 'SELESAI' ? 'bg-green-100' : 'bg-yellow-100 text-yellow-700'}`}>{p.statusRefund}</span>}
                    </span>
                  )}
                </td>
                <td className="p-3">
                  <div className="flex gap-2">
                    {p.status === 'DIAJUKAN' && (
                      <>
                        <button onClick={() => { setApproveModal({ open: true, item: p }); setApproveForm({ perluRefund: false, nominal: 0, catatan: '' }) }}
                          className="flex items-center gap-1 text-xs px-2 py-1 bg-green-50 text-green-700 rounded hover:bg-green-100">
                          <CheckCircle className="w-3 h-3" /> Setujui
                        </button>
                        <button onClick={() => { setTolakModal({ open: true, item: p }); setAlasanTolak('') }}
                          className="flex items-center gap-1 text-xs px-2 py-1 bg-red-50 text-red-700 rounded hover:bg-red-100">
                          <XCircle className="w-3 h-3" /> Tolak
                        </button>
                      </>
                    )}
                    {p.status === 'DISETUJUI' && p.perluRefund && p.statusRefund !== 'SELESAI' && (
                      <button onClick={() => setRefundModal({ open: true, item: p })}
                        className="flex items-center gap-1 text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded hover:bg-blue-100">
                        <DollarSign className="w-3 h-3" /> Proses Refund
                      </button>
                    )}
                    {p.status === 'DISETUJUI' && (!p.perluRefund || p.statusRefund === 'SELESAI') && (
                      <button onClick={() => selesaikan(p.id)}
                        className="text-xs px-2 py-1 bg-gray-50 text-gray-700 rounded hover:bg-gray-100">Selesaikan</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-gray-400">Tidak ada pengajuan pembatalan</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Approve Modal */}
      {approveModal.open && approveModal.item && (() => {
        const totalDibayar = db.pembayaran
          .filter(p => p.tagihan_id === approveModal.item!.pendaftaranId && p.nominal > 0)
          .reduce((s, p) => s + p.nominal, 0)
        return (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
              <h2 className="text-lg font-semibold">Setujui Pembatalan</h2>
              <p className="text-sm text-gray-600">Pembatalan untuk <strong>{approveModal.item!.namaCalonSantri}</strong></p>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={approveForm.perluRefund} onChange={e => { setApproveForm(f => ({ ...f, perluRefund: e.target.checked })); setRefundError('') }} />
                Perlu Refund
              </label>
              {approveForm.perluRefund && (
                <div className="space-y-2">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-xs text-blue-700">
                    Total pembayaran tercatat: <strong>{formatRupiah(totalDibayar)}</strong>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-700">Nominal Refund (Rp, maks. {formatRupiah(totalDibayar)})</label>
                    <input type="number" value={approveForm.nominal} max={totalDibayar}
                      onChange={e => { setApproveForm(f => ({ ...f, nominal: +e.target.value })); setRefundError('') }}
                      className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                  </div>
                  {refundError && <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">{refundError}</p>}
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-gray-700">Catatan</label>
                <textarea value={approveForm.catatan} onChange={e => setApproveForm(f => ({ ...f, catatan: e.target.value }))} rows={2}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="flex gap-3 justify-end">
                <button onClick={() => { setApproveModal({ open: false, item: null }); setRefundError('') }} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
                <button onClick={approve} className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700">Setujui</button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Tolak Modal */}
      {tolakModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-semibold">Tolak Pembatalan</h2>
            <div>
              <label className="text-xs font-medium text-gray-700">Alasan Penolakan (wajib)</label>
              <textarea value={alasanTolak} onChange={e => setAlasanTolak(e.target.value)} rows={3}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setTolakModal({ open: false, item: null })} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={tolak} disabled={!alasanTolak} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">Tolak</button>
            </div>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      {refundModal.open && refundModal.item && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-semibold">Proses Refund</h2>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
              <p className="font-medium text-amber-800">Simulasi Refund</p>
              <p className="text-amber-700">Nominal: {formatRupiah(refundModal.item.nominalRefund ?? 0)}</p>
              <p className="text-xs text-amber-600 mt-1">⚠️ SIMULASI — tidak terhubung Finance MVP</p>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setRefundModal({ open: false, item: null })} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Tutup</button>
              <button onClick={prosesRefund} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">Tandai Selesai (Simulasi)</button>
            </div>
          </div>
        </div>
      )}

      {/* Buat Manual Modal */}
      {buatModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-semibold">Buat Pembatalan Manual</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-700">ID Pendaftaran</label>
                <input value={newForm.pendaftaranId} onChange={e => setNewForm(f => ({ ...f, pendaftaranId: e.target.value }))}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Nama Calon</label>
                <input value={newForm.namaCalon} onChange={e => setNewForm(f => ({ ...f, namaCalon: e.target.value }))}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Alasan</label>
                <select value={newForm.alasan} onChange={e => setNewForm(f => ({ ...f, alasan: e.target.value as AlasanPembatalan }))}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  {Object.entries(ALASAN_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Keterangan</label>
                <textarea value={newForm.keterangan} onChange={e => setNewForm(f => ({ ...f, keterangan: e.target.value }))} rows={2}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setBuatModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={buatPembatalan} disabled={!newForm.pendaftaranId || !newForm.namaCalon}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
