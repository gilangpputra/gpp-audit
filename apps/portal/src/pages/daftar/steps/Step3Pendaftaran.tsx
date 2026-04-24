import { db, formatRupiah } from '@shared/index'
import type { DaftarFormData } from '../DaftarPage'

interface Props {
  form: DaftarFormData
  update: (field: string, val: string) => void
  inputCls: string
}

export function Step3Pendaftaran({ form, update, inputCls }: Props) {
  const gelombangAktif = db.gelombang.filter(g => g.status === 'BUKA')
  const jalurTersedia = db.jalur.filter(j => j.lembaga_id === form.lembaga_id && j.aktif)

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium text-gray-700 block mb-2">Lembaga yang Dituju</label>
        <div className="grid grid-cols-2 gap-2">
          {db.lembaga.filter(l => l.aktif).map(l => (
            <button key={l.id} type="button"
              onClick={() => { update('lembaga_id', l.id); update('jalur_id', '') }}
              className={`border rounded-xl p-3 text-left transition-all ${form.lembaga_id === l.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
              <p className="font-bold text-sm">{l.singkatan}</p>
              <p className="text-xs text-gray-500 leading-tight">{l.nama}</p>
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700 block mb-2">Jalur Pendaftaran</label>
        <div className="space-y-2">
          {jalurTersedia.map(j => (
            <button key={j.id} type="button" onClick={() => update('jalur_id', j.id)}
              className={`w-full border rounded-xl p-3 text-left flex justify-between items-center transition-all ${form.jalur_id === j.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
              <div>
                <p className="font-semibold text-sm">{j.nama}</p>
                <p className="text-xs text-gray-500">Biaya formulir: {j.biaya_formulir === 0 ? 'Gratis' : formatRupiah(j.biaya_formulir)}</p>
              </div>
              <p className="text-xs text-gray-400">Kuota: {j.kuota}</p>
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700 block mb-1">Gelombang</label>
        <select value={form.gelombang_id} onChange={e => update('gelombang_id', e.target.value)} className={inputCls + ' bg-white'}>
          {gelombangAktif.map(g => <option key={g.id} value={g.id}>{g.nama} — s/d {g.tanggal_tutup}</option>)}
        </select>
      </div>
    </div>
  )
}
