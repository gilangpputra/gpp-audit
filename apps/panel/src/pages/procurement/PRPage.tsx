import { useState } from 'react'
import { Link } from 'react-router-dom'
import { db, persistDb, formatTanggal } from '@shared/index'
import type { StatusPR } from '@shared/types'

const STATUS_BADGE: Record<StatusPR, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  MENUNGGU_PERSETUJUAN: 'bg-yellow-100 text-yellow-700',
  DISETUJUI: 'bg-green-100 text-green-700',
  DITOLAK: 'bg-red-100 text-red-700',
  DIPROSES: 'bg-blue-100 text-blue-700',
  SELESAI: 'bg-emerald-100 text-emerald-700',
  DIBATALKAN: 'bg-gray-100 text-gray-500',
}

export function PRPage() {
  const [, forceUpdate] = useState(0)
  const [filterStatus, setFilterStatus] = useState<StatusPR | ''>('')
  const [toast, setToast] = useState('')

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const list = db.purchaseRequest.filter(pr =>
    !filterStatus || pr.status === filterStatus
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  function handleApprove(id: string) {
    const pr = db.purchaseRequest.find(p => p.id === id)
    if (!pr) return
    pr.status = 'DISETUJUI'
    pr.disetujuiOleh = 'Kepala Unit'
    pr.disetujuiAt = new Date().toISOString()
    pr.updatedAt = new Date().toISOString()
    persistDb()
    showToast('PR disetujui')
    forceUpdate(n => n + 1)
  }

  function handleReject(id: string) {
    const reason = prompt('Alasan penolakan:')
    if (!reason) return
    const pr = db.purchaseRequest.find(p => p.id === id)
    if (!pr) return
    pr.status = 'DITOLAK'
    pr.alasanTolak = reason
    pr.updatedAt = new Date().toISOString()
    persistDb()
    showToast('PR ditolak')
    forceUpdate(n => n + 1)
  }

  function handleSubmit(id: string) {
    const pr = db.purchaseRequest.find(p => p.id === id)
    if (!pr) return
    pr.status = 'MENUNGGU_PERSETUJUAN'
    pr.updatedAt = new Date().toISOString()
    persistDb()
    showToast('PR dikirim untuk persetujuan')
    forceUpdate(n => n + 1)
  }

  return (
    <div className="space-y-4">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm">{toast}</div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Purchase Request</h1>
          <p className="text-sm text-gray-500">Daftar permintaan pengadaan barang</p>
        </div>
        <Link to="/procurement/pr/baru"
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 transition-colors">
          + Buat PR
        </Link>
      </div>

      <div className="flex gap-3">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusPR | '')}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="">Semua Status</option>
          {Object.keys(STATUS_BADGE).map(s => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">No PR</th>
              <th className="px-4 py-3 text-left">Pemohon</th>
              <th className="px-4 py-3 text-center">Items</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-left">Keterangan</th>
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {list.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">Tidak ada data</td></tr>
            ) : list.map(pr => {
              const items = db.purchaseRequestItem.filter(i => i.prId === pr.id)
              return (
                <tr key={pr.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">{pr.noPR}</p>
                      {pr.isAutomatic && (
                        <span className="text-[10px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded">Auto</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400">{formatTanggal(pr.tanggal)}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{pr.pemohon}</td>
                  <td className="px-4 py-3 text-center text-gray-700">{items.length} item</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[pr.status]}`}>
                      {pr.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 max-w-48">
                    <p className="truncate">{pr.keterangan ?? '—'}</p>
                    {pr.alasanTolak && <p className="text-red-500">Tolak: {pr.alasanTolak}</p>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {pr.status === 'DRAFT' && (
                        <>
                          <Link to={`/procurement/pr/${pr.id}/edit`}
                            className="text-xs text-primary-600 hover:text-primary-700 font-medium">Edit</Link>
                          <button onClick={() => handleSubmit(pr.id)}
                            className="text-xs text-green-600 hover:text-green-700 font-medium">Kirim</button>
                        </>
                      )}
                      {pr.status === 'MENUNGGU_PERSETUJUAN' && (
                        <>
                          <button onClick={() => handleApprove(pr.id)}
                            className="text-xs text-green-600 hover:text-green-700 font-medium">Setujui</button>
                          <button onClick={() => handleReject(pr.id)}
                            className="text-xs text-red-500 hover:text-red-600 font-medium">Tolak</button>
                        </>
                      )}
                      {pr.status === 'DISETUJUI' && (
                        <Link to={`/procurement/po/baru?prId=${pr.id}`}
                          className="text-xs text-primary-600 hover:text-primary-700 font-medium">Buat PO</Link>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
