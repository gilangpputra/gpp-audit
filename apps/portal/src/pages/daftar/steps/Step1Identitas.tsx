import type { DaftarFormData } from '../DaftarPage'

interface Props {
  form: DaftarFormData
  update: (field: string, val: string) => void
  inputCls: string
}

export function Step1Identitas({ form, update, inputCls }: Props) {
  return (
    <div className="space-y-4">
      {[
        { label: 'Nama Lengkap Calon Santri', field: 'nama_lengkap', placeholder: 'Sesuai akta kelahiran', type: 'text' },
        { label: 'NIK (Nomor Induk Kependudukan)', field: 'nik', placeholder: '16 digit', type: 'text', maxLength: 16 },
      ].map(f => (
        <div key={f.field}>
          <label className="text-sm font-medium text-gray-700 block mb-1">{f.label}</label>
          <input type={f.type} value={(form as Record<string, string>)[f.field]}
            onChange={e => update(f.field, e.target.value)}
            placeholder={f.placeholder} maxLength={f.maxLength}
            className={inputCls} />
        </div>
      ))}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Tempat Lahir</label>
          <input type="text" value={form.tempat_lahir} onChange={e => update('tempat_lahir', e.target.value)} placeholder="Kota" className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Tanggal Lahir</label>
          <input type="date" value={form.tanggal_lahir} onChange={e => update('tanggal_lahir', e.target.value)} className={inputCls} />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700 block mb-1">Jenis Kelamin</label>
        <select value={form.jenis_kelamin} onChange={e => update('jenis_kelamin', e.target.value)} className={inputCls + ' bg-white'}>
          <option value="L">Laki-laki</option>
          <option value="P">Perempuan</option>
        </select>
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700 block mb-1">Asal Sekolah</label>
        <input type="text" value={form.asal_sekolah} onChange={e => update('asal_sekolah', e.target.value)} placeholder="SDN / MI / dll" className={inputCls} />
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700 block mb-1">Kelas Saat Ini</label>
        <select value={form.kelas_asal} onChange={e => update('kelas_asal', e.target.value)} className={inputCls + ' bg-white'}>
          <option value="">-- Pilih --</option>
          {['Kelas 6 SD','Kelas 6 MI','Kelas 9 SMP','Kelas 9 MTs','Kelas 12 SMA','Kelas 12 MA'].map(k => <option key={k}>{k}</option>)}
        </select>
      </div>
    </div>
  )
}
