import { Store } from 'lucide-react'
import { db } from '@shared/index'

interface Props {
  onSelect: (id: string) => void
}

export function PosOutletSelector({ onSelect }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center">
        <Store className="w-7 h-7 text-blue-600" />
      </div>
      <div className="text-center">
        <p className="font-bold text-gray-900 text-base">Pilih Outlet</p>
        <p className="text-sm text-gray-500 mt-1">Pilih outlet tempat Anda bertugas sebagai kasir</p>
      </div>
      <div className="flex flex-col gap-2 w-full max-w-xs">
        {db.outlet.filter(o => o.aktif).map(o => (
          <button key={o.id} onClick={() => onSelect(o.id)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-left hover:border-primary-400 hover:bg-primary-50 transition-all">
            <p className="font-semibold text-sm text-gray-900">{o.nama}</p>
            <p className="text-xs text-gray-500 mt-0.5">{o.lokasi}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
