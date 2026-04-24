import { formatRupiah } from '@shared/index'
import type { BahanBaku } from '@shared/types'

export type QCStatus = 'LULUS' | 'DITOLAK' | 'PENDING'

export interface ItemRow {
  id: string; bahanBakuId: string; jumlahPesan: number; jumlahTerima: number
  kondisi: 'BAIK' | 'RUSAK'; hargaSatuan: number; satuan: string; keterangan: string
  qcStatus: QCStatus; qtyDitolak: number; catatanQC: string
}

const QC_BADGE: Record<QCStatus, string> = {
  LULUS: 'bg-green-100 text-green-700',
  DITOLAK: 'bg-red-100 text-red-700',
  PENDING: 'bg-gray-100 text-gray-600',
}

interface Props {
  row: ItemRow
  idx: number
  canRemove: boolean
  aktiveBahanBaku: BahanBaku[]
  onUpdate: (id: string, field: keyof ItemRow, value: string | number) => void
  onRemove: (id: string) => void
}

export function PenerimaanItemRow({ row, idx, canRemove, aktiveBahanBaku, onUpdate, onRemove }: Props) {
  const qtyLulus = row.qcStatus === 'DITOLAK' ? Math.max(0, row.jumlahTerima - row.qtyDitolak) : row.jumlahTerima
  return (
    <div className="border border-gray-100 rounded-xl p-3 space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 w-4 shrink-0">{idx + 1}.</span>
        <select value={row.bahanBakuId}
          onChange={e => onUpdate(row.id, 'bahanBakuId', e.target.value)}
          className="flex-1 min-w-40 border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="">— Pilih Bahan Baku —</option>
          {aktiveBahanBaku.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}
        </select>
        <input type="number" min={0} value={row.jumlahPesan}
          onChange={e => onUpdate(row.id, 'jumlahPesan', Number(e.target.value))}
          className="w-20 border border-gray-200 rounded-lg px-2 py-1.5 text-sm text-right" placeholder="Pesan" />
        <span className="text-xs text-gray-400">/</span>
        <input type="number" min={0} value={row.jumlahTerima}
          onChange={e => onUpdate(row.id, 'jumlahTerima', Number(e.target.value))}
          className={`w-20 border rounded-lg px-2 py-1.5 text-sm text-right ${
            row.jumlahTerima < row.jumlahPesan ? 'border-yellow-300' : 'border-gray-200'
          }`} placeholder="Terima" />
        <select value={row.kondisi}
          onChange={e => onUpdate(row.id, 'kondisi', e.target.value)}
          className={`w-24 border rounded-lg px-2 py-1.5 text-sm ${
            row.kondisi === 'RUSAK' ? 'border-red-300 text-red-600' : 'border-gray-200'
          }`}>
          <option value="BAIK">BAIK</option>
          <option value="RUSAK">RUSAK</option>
        </select>
        <input type="number" min={0} value={row.hargaSatuan}
          onChange={e => onUpdate(row.id, 'hargaSatuan', Number(e.target.value))}
          className="w-28 border border-gray-200 rounded-lg px-2 py-1.5 text-sm text-right" placeholder="Harga/sat" />
        <span className="text-xs text-gray-600 w-28 text-right shrink-0">
          {formatRupiah(qtyLulus * row.hargaSatuan)}
        </span>
        {canRemove && (
          <button onClick={() => onRemove(row.id)}
            className="text-red-400 hover:text-red-500 text-lg leading-none shrink-0">×</button>
        )}
      </div>
      {/* QC row */}
      <div className="flex items-center gap-2 pl-6">
        <span className="text-xs text-gray-500 w-12 shrink-0">QC:</span>
        <select value={row.qcStatus}
          onChange={e => onUpdate(row.id, 'qcStatus', e.target.value)}
          className={`w-28 border rounded-lg px-2 py-1 text-xs ${QC_BADGE[row.qcStatus]}`}>
          <option value="PENDING">Pending</option>
          <option value="LULUS">Lulus</option>
          <option value="DITOLAK">Ditolak</option>
        </select>
        {row.qcStatus === 'DITOLAK' && (
          <>
            <input type="number" min={0} max={row.jumlahTerima} value={row.qtyDitolak}
              onChange={e => onUpdate(row.id, 'qtyDitolak', Number(e.target.value))}
              className="w-20 border border-red-200 rounded-lg px-2 py-1 text-xs text-right" placeholder="Qty ditolak" />
            <span className="text-xs text-gray-400">lulus: {qtyLulus} {row.satuan}</span>
          </>
        )}
        <input value={row.catatanQC}
          onChange={e => onUpdate(row.id, 'catatanQC', e.target.value)}
          className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs" placeholder="Catatan QC..." />
      </div>
    </div>
  )
}
