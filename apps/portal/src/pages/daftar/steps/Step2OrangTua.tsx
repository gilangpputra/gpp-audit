import type { DaftarFormData } from '../DaftarPage'

interface Props {
  form: DaftarFormData
  update: (field: string, val: string) => void
  inputCls: string
}

export function Step2OrangTua({ form, update, inputCls }: Props) {
  return (
    <div className="space-y-4">
      {[
        { label: 'Nama Ayah', field: 'nama_ayah', placeholder: 'Nama lengkap ayah', type: 'text' },
        { label: 'Nama Ibu', field: 'nama_ibu', placeholder: 'Nama lengkap ibu', type: 'text' },
        { label: 'No. HP / WhatsApp Orang Tua', field: 'no_hp_ortu', placeholder: '08xxxxxxxxxx', type: 'tel' },
        { label: 'Email Orang Tua', field: 'email_ortu', placeholder: 'email@contoh.com', type: 'email' },
      ].map(f => (
        <div key={f.field}>
          <label className="text-sm font-medium text-gray-700 block mb-1">{f.label}</label>
          <input type={f.type} value={(form as Record<string, string>)[f.field]}
            onChange={e => update(f.field, e.target.value)}
            placeholder={f.placeholder} className={inputCls} />
        </div>
      ))}
      <div>
        <label className="text-sm font-medium text-gray-700 block mb-1">Alamat Lengkap</label>
        <textarea value={form.alamat} onChange={e => update('alamat', e.target.value)}
          placeholder="Jl. ... No. ..., Kel., Kec., Kota/Kab." rows={3}
          className={inputCls + ' resize-none'} />
      </div>
    </div>
  )
}
