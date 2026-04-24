import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db, generateId, persistDb } from '@shared/index'
import type { Lembaga } from '@shared/types'
import { Plus, Edit2, ExternalLink } from 'lucide-react'

interface InfoPesantren { nama: string; alamat: string; telepon: string; website: string }
const DEFAULT_INFO: InfoPesantren = {
  nama: 'Pesantren Madinatunnajah',
  alamat: 'Jl. Pesantren No. 1, Bogor, Jawa Barat',
  telepon: '0251-8123456',
  website: 'www.madinatunnajah.ac.id',
}

export function PesantrenConfigTab() {
  const navigate = useNavigate()
  const [info, setInfo] = useState<InfoPesantren>(DEFAULT_INFO)
  const [editInfo, setEditInfo] = useState(false)
  const [tmpInfo, setTmpInfo] = useState<InfoPesantren>(DEFAULT_INFO)
  const [showAddLembaga, setShowAddLembaga] = useState(false)
  const [newLembaga, setNewLembaga] = useState({ nama: '', singkatan: '' })
  const [, forceUpdate] = useState(0)

  const ta = db.tahunAjaran.find(t => t.status === 'AKTIF')
  const gelombangAktif = db.gelombang.filter(g => g.status === 'BUKA').length

  function saveLembaga() {
    if (!newLembaga.nama || !newLembaga.singkatan) return alert('Isi semua field')
    const item: Lembaga = { id: newLembaga.singkatan.toUpperCase() as Lembaga['id'], nama: newLembaga.nama, singkatan: newLembaga.singkatan.toUpperCase() as Lembaga['id'], aktif: true }
    db.lembaga.push(item); persistDb()
    setNewLembaga({ nama: '', singkatan: '' }); setShowAddLembaga(false); forceUpdate(n => n + 1)
  }

  function toggleLembaga(l: Lembaga) {
    const idx = db.lembaga.findIndex(x => x.id === l.id)
    if (idx >= 0) { db.lembaga[idx].aktif = !db.lembaga[idx].aktif; persistDb(); forceUpdate(n => n + 1) }
  }

  return (
    <div className="space-y-6">
      {/* Info Pesantren */}
      <div className="bg-gray-50 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">Info Pesantren</h3>
          <button onClick={() => { setTmpInfo(info); setEditInfo(true) }} className="flex items-center gap-1.5 text-xs border px-3 py-1.5 rounded-lg hover:bg-white"><Edit2 className="w-3 h-3" />Edit</button>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[['Nama', info.nama], ['Alamat', info.alamat], ['Telepon', info.telepon], ['Website', info.website]].map(([l, v]) => (
            <div key={l}><p className="text-xs text-gray-400">{l}</p><p className="font-medium text-gray-800">{v}</p></div>
          ))}
        </div>
      </div>

      {/* Lembaga */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800">Lembaga</h3>
          <button onClick={() => setShowAddLembaga(true)} className="flex items-center gap-1.5 text-xs bg-primary-600 text-white px-3 py-1.5 rounded-lg hover:bg-primary-700"><Plus className="w-3 h-3" />Tambah</button>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-200 text-xs text-gray-500 text-left"><th className="pb-2 pr-3">Nama</th><th className="pb-2 pr-3">Kode</th><th className="pb-2 pr-3">Status</th><th className="pb-2">Aksi</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {db.lembaga.map(l => (
              <tr key={l.id} className="hover:bg-gray-50">
                <td className="py-2.5 pr-3 font-medium">{l.nama}</td>
                <td className="py-2.5 pr-3 text-gray-500">{l.singkatan}</td>
                <td className="py-2.5 pr-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${l.aktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{l.aktif ? 'Aktif' : 'Nonaktif'}</span></td>
                <td className="py-2.5"><button onClick={() => toggleLembaga(l)} className={`text-xs px-2 py-1 rounded ${l.aktif ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>{l.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tahun Ajaran & Gelombang */}
      <div className="grid grid-cols-2 gap-4">
        <div className="border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500 mb-1">Tahun Ajaran Aktif</p>
          <p className="font-bold text-gray-900">{ta?.nama ?? 'N/A'}</p>
          <button onClick={() => navigate('/akademik?section=master&sub=tahun-ajaran')} className="mt-2 flex items-center gap-1 text-xs text-primary-600 hover:underline"><ExternalLink className="w-3 h-3" />Kelola →</button>
        </div>
        <div className="border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500 mb-1">Gelombang PPSB Aktif</p>
          <p className="font-bold text-gray-900">{gelombangAktif} gelombang</p>
          <button onClick={() => navigate('/ppsb/pendaftar')} className="mt-2 flex items-center gap-1 text-xs text-primary-600 hover:underline"><ExternalLink className="w-3 h-3" />Kelola →</button>
        </div>
      </div>

      {/* Modal Edit Info */}
      {editInfo && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
            <h3 className="font-bold text-gray-900">Edit Info Pesantren</h3>
            {(['nama', 'alamat', 'telepon', 'website'] as const).map(k => (
              <div key={k}><label className="text-xs text-gray-500 capitalize">{k}</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={tmpInfo[k]} onChange={e => setTmpInfo(t => ({ ...t, [k]: e.target.value }))} /></div>
            ))}
            <div className="flex gap-2 justify-end"><button onClick={() => setEditInfo(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button><button onClick={() => { setInfo(tmpInfo); setEditInfo(false); alert('Tersimpan (Demo)') }} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg">Simpan</button></div>
          </div>
        </div>
      )}

      {/* Modal Tambah Lembaga */}
      {showAddLembaga && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
            <h3 className="font-bold text-gray-900">Tambah Lembaga</h3>
            <div><label className="text-xs text-gray-500">Nama*</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={newLembaga.nama} onChange={e => setNewLembaga(l => ({ ...l, nama: e.target.value }))} /></div>
            <div><label className="text-xs text-gray-500">Kode/Singkatan*</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={newLembaga.singkatan} onChange={e => setNewLembaga(l => ({ ...l, singkatan: e.target.value }))} /></div>
            <div className="flex gap-2 justify-end"><button onClick={() => setShowAddLembaga(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button><button onClick={saveLembaga} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg">Simpan</button></div>
          </div>
        </div>
      )}
    </div>
  )
}

// satisfy unused import
const _id = generateId
void _id
