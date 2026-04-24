import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { db, generateId, persistDb, formatRupiah } from '@shared/index'
import type { TransaksiPG, StatusTransaksiPG } from '@shared/types'
import { Search, CheckCircle, XCircle } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  MENUNGGU: 'bg-yellow-100 text-yellow-700',
  DIBAYAR: 'bg-green-100 text-green-700',
  GAGAL: 'bg-red-100 text-red-700',
  KADALUARSA: 'bg-gray-100 text-gray-600',
  DIBATALKAN: 'bg-orange-100 text-orange-700',
}

export function TransaksiPGPage() {
  const [searchParams] = useSearchParams()
  const initStatus = searchParams.get('status') ?? ''

  const [filterStatus, setFilterStatus] = useState<string>(initStatus)
  const [filterMetode, setFilterMetode] = useState('')
  const [search, setSearch] = useState('')
  const [simulasiModal, setSimulasiModal] = useState<{ open: boolean; trx: TransaksiPG | null }>({ open: false, trx: null })
  const [simulasiResult, setSimulasiResult] = useState<'BERHASIL' | 'GAGAL'>('BERHASIL')
  const [catatan, setCatatan] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [refresh, setRefresh] = useState(0)

  const transaksi = useMemo(() => {
    let list = [...db.transaksiPG]
    if (filterStatus) list = list.filter(t => t.status === filterStatus)
    if (filterMetode) list = list.filter(t => t.metodeId === filterMetode)
    if (search) list = list.filter(t =>
      t.noTransaksi.toLowerCase().includes(search.toLowerCase()) ||
      t.tagihanId.toLowerCase().includes(search.toLowerCase())
    )
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [filterStatus, filterMetode, search, refresh])

  function openSimulasi(trx: TransaksiPG) {
    setSimulasiModal({ open: true, trx })
    setSimulasiResult('BERHASIL')
    setCatatan('')
  }

  function executeSimulasi() {
    const trx = simulasiModal.trx!
    const now = new Date().toISOString()
    const idx = db.transaksiPG.findIndex(t => t.id === trx.id)

    if (simulasiResult === 'BERHASIL') {
      db.transaksiPG[idx].status = 'DIBAYAR'
      db.transaksiPG[idx].catatanKonfirmasi = catatan || 'Pembayaran dikonfirmasi via simulasi'
      db.transaksiPG[idx].dikonfirmasiOleh = 'Staf Panel'
      db.transaksiPG[idx].dikonfirmasiAt = now
      // Update tagihan
      const tidx = db.tagihan.findIndex(t => t.id === trx.tagihanId)
      if (tidx >= 0) { db.tagihan[tidx].status = 'PAID'; db.tagihan[tidx].nominal_dibayar = db.tagihan[tidx].nominal }
      db.reconciliationLog.push({ id: generateId('rec'), transaksiId: trx.id, tagihanId: trx.tagihanId, status: 'SUKSES', retryCount: 0, createdAt: now, updatedAt: now })
    } else {
      db.transaksiPG[idx].status = 'GAGAL'
      db.reconciliationLog.push({ id: generateId('rec'), transaksiId: trx.id, tagihanId: trx.tagihanId, status: 'GAGAL', pesanError: catatan || 'Pembayaran gagal', retryCount: 0, createdAt: now, updatedAt: now })
    }
    persistDb()
    setSimulasiModal({ open: false, trx: null })
    setRefresh(r => r + 1)
  }

  function massKonfirmasi() {
    const now = new Date().toISOString()
    selected.forEach(id => {
      const idx = db.transaksiPG.findIndex(t => t.id === id)
      if (idx >= 0 && db.transaksiPG[idx].status === 'MENUNGGU') {
        db.transaksiPG[idx].status = 'DIBAYAR'
        db.transaksiPG[idx].dikonfirmasiAt = now
        db.transaksiPG[idx].dikonfirmasiOleh = 'Staf Panel (Massal)'
        const tidx = db.tagihan.findIndex(t => t.id === db.transaksiPG[idx].tagihanId)
        if (tidx >= 0) db.tagihan[tidx].status = 'PAID'
        db.reconciliationLog.push({ id: generateId('rec'), transaksiId: id, tagihanId: db.transaksiPG[idx].tagihanId, status: 'SUKSES', retryCount: 0, createdAt: now, updatedAt: now })
      }
    })
    persistDb()
    setSelected(new Set())
    setRefresh(r => r + 1)
  }

  const metodes = db.metodePembayaranPG
  const statusList: StatusTransaksiPG[] = ['MENUNGGU', 'DIBAYAR', 'GAGAL', 'KADALUARSA', 'DIBATALKAN']

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transaksi Payment Gateway</h1>
          <p className="text-gray-500 text-sm mt-1">Daftar semua transaksi dan simulasi pembayaran</p>
        </div>
        {selected.size > 0 && (
          <button onClick={massKonfirmasi} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700">
            <CheckCircle className="w-4 h-4" /> Konfirmasi {selected.size} Transaksi
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari no transaksi..."
            className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm w-48 focus:outline-none focus:ring-1 focus:ring-primary-500" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Status</option>
          {statusList.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterMetode} onChange={e => setFilterMetode(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Metode</option>
          {metodes.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="p-3 w-8">
                <input type="checkbox" onChange={e => {
                  if (e.target.checked) setSelected(new Set(transaksi.filter(t => t.status === 'MENUNGGU').map(t => t.id)))
                  else setSelected(new Set())
                }} />
              </th>
              <th className="text-left p-3">No Transaksi</th>
              <th className="text-left p-3">Metode</th>
              <th className="text-right p-3">Nominal</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Batas Waktu</th>
              <th className="text-left p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {transaksi.map(t => {
              const met = metodes.find(m => m.id === t.metodeId)
              return (
                <tr key={t.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="p-3">
                    {t.status === 'MENUNGGU' && (
                      <input type="checkbox" checked={selected.has(t.id)}
                        onChange={e => {
                          const s = new Set(selected)
                          if (e.target.checked) s.add(t.id); else s.delete(t.id)
                          setSelected(s)
                        }} />
                    )}
                  </td>
                  <td className="p-3 font-mono text-xs">{t.noTransaksi}</td>
                  <td className="p-3">{met?.nama ?? t.kode}</td>
                  <td className="p-3 text-right font-medium">{formatRupiah(t.nominal)}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[t.status]}`}>{t.status}</span>
                  </td>
                  <td className="p-3 text-xs text-gray-500">{t.batasWaktu.slice(0, 16).replace('T', ' ')}</td>
                  <td className="p-3">
                    {t.status === 'MENUNGGU' && (
                      <button onClick={() => openSimulasi(t)}
                        className="text-xs px-2 py-1 bg-primary-50 text-primary-700 rounded hover:bg-primary-100">
                        Simulasi Bayar
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
            {transaksi.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-gray-400">Tidak ada transaksi</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Simulasi Modal */}
      {simulasiModal.open && simulasiModal.trx && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-semibold">Simulasi Pembayaran</h2>
            <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
              <div className="flex justify-between"><span className="text-gray-500">No Transaksi</span><span className="font-mono">{simulasiModal.trx.noTransaksi}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Nominal</span><span className="font-semibold">{formatRupiah(simulasiModal.trx.nominal)}</span></div>
              {simulasiModal.trx.nomorVA && <div className="flex justify-between"><span className="text-gray-500">No VA</span><span className="font-mono">{simulasiModal.trx.nomorVA}</span></div>}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-700">Hasil Simulasi</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="radio" checked={simulasiResult === 'BERHASIL'} onChange={() => setSimulasiResult('BERHASIL')} />
                  <CheckCircle className="w-4 h-4 text-green-600" /> Berhasil
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="radio" checked={simulasiResult === 'GAGAL'} onChange={() => setSimulasiResult('GAGAL')} />
                  <XCircle className="w-4 h-4 text-red-500" /> Gagal
                </label>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">Catatan (opsional)</label>
              <textarea value={catatan} onChange={e => setCatatan(e.target.value)} rows={2}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setSimulasiModal({ open: false, trx: null })} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={executeSimulasi} className={`px-4 py-2 text-sm text-white rounded-lg ${simulasiResult === 'BERHASIL' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}>
                Eksekusi Simulasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
