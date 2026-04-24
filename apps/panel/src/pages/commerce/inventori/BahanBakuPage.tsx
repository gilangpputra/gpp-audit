import { useState, useMemo } from 'react'
import { db, formatRupiah, formatTanggal } from '@shared/index'
import type { BahanBaku } from '@shared/types'
import { useCommerceStore } from '../../../store/commerceStore'
import { Plus, AlertTriangle, ChevronRight, X, Edit2, Sliders, ShoppingCart } from 'lucide-react'
import { AdjustStokModal } from './AdjustStokModal'
import { BahanBakuFormModal } from './BahanBakuFormModal'

type FilterStatus = 'SEMUA' | 'AKTIF' | 'NONAKTIF'
type TabDetail = 'info' | 'mutasi'

export function BahanBakuPage() {
  const { addBahanBaku, updateBahanBaku, adjustStokBahanBaku } = useCommerceStore()
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('SEMUA')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabDetail>('info')
  const [showFormModal, setShowFormModal] = useState(false)
  const [editTarget, setEditTarget] = useState<BahanBaku | null>(null)
  const [showAdjustModal, setShowAdjustModal] = useState(false)
  const [adjustTarget, setAdjustTarget] = useState<BahanBaku | null>(null)
  const [, forceUpdate] = useState(0)
  const rerender = () => forceUpdate(n => n + 1)

  const filteredBahan = useMemo(() => {
    return db.bahanBaku.filter(b =>
      filterStatus === 'SEMUA' ? true : b.status === filterStatus
    )
  }, [filterStatus, db.bahanBaku.length])

  const selected = selectedId ? db.bahanBaku.find(b => b.id === selectedId) : null
  const selectedMutasi = selectedId
    ? db.mutasiBahanBaku.filter(m => m.bahanBakuId === selectedId).slice().reverse()
    : []

  function handleAdd() { setEditTarget(null); setShowFormModal(true) }
  function handleEdit(bahan: BahanBaku) { setEditTarget(bahan); setShowFormModal(true) }
  function handleAdjust(bahan: BahanBaku) { setAdjustTarget(bahan); setShowAdjustModal(true) }
  function handleDeactivate(bahan: BahanBaku) {
    updateBahanBaku(bahan.id, { status: bahan.status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF' })
    rerender()
  }

  const reorderList = db.bahanBaku.filter(b =>
    b.status === 'AKTIF' && b.reorderPoint != null && b.stok <= b.reorderPoint! && b.stok > b.stokMinimum
  )

  return (
    <div className="flex gap-4 h-full">
      {/* Panel Kiri */}
      <div className="w-[60%] flex flex-col gap-3">
        {/* G06 — Reorder alert banner */}
        {reorderList.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 flex items-start gap-2">
            <ShoppingCart className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-amber-800">
                {reorderList.length} bahan mencapai titik reorder — segera buat Purchase Request
              </p>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {reorderList.map(b => (
                  <span key={b.id} className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-medium">
                    {b.nama} ({b.stok}/{b.reorderPoint} {b.satuan})
                    {b.leadTimeDays ? ` · LT ${b.leadTimeDays}hr` : ''}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Bahan Baku</h2>
            <p className="text-xs text-gray-500 mt-0.5">Manajemen stok bahan baku produksi</p>
          </div>
          <button onClick={handleAdd}
            className="flex items-center gap-1.5 bg-primary text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-primary/90">
            <Plus className="w-4 h-4" /> Tambah
          </button>
        </div>

        <div className="flex gap-2">
          {(['SEMUA', 'AKTIF', 'NONAKTIF'] as FilterStatus[]).map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                filterStatus === s ? 'bg-primary text-white border-primary' : 'text-gray-600 border-gray-200 hover:border-gray-400'
              }`}>{s}</button>
          ))}
        </div>

        <div className="overflow-auto rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Nama</th>
                <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Stok</th>
                <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Min</th>
                <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Harga/Satuan</th>
                <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Supplier</th>
                <th className="text-center px-3 py-2 text-xs font-semibold text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredBahan.map(bahan => {
                const isLow = bahan.stok <= bahan.stokMinimum
                const isReorder = !isLow && bahan.reorderPoint != null && bahan.stok <= bahan.reorderPoint!
                const isSelected = bahan.id === selectedId
                return (
                  <tr key={bahan.id} onClick={() => { setSelectedId(bahan.id); setActiveTab('info') }}
                    className={`border-b border-gray-100 cursor-pointer transition-colors ${
                      isSelected ? 'bg-primary-50' : isReorder ? 'bg-amber-50/40 hover:bg-amber-50' : 'hover:bg-gray-50'
                    }`}>
                    <td className="px-3 py-2 font-medium text-gray-900">
                      <div className="flex items-center gap-1.5">
                        {isLow && <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />}
                        {isReorder && <ShoppingCart className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                        {bahan.nama}
                      </div>
                    </td>
                    <td className={`px-3 py-2 text-right font-semibold ${isLow ? 'text-red-600' : isReorder ? 'text-amber-600' : 'text-gray-800'}`}>
                      {bahan.stok} {bahan.satuan}
                    </td>
                    <td className="px-3 py-2 text-right text-gray-500 text-xs">{bahan.stokMinimum} {bahan.satuan}</td>
                    <td className="px-3 py-2 text-right text-gray-700">{formatRupiah(bahan.hargaBeli)}</td>
                    <td className="px-3 py-2 text-gray-500 text-xs truncate max-w-[120px]">{bahan.supplier ?? '-'}</td>
                    <td className="px-3 py-2 text-center">
                      {isReorder ? (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">Reorder</span>
                      ) : (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          bahan.status === 'AKTIF' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>{bahan.status}</span>
                      )}
                    </td>
                  </tr>
                )
              })}
              {filteredBahan.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-8 text-center text-sm text-gray-400">Belum ada bahan baku</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Panel Kanan */}
      <div className="flex-1 border border-gray-200 rounded-xl overflow-hidden flex flex-col">
        {!selected ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-2">
            <ChevronRight className="w-8 h-8" />
            <p className="text-sm">Pilih bahan baku untuk lihat detail</p>
          </div>
        ) : (
          <>
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{selected.nama}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {selected.satuan} · Supplier: {selected.supplier ?? '-'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(selected)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1 border border-gray-300 rounded-lg hover:bg-white">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                  <button onClick={() => handleAdjust(selected)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1 bg-primary text-white rounded-lg hover:bg-primary/90">
                    <Sliders className="w-3 h-3" /> Sesuaikan
                  </button>
                  <button onClick={() => handleDeactivate(selected)}
                    className="text-xs px-2.5 py-1 border border-gray-300 rounded-lg hover:bg-white text-gray-600">
                    {selected.status === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex border-b border-gray-100">
              {(['info', 'mutasi'] as TabDetail[]).map(t => (
                <button key={t} onClick={() => setActiveTab(t)}
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
                    activeTab === t ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}>{t === 'info' ? 'Info' : 'Riwayat Mutasi'}</button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === 'info' && (
                <div className="space-y-3">
                  <InfoRow label="Nama" value={selected.nama} />
                  <InfoRow label="Satuan" value={selected.satuan} />
                  <InfoRow label="Stok Saat Ini" value={`${selected.stok} ${selected.satuan}`}
                    highlight={selected.stok <= selected.stokMinimum} />
                  <InfoRow label="Stok Minimum" value={`${selected.stokMinimum} ${selected.satuan}`} />
                  {selected.reorderPoint != null && (
                    <InfoRow label="Titik Reorder" value={`${selected.reorderPoint} ${selected.satuan}`}
                      highlight={selected.stok <= selected.reorderPoint! && selected.stok > selected.stokMinimum} />
                  )}
                  {selected.leadTimeDays != null && (
                    <InfoRow label="Lead Time" value={`${selected.leadTimeDays} hari`} />
                  )}
                  <InfoRow label="Harga Beli/Satuan" value={formatRupiah(selected.hargaBeli)} />
                  {/* G43 — Histori harga sparkline */}
                  {(selected.riwayatHarga?.length ?? 0) > 0 && (
                    <div className="py-1">
                      <p className="text-xs text-gray-500 mb-1.5">Tren Harga Beli ({selected.riwayatHarga!.length} data)</p>
                      <div className="flex items-end gap-1 h-10">
                        {(() => {
                          const harga = selected.riwayatHarga!.slice(-10)
                          const max = Math.max(...harga.map(h => h.hargaBeli))
                          const min = Math.min(...harga.map(h => h.hargaBeli))
                          return harga.map((h, i) => {
                            const pct = max === min ? 100 : Math.round(((h.hargaBeli - min) / (max - min)) * 80 + 20)
                            return (
                              <div key={i} className="group relative flex-1">
                                <div title={`${h.tanggal}: ${formatRupiah(h.hargaBeli)}`}
                                  style={{ height: `${pct}%` }}
                                  className="bg-primary-400 rounded-sm hover:bg-primary-600 cursor-default transition-colors" />
                              </div>
                            )
                          })
                        })()}
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-[10px] text-gray-400">{selected.riwayatHarga![0].tanggal}</span>
                        <span className="text-[10px] text-gray-400">{selected.riwayatHarga![selected.riwayatHarga!.length - 1].tanggal}</span>
                      </div>
                    </div>
                  )}
                  <InfoRow label="Supplier" value={selected.supplier ?? '-'} />
                  {selected.keterangan && <InfoRow label="Keterangan" value={selected.keterangan} />}
                  <InfoRow label="Dibuat" value={formatTanggal(selected.createdAt)} />
                </div>
              )}
              {activeTab === 'mutasi' && (
                <div className="overflow-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="text-left px-3 py-2 text-gray-500">Tipe</th>
                        <th className="text-right px-3 py-2 text-gray-500">Jumlah</th>
                        <th className="text-right px-3 py-2 text-gray-500">Sebelum</th>
                        <th className="text-right px-3 py-2 text-gray-500">Sesudah</th>
                        <th className="text-left px-3 py-2 text-gray-500">Keterangan</th>
                        <th className="text-left px-3 py-2 text-gray-500">Tanggal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedMutasi.map(m => (
                        <tr key={m.id} className="border-b border-gray-100">
                          <td className="px-3 py-2">
                            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                              m.tipe === 'MASUK' ? 'bg-green-100 text-green-700' :
                              m.tipe === 'KELUAR' ? 'bg-red-100 text-red-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>{m.tipe}</span>
                          </td>
                          <td className="px-3 py-2 text-right font-medium">{m.jumlah}</td>
                          <td className="px-3 py-2 text-right text-gray-500">{m.stokSebelum}</td>
                          <td className="px-3 py-2 text-right font-semibold">{m.stokSesudah}</td>
                          <td className="px-3 py-2 text-gray-600 max-w-[120px] truncate">{m.keterangan ?? '-'}</td>
                          <td className="px-3 py-2 text-gray-500">{m.createdAt.slice(0, 10)}</td>
                        </tr>
                      ))}
                      {selectedMutasi.length === 0 && (
                        <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-400">Belum ada riwayat mutasi</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {showFormModal && (
        <BahanBakuFormModal
          editTarget={editTarget}
          onClose={() => setShowFormModal(false)}
          onSaved={() => { setShowFormModal(false); rerender() }}
          onAdd={addBahanBaku}
          onUpdate={updateBahanBaku}
        />
      )}
      {showAdjustModal && adjustTarget && (
        <AdjustStokModal
          bahan={adjustTarget}
          onClose={() => setShowAdjustModal(false)}
          onSaved={() => { setShowAdjustModal(false); rerender() }}
          onAdjust={adjustStokBahanBaku}
        />
      )}
    </div>
  )
}

function InfoRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between text-sm border-b border-gray-100 pb-2">
      <span className="text-gray-500">{label}</span>
      <span className={`font-medium ${highlight ? 'text-red-600' : 'text-gray-900'}`}>{value}</span>
    </div>
  )
}

