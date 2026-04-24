import { useState, useMemo } from 'react'
import { Eye, CheckCircle, AlertCircle, XCircle, Plus } from 'lucide-react'
import { db, generateId, persistDb } from '@shared/index'
import type { PengajuanBeasiswaFinance, StatusPengajuanBeasiswaFinance } from '@shared/types'

const STATUS_COLORS: Record<StatusPengajuanBeasiswaFinance, string> = {
  MENUNGGU_REVIEW:     'bg-amber-100 text-amber-700',
  PERLU_REVIEW_ULANG:  'bg-orange-100 text-orange-700',
  DISETUJUI:           'bg-emerald-100 text-emerald-700',
  DITOLAK:             'bg-red-100 text-red-700',
  DIBATALKAN:          'bg-gray-100 text-gray-600',
}

export function PengajuanBeasiswaPage() {
  const [list, setList] = useState<PengajuanBeasiswaFinance[]>(() => [...db.pengajuanBeasiswaFinance])
  const [filterStatus, setFilterStatus] = useState<StatusPengajuanBeasiswaFinance | 'SEMUA'>('SEMUA')
  const [filterProgram, setFilterProgram] = useState('')
  const [search, setSearch] = useState('')
  const [reviewItem, setReviewItem] = useState<PengajuanBeasiswaFinance | null>(null)
  const [showManual, setShowManual] = useState(false)
  const [catatan, setCatatan] = useState('')
  const [alasanTolak, setAlasanTolak] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [manualForm, setManualForm] = useState({ santriId: '', programId: '', alasan: '' })

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const stats = useMemo(() => ({
    menunggu: list.filter(p => p.status === 'MENUNGGU_REVIEW').length,
    perluUlang: list.filter(p => p.status === 'PERLU_REVIEW_ULANG').length,
    disetujui: list.filter(p => p.status === 'DISETUJUI').length,
    ditolak: list.filter(p => p.status === 'DITOLAK').length,
  }), [list])

  const filtered = useMemo(() => list.filter(p => {
    if (filterStatus !== 'SEMUA' && p.status !== filterStatus) return false
    if (filterProgram && p.programId !== filterProgram) return false
    if (search && !p.namaSantri.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }), [list, filterStatus, filterProgram, search])

  function refresh() { setList([...db.pengajuanBeasiswaFinance]) }

  function handleSetujui() {
    if (!reviewItem) return
    const prog = db.programBeasiswa.find(p => p.id === reviewItem.programId)
    if (prog?.kuota) {
      const penerima = db.penerimaanBeasiswaFinance.filter(p => p.programId === prog.id && p.status === 'AKTIF').length
      if (penerima >= prog.kuota) showToast('Peringatan: Kuota program sudah penuh, tetapi masih bisa disetujui.')
    }
    const idx = db.pengajuanBeasiswaFinance.findIndex(p => p.id === reviewItem.id)
    if (idx >= 0) {
      db.pengajuanBeasiswaFinance[idx] = {
        ...db.pengajuanBeasiswaFinance[idx],
        status: 'DISETUJUI',
        direviewOleh: 'Admin Keuangan',
        direviewAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      // Auto-create penerimaan
      const pnbId = generateId('pnb')
      db.penerimaanBeasiswaFinance.push({
        id: pnbId,
        santriId: reviewItem.santriId,
        namaSantri: reviewItem.namaSantri,
        programId: reviewItem.programId,
        pengajuanId: reviewItem.id,
        tglMulai: new Date().toISOString().split('T')[0],
        status: 'AKTIF',
        keterangan: 'Disetujui dari pengajuan',
        createdAt: new Date().toISOString(),
      })
      // B3 — auto-apply jurnal potongan beasiswa ke tagihan UNPAID/OVERDUE
      const prog = db.programBeasiswa.find(p => p.id === reviewItem.programId)
      if (prog?.jenis === 'POTONGAN_TAGIHAN' && prog.besaranPersen) {
        const today = new Date().toISOString().slice(0, 10)
        db.tagihan
          .filter(t => t.santri_id === reviewItem.santriId && (t.status === 'UNPAID' || t.status === 'OVERDUE'))
          .forEach(t => {
            const potongan = Math.round(t.nominal * prog.besaranPersen! / 100)
            t.nominal = Math.max(0, t.nominal - potongan)
            if (t.nominal === 0) t.status = 'WAIVED'
            db.jurnalAkuntansi.push({
              id: generateId('jrn'), tanggal: today,
              keterangan: `Potongan beasiswa ${prog.nama} — ${reviewItem.namaSantri}`,
              debit: '5009',
              kredit: t.tipe === 'UANG_PANGKAL' ? '1102' : '1101',
              nominal: potongan,
              refId: pnbId, refType: 'pembayaran_tagihan',
            })
          })
      }
      persistDb()
    }
    refresh()
    setReviewItem(null)
    showToast('Pengajuan disetujui dan penerimaan dibuat')
  }

  function handlePerluUlang() {
    if (!reviewItem || !catatan.trim()) { showToast('Catatan wajib diisi'); return }
    const idx = db.pengajuanBeasiswaFinance.findIndex(p => p.id === reviewItem.id)
    if (idx >= 0) {
      db.pengajuanBeasiswaFinance[idx] = { ...db.pengajuanBeasiswaFinance[idx], status: 'PERLU_REVIEW_ULANG', catatan, updatedAt: new Date().toISOString() }
      persistDb()
    }
    refresh(); setReviewItem(null); setCatatan('')
    showToast('Status diperbarui')
  }

  function handleTolak() {
    if (!reviewItem || !alasanTolak.trim()) { showToast('Alasan tolak wajib diisi'); return }
    const idx = db.pengajuanBeasiswaFinance.findIndex(p => p.id === reviewItem.id)
    if (idx >= 0) {
      db.pengajuanBeasiswaFinance[idx] = { ...db.pengajuanBeasiswaFinance[idx], status: 'DITOLAK', alasanTolak, direviewOleh: 'Admin Keuangan', direviewAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
      persistDb()
    }
    refresh(); setReviewItem(null); setAlasanTolak('')
    showToast('Pengajuan ditolak')
  }

  function handleManual() {
    if (!manualForm.santriId || !manualForm.programId || !manualForm.alasan) { showToast('Semua field wajib diisi'); return }
    const santri = db.masterSantri.find(s => s.id === manualForm.santriId)
    if (!santri) return
    db.pengajuanBeasiswaFinance.push({
      id: generateId('pjb'),
      santriId: manualForm.santriId,
      namaSantri: santri.nama_lengkap,
      programId: manualForm.programId,
      alasan: manualForm.alasan,
      status: 'MENUNGGU_REVIEW',
      dibuatOleh: 'ADMIN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    persistDb(); refresh()
    setShowManual(false); setManualForm({ santriId: '', programId: '', alasan: '' })
    showToast('Pengajuan manual dibuat')
  }

  return (
    <div className="space-y-5">
      {toast && <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-sm shadow-lg">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Pengajuan Beasiswa</h2>
          <p className="text-sm text-gray-500">Review dan proses pengajuan beasiswa</p>
        </div>
        <button onClick={() => setShowManual(true)} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Buat Manual
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Menunggu Review', val: stats.menunggu, color: 'text-amber-600' },
          { label: 'Perlu Review Ulang', val: stats.perluUlang, color: 'text-orange-600' },
          { label: 'Disetujui', val: stats.disetujui, color: 'text-emerald-600' },
          { label: 'Ditolak', val: stats.ditolak, color: 'text-red-600' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-gray-100 rounded-xl p-3 text-center">
            <p className={`text-xl font-bold ${s.color}`}>{s.val}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama santri..."
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none w-48" />
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusPengajuanBeasiswaFinance | 'SEMUA')}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none">
          <option value="SEMUA">Semua Status</option>
          <option value="MENUNGGU_REVIEW">Menunggu Review</option>
          <option value="PERLU_REVIEW_ULANG">Perlu Review Ulang</option>
          <option value="DISETUJUI">Disetujui</option>
          <option value="DITOLAK">Ditolak</option>
        </select>
        <select value={filterProgram} onChange={e => setFilterProgram(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none">
          <option value="">Semua Program</option>
          {db.programBeasiswa.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Nama Santri</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500">Program</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500">Tanggal</th>
                <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500">Sumber</th>
                <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500">Status</th>
                <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400 text-sm">Tidak ada pengajuan.</td></tr>
              ) : filtered.map(p => {
                const prog = db.programBeasiswa.find(pr => pr.id === p.programId)
                return (
                  <tr key={p.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-medium text-gray-800">{p.namaSantri}</td>
                    <td className="px-3 py-3 text-gray-600 text-sm">{prog?.nama ?? '-'}</td>
                    <td className="px-3 py-3 text-xs text-gray-500">
                      {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(p.createdAt))}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.dibuatOleh === 'PORTAL' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                        {p.dibuatOleh}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[p.status]}`}>{p.status.replace(/_/g, ' ')}</span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      {(p.status === 'MENUNGGU_REVIEW' || p.status === 'PERLU_REVIEW_ULANG') && (
                        <button onClick={() => { setReviewItem(p); setCatatan(''); setAlasanTolak('') }}
                          className="text-xs text-primary hover:underline flex items-center gap-1 ml-auto">
                          <Eye className="w-3.5 h-3.5" /> Review
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Modal */}
      {reviewItem && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Review Pengajuan</h3>
              <button onClick={() => setReviewItem(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-5 space-y-3">
              <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-sm">
                <p><span className="font-medium text-gray-600">Santri:</span> {reviewItem.namaSantri}</p>
                <p><span className="font-medium text-gray-600">Program:</span> {db.programBeasiswa.find(p => p.id === reviewItem.programId)?.nama}</p>
                <p><span className="font-medium text-gray-600">Alasan:</span> {reviewItem.alasan}</p>
                {reviewItem.dokumen && (
                  <button className="text-xs text-blue-600 hover:underline" onClick={() => alert('Demo — file tidak tersedia')}>
                    Lihat Dokumen: {reviewItem.dokumen}
                  </button>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Catatan (wajib untuk Perlu Review Ulang)</label>
                <textarea value={catatan} onChange={e => setCatatan(e.target.value)}
                  rows={2} placeholder="Catatan review..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Alasan Tolak (wajib jika ditolak)</label>
                <textarea value={alasanTolak} onChange={e => setAlasanTolak(e.target.value)}
                  rows={2} placeholder="Alasan penolakan..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none" />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={handleSetujui} className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-emerald-700">
                  <CheckCircle className="w-4 h-4" /> Setujui
                </button>
                <button onClick={handlePerluUlang} className="flex-1 flex items-center justify-center gap-1.5 bg-orange-100 text-orange-700 py-2 rounded-lg text-sm font-medium hover:bg-orange-200">
                  <AlertCircle className="w-4 h-4" /> Perlu Ulang
                </button>
                <button onClick={handleTolak} className="flex-1 flex items-center justify-center gap-1.5 bg-red-100 text-red-700 py-2 rounded-lg text-sm font-medium hover:bg-red-200">
                  <XCircle className="w-4 h-4" /> Tolak
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Modal */}
      {showManual && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Buat Pengajuan Manual</h3>
              <button onClick={() => setShowManual(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Santri *</label>
                <select value={manualForm.santriId} onChange={e => setManualForm({ ...manualForm, santriId: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih santri...</option>
                  {db.masterSantri.map(s => <option key={s.id} value={s.id}>{s.nama_lengkap} — {s.kelas}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Program Beasiswa *</label>
                <select value={manualForm.programId} onChange={e => setManualForm({ ...manualForm, programId: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih program...</option>
                  {db.programBeasiswa.filter(p => p.status === 'AKTIF').map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Alasan *</label>
                <textarea value={manualForm.alasan} onChange={e => setManualForm({ ...manualForm, alasan: e.target.value })}
                  rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setShowManual(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">Batal</button>
                <button onClick={handleManual} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium">Buat Pengajuan</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
