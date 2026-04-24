import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { JenisTagihan } from '@shared/types'
import { ExternalLink, Plus, Clock } from 'lucide-react'

export function KeuanganConfigTab() {
  const navigate = useNavigate()
  const [showAddJenis, setShowAddJenis] = useState(false)
  const [form, setForm] = useState({ nama: '', frekuensi: 'Bulanan' as JenisTagihan['frekuensi'], nominalDefault: '', keterangan: '' })
  const [, forceUpdate] = useState(0)

  const periodeAktif = db.periodeAkuntansi.find(p => p.status === 'Buka')
  const coaByTipe: Record<string, number> = {}
  db.chartOfAccounts.forEach(a => { coaByTipe[a.tipe] = (coaByTipe[a.tipe] ?? 0) + 1 })

  function saveJenis() {
    if (!form.nama || !form.nominalDefault) return alert('Isi field wajib')
    const item: JenisTagihan = { id: generateId('jt'), nama: form.nama, frekuensi: form.frekuensi, nominalDefault: Number(form.nominalDefault), wajibSemua: false, keterangan: form.keterangan || undefined, status: 'Aktif', createdAt: new Date().toISOString() }
    db.jenisTagihan.push(item); persistDb()
    setForm({ nama: '', frekuensi: 'Bulanan', nominalDefault: '', keterangan: '' }); setShowAddJenis(false); forceUpdate(n => n + 1)
  }

  function editNominal(j: JenisTagihan) {
    const val = prompt(`Nominal baru untuk "${j.nama}" (sekarang: ${formatRupiah(j.nominalDefault)}):`)
    if (!val) return
    const num = Number(val.replace(/[^0-9]/g, ''))
    if (!num) return alert('Nominal tidak valid')
    const idx = db.jenisTagihan.findIndex(x => x.id === j.id)
    if (idx >= 0) { db.jenisTagihan[idx].nominalDefault = num; persistDb(); forceUpdate(n => n + 1) }
  }

  return (
    <div className="space-y-6">
      {/* Jenis Tagihan */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800">Jenis Tagihan</h3>
          <button onClick={() => setShowAddJenis(true)} className="flex items-center gap-1.5 text-xs bg-primary-600 text-white px-3 py-1.5 rounded-lg hover:bg-primary-700"><Plus className="w-3 h-3" />Tambah</button>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-200 text-xs text-gray-500 text-left">
            <th className="pb-2 pr-3">Nama</th><th className="pb-2 pr-3">Frekuensi</th><th className="pb-2 pr-3 text-right">Nominal Default</th><th className="pb-2 pr-3">Status</th><th className="pb-2">Aksi</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-100">
            {db.jenisTagihan.map(j => (
              <tr key={j.id} className="hover:bg-gray-50">
                <td className="py-2.5 pr-3 font-medium">{j.nama}</td>
                <td className="py-2.5 pr-3 text-gray-500">{j.frekuensi}</td>
                <td className="py-2.5 pr-3 text-right font-mono">{formatRupiah(j.nominalDefault)}</td>
                <td className="py-2.5 pr-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${j.status === 'Aktif' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{j.status}</span></td>
                <td className="py-2.5"><button onClick={() => editNominal(j)} className="text-xs border px-2 py-1 rounded hover:bg-gray-50">Edit Nominal</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Periode Akuntansi Aktif */}
      <div className="border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Periode Akuntansi Aktif</p>
            <p className="font-bold text-gray-900 mt-0.5">{periodeAktif?.nama ?? 'Tidak ada periode aktif'}</p>
            {periodeAktif && <p className="text-xs text-gray-400">{periodeAktif.tanggalMulai} s/d {periodeAktif.tanggalSelesai}</p>}
          </div>
          <button onClick={() => navigate('/finance?section=akuntansi&sub=periode')} className="flex items-center gap-1 text-xs text-primary-600 hover:underline"><ExternalLink className="w-3 h-3" />Kelola</button>
        </div>
      </div>

      {/* COA Ringkasan */}
      <div className="border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800">Chart of Accounts ({db.chartOfAccounts.length} akun)</h3>
          <button onClick={() => navigate('/finance?section=akuntansi&sub=coa')} className="flex items-center gap-1 text-xs text-primary-600 hover:underline"><ExternalLink className="w-3 h-3" />Lihat COA</button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(coaByTipe).map(([tipe, count]) => (
            <div key={tipe} className="bg-gray-50 rounded-lg p-2 text-center">
              <p className="text-xs text-gray-500">{tipe}</p>
              <p className="font-bold text-gray-800">{count}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Placeholder Finance Lanjutan */}
      <div className="border-2 border-dashed border-amber-200 rounded-xl p-5 text-center bg-amber-50">
        <Clock className="w-6 h-6 text-amber-400 mx-auto mb-2" />
        <p className="text-sm font-medium text-amber-700">Konfigurasi Finance Lanjutan</p>
        <p className="text-xs text-amber-600 mt-1">Kas Kecil, Pro-rata SPP, Cicilan UP</p>
        <span className="mt-2 inline-block text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full">[D3 Finance Lanjutan — Segera]</span>
      </div>

      {/* Modal Tambah Jenis */}
      {showAddJenis && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
            <h3 className="font-bold text-gray-900">Tambah Jenis Tagihan</h3>
            <div><label className="text-xs text-gray-500">Nama*</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))} /></div>
            <div><label className="text-xs text-gray-500">Frekuensi</label>
              <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.frekuensi} onChange={e => setForm(f => ({ ...f, frekuensi: e.target.value as JenisTagihan['frekuensi'] }))}>
                <option>Bulanan</option><option>Tahunan</option><option>Insidental</option>
              </select>
            </div>
            <div><label className="text-xs text-gray-500">Nominal Default (Rp)*</label><input type="number" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.nominalDefault} onChange={e => setForm(f => ({ ...f, nominalDefault: e.target.value }))} /></div>
            <div><label className="text-xs text-gray-500">Keterangan</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.keterangan} onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))} /></div>
            <div className="flex gap-2 justify-end"><button onClick={() => setShowAddJenis(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button><button onClick={saveJenis} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg">Simpan</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
