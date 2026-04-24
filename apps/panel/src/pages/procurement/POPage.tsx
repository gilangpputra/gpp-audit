import { useState } from 'react'
import { Link } from 'react-router-dom'
import { db, persistDb, formatRupiah, formatTanggal } from '@shared/index'
import type { StatusPO } from '@shared/types'
import { useAuthPanel } from '../../store/authStore'

const STATUS_BADGE: Record<StatusPO, string> = {
  MENUNGGU_APPROVAL: 'bg-orange-100 text-orange-700', // G30
  DRAFT: 'bg-gray-100 text-gray-600',
  DIKIRIM: 'bg-blue-100 text-blue-700',
  DIKONFIRMASI: 'bg-indigo-100 text-indigo-700',
  DITERIMA_SEBAGIAN: 'bg-yellow-100 text-yellow-700',
  SELESAI: 'bg-green-100 text-green-700',
  DIBATALKAN: 'bg-red-100 text-red-700',
}

const STATUS_LABEL: Record<StatusPO, string> = {
  MENUNGGU_APPROVAL: 'Menunggu Approval',
  DRAFT: 'Draft', DIKIRIM: 'Dikirim', DIKONFIRMASI: 'Dikonfirmasi',
  DITERIMA_SEBAGIAN: 'Diterima Sebagian', SELESAI: 'Selesai', DIBATALKAN: 'Dibatalkan',
}

export function POPage() {
  const { session } = useAuthPanel()
  const canApprovePO = ['MANAJER_PRODUKSI', 'KEPALA_UNIT_USAHA', 'SUPER_ADMIN'].some(r => session?.user.role?.includes(r as never))
  const [, forceUpdate] = useState(0)
  const [filterStatus, setFilterStatus] = useState<StatusPO | ''>('')
  const [filterSupplier, setFilterSupplier] = useState('')
  const [toast, setToast] = useState('')

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const list = db.purchaseOrder
    .filter(po =>
      (!filterStatus || po.status === filterStatus) &&
      (!filterSupplier || po.supplierId === filterSupplier)
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map(po => {
      const items = db.purchaseOrderItem.filter(i => i.poId === po.id)
      const total = items.reduce((s, i) => s + i.jumlah * i.hargaSatuan, 0)
      const sup = db.supplier.find(s => s.id === po.supplierId)
      return { ...po, total, supplierNama: sup?.nama ?? '—', itemCount: items.length }
    })

  function handleKirim(id: string) {
    const po = db.purchaseOrder.find(p => p.id === id)
    if (!po) return
    po.status = 'DIKIRIM'
    po.updatedAt = new Date().toISOString()
    // Update PR status to DIPROSES if referenced
    if (po.prId) {
      const pr = db.purchaseRequest.find(p => p.id === po.prId)
      if (pr && pr.status === 'DISETUJUI') {
        pr.status = 'DIPROSES'
        pr.updatedAt = new Date().toISOString()
      }
    }
    persistDb()
    showToast('PO dikirim ke supplier')
    forceUpdate(n => n + 1)
  }

  // G30 — setujui PO nilai besar → status DRAFT (siap dikirim)
  function handleSetujuiPO(id: string) {
    const po = db.purchaseOrder.find(p => p.id === id)
    if (!po) return
    po.status = 'DRAFT'
    po.updatedAt = new Date().toISOString()
    persistDb()
    showToast('PO disetujui — siap dikirim ke supplier')
    forceUpdate(n => n + 1)
  }

  function handleBatal(id: string) {
    const alasan = prompt('Alasan pembatalan:')
    if (!alasan) return
    const po = db.purchaseOrder.find(p => p.id === id)
    if (!po) return
    po.status = 'DIBATALKAN'
    po.alasanBatal = alasan
    po.updatedAt = new Date().toISOString()
    persistDb()
    showToast('PO dibatalkan')
    forceUpdate(n => n + 1)
  }

  const supplierList = db.supplier.filter(s => s.status === 'AKTIF')

  return (
    <div className="space-y-4">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm">{toast}</div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Purchase Order</h1>
          <p className="text-sm text-gray-500">Daftar order pembelian ke supplier</p>
        </div>
        <Link to="/procurement/po/baru"
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 transition-colors">
          + Buat PO Manual
        </Link>
      </div>

      <div className="flex gap-3 flex-wrap">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusPO | '')}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="">Semua Status</option>
          {Object.keys(STATUS_BADGE).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterSupplier} onChange={e => setFilterSupplier(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="">Semua Supplier</option>
          {supplierList.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
        </select>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">No PO</th>
              <th className="px-4 py-3 text-left">Supplier</th>
              <th className="px-4 py-3 text-center">Items</th>
              <th className="px-4 py-3 text-right">Total Nilai</th>
              <th className="px-4 py-3 text-center">Termin</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {list.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Tidak ada data</td></tr>
            ) : list.map(po => (
              <tr key={po.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{po.noPO}</p>
                  <p className="text-xs text-gray-400">{formatTanggal(po.tanggal)}</p>
                  {po.prId && <p className="text-xs text-blue-500">Dari: {db.purchaseRequest.find(p => p.id === po.prId)?.noPR}</p>}
                </td>
                <td className="px-4 py-3 text-gray-600 text-xs">{po.supplierNama}</td>
                <td className="px-4 py-3 text-center text-gray-700">{po.itemCount} item</td>
                <td className="px-4 py-3 text-right font-medium text-gray-900">{formatRupiah(po.total)}</td>
                <td className="px-4 py-3 text-center text-gray-600 text-xs">{po.termin} hari</td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[po.status]}`}>
                    {STATUS_LABEL[po.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {/* G30 — approval gate untuk PO nilai besar */}
                    {po.status === 'MENUNGGU_APPROVAL' && (
                      canApprovePO
                        ? <button onClick={() => handleSetujuiPO(po.id)}
                            className="text-xs text-orange-600 hover:text-orange-700 font-semibold border border-orange-300 px-2 py-0.5 rounded-lg">Setujui</button>
                        : <span className="text-[10px] text-orange-500 italic">Butuh approval manager</span>
                    )}
                    {po.status === 'DRAFT' && (
                      <>
                        <Link to={`/procurement/po/${po.id}/edit`}
                          className="text-xs text-primary-600 hover:text-primary-700 font-medium">Edit</Link>
                        <button onClick={() => handleKirim(po.id)}
                          className="text-xs text-green-600 hover:text-green-700 font-medium">Kirim</button>
                        <button onClick={() => handleBatal(po.id)}
                          className="text-xs text-red-500 hover:text-red-600 font-medium">Batal</button>
                      </>
                    )}
                    {(po.status === 'DIKIRIM' || po.status === 'DIKONFIRMASI') && (
                      <Link to={`/procurement/penerimaan/baru?poId=${po.id}`}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium">Terima</Link>
                    )}
                    {/* G29 — partial receive: bisa terima sisa */}
                    {po.status === 'DITERIMA_SEBAGIAN' && (
                      <Link to={`/procurement/penerimaan/baru?poId=${po.id}`}
                        className="text-xs text-yellow-700 hover:text-yellow-800 font-medium border border-yellow-300 px-2 py-0.5 rounded-lg">Terima Sisa</Link>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
