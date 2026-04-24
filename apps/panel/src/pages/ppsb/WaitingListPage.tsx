import { useState, useMemo } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import type { WaitingList, PriorityWaitingList, StatusWaitingList } from '@shared/types'
import { Users, CheckCircle, XCircle, ArrowUp } from 'lucide-react'

const PRIORITY_COLORS: Record<PriorityWaitingList, string> = {
  REGULAR: 'bg-gray-100 text-gray-600',
  PRESTASI: 'bg-blue-100 text-blue-700',
  BEASISWA: 'bg-amber-100 text-amber-700',
}

const STATUS_COLORS: Record<StatusWaitingList, string> = {
  MENUNGGU: 'bg-yellow-100 text-yellow-700',
  DIPROMOSIKAN: 'bg-green-100 text-green-700',
  DIBATALKAN: 'bg-red-100 text-red-700',
  KADALUARSA: 'bg-gray-100 text-gray-500',
}

export function WaitingListPage() {
  const [filterLembaga, setFilterLembaga] = useState('')
  const [filterGelombang, setFilterGelombang] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterPrioritas, setFilterPrioritas] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [promosiModal, setPromosiModal] = useState<{ open: boolean; item: WaitingList | null }>({ open: false, item: null })
  const [batalModal, setBatalModal] = useState<{ open: boolean; item: WaitingList | null }>({ open: false, item: null })
  const [alasan, setAlasan] = useState('')

  const list = useMemo(() => {
    let items = [...db.waitingList]
    if (filterLembaga) items = items.filter(w => w.lembaga === filterLembaga)
    if (filterGelombang) items = items.filter(w => w.gelombang === filterGelombang)
    if (filterStatus) items = items.filter(w => w.status === filterStatus)
    if (filterPrioritas) items = items.filter(w => w.prioritas === filterPrioritas)
    return items.sort((a, b) => a.nomorAntrian - b.nomorAntrian)
  }, [filterLembaga, filterGelombang, filterStatus, filterPrioritas, refresh])

  const stats = useMemo(() => ({
    menunggu: db.waitingList.filter(w => w.status === 'MENUNGGU').length,
    dipromosikan: db.waitingList.filter(w => w.status === 'DIPROMOSIKAN').length,
    dibatalkan: db.waitingList.filter(w => w.status === 'DIBATALKAN').length,
  }), [refresh])

  function promosi() {
    if (!promosiModal.item) return
    const idx = db.waitingList.findIndex(w => w.id === promosiModal.item!.id)
    db.waitingList[idx].status = 'DIPROMOSIKAN'
    db.waitingList[idx].promosiAt = new Date().toISOString()
    db.waitingList[idx].promosiOleh = 'Koordinator PPSB'
    db.waitingList[idx].keterangan = alasan || undefined
    db.ppsbAuditLog.push({
      id: generateId('pal'), userId: 'staf-002', namaUser: 'Koordinator PPSB',
      timestamp: new Date().toISOString(), aksi: 'PROMOSI_WAITING_LIST',
      targetType: 'WAITING_LIST', targetId: promosiModal.item!.id,
      namaCalonSantri: promosiModal.item!.namaCalonSantri,
      detail: `Dipromosi manual dari waiting list${alasan ? ': ' + alasan : ''}`,
      dataBaru: '{"status":"DIPROMOSIKAN"}', isMassal: false,
    })
    persistDb()
    setPromosiModal({ open: false, item: null })
    setAlasan('')
    setRefresh(r => r + 1)
  }

  function batal() {
    if (!batalModal.item) return
    const idx = db.waitingList.findIndex(w => w.id === batalModal.item!.id)
    db.waitingList[idx].status = 'DIBATALKAN'
    db.waitingList[idx].keterangan = alasan || 'Dibatalkan oleh panitia'
    persistDb()
    setBatalModal({ open: false, item: null })
    setAlasan('')
    setRefresh(r => r + 1)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Waiting List</h1>
        <p className="text-gray-500 text-sm mt-1">Calon santri yang masuk daftar tunggu karena kuota terbatas</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Menunggu', value: stats.menunggu, icon: Users, color: 'text-yellow-600', bg: 'bg-yellow-50' },
          { label: 'Dipromosikan', value: stats.dipromosikan, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Dibatalkan', value: stats.dibatalkan, icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
            <div className={`w-10 h-10 ${s.bg} rounded-lg flex items-center justify-center`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div>
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select value={filterLembaga} onChange={e => setFilterLembaga(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Lembaga</option>
          {['MTs', 'MA', 'MI', 'SMK'].map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={filterGelombang} onChange={e => setFilterGelombang(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Gelombang</option>
          <option value="Gelombang 1">Gelombang 1</option>
          <option value="Gelombang 2">Gelombang 2</option>
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Status</option>
          {(['MENUNGGU', 'DIPROMOSIKAN', 'DIBATALKAN', 'KADALUARSA'] as const).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterPrioritas} onChange={e => setFilterPrioritas(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Prioritas</option>
          {(['REGULAR', 'PRESTASI', 'BEASISWA'] as const).map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="text-left p-3">No Antrian</th>
              <th className="text-left p-3">Nama</th>
              <th className="text-left p-3">Lembaga</th>
              <th className="text-left p-3">Gelombang</th>
              <th className="text-left p-3">Tanggal Daftar</th>
              <th className="text-left p-3">Prioritas</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map(w => (
              <tr key={w.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="p-3 font-bold text-gray-700">{w.nomorAntrian}</td>
                <td className="p-3 font-medium text-gray-900">{w.namaCalonSantri}</td>
                <td className="p-3">{w.lembaga}</td>
                <td className="p-3">{w.gelombang}</td>
                <td className="p-3 text-gray-500">{w.tanggalDaftar}</td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS[w.prioritas]}`}>{w.prioritas}</span></td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[w.status]}`}>{w.status}</span></td>
                <td className="p-3">
                  {w.status === 'MENUNGGU' && (
                    <div className="flex gap-2">
                      <button onClick={() => { setPromosiModal({ open: true, item: w }); setAlasan('') }}
                        className="flex items-center gap-1 text-xs px-2 py-1 bg-green-50 text-green-700 rounded hover:bg-green-100">
                        <ArrowUp className="w-3 h-3" /> Promosi
                      </button>
                      <button onClick={() => { setBatalModal({ open: true, item: w }); setAlasan('') }}
                        className="flex items-center gap-1 text-xs px-2 py-1 bg-red-50 text-red-700 rounded hover:bg-red-100">
                        <XCircle className="w-3 h-3" /> Batalkan
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-gray-400">Tidak ada data waiting list</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Promosi Modal */}
      {promosiModal.open && promosiModal.item && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Promosi Manual</h2>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
              <p className="font-medium text-amber-800">{promosiModal.item.namaCalonSantri}</p>
              <p className="text-amber-600">{promosiModal.item.lembaga} · {promosiModal.item.gelombang} · No. Antrian: {promosiModal.item.nomorAntrian}</p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">Alasan Promosi (opsional)</label>
              <textarea value={alasan} onChange={e => setAlasan(e.target.value)} rows={3}
                placeholder="Contoh: Ada slot kosong dari calon yang mengundurkan diri"
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
            </div>
            <p className="text-xs text-gray-500">Calon akan dipindah dari waiting list ke proses normal. Tindakan ini tidak bisa dibatalkan.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setPromosiModal({ open: false, item: null })}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={promosi} className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700">Konfirmasi Promosi</button>
            </div>
          </div>
        </div>
      )}

      {/* Batal Modal */}
      {batalModal.open && batalModal.item && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Batalkan Waiting List</h2>
            <p className="text-sm text-gray-600"><strong>{batalModal.item.namaCalonSantri}</strong> akan dihapus dari daftar tunggu.</p>
            <div>
              <label className="text-xs font-medium text-gray-700">Alasan Pembatalan</label>
              <textarea value={alasan} onChange={e => setAlasan(e.target.value)} rows={2}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setBatalModal({ open: false, item: null })}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Kembali</button>
              <button onClick={batal} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Batalkan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
