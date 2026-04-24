import { useState, useMemo } from 'react'
import { useAuthKaryawan } from '../../store/authKaryawanStore'
import { db } from '@shared/index'
import { generateId, persistDb } from '@shared/index'
import type { PengajuanCuti, PengajuanIzinKaryawan } from '@shared/types'
import { PlusCircle } from 'lucide-react'

export function CutiPortalPage() {
  const { session } = useAuthKaryawan()
  const kar = session?.karyawan
  const [tab, setTab] = useState<'cuti' | 'izin' | 'saldo'>('cuti')
  const [showFormCuti, setShowFormCuti] = useState(false)
  const [showFormIzin, setShowFormIzin] = useState(false)
  const [cutiList, setCutiList] = useState(db.pengajuanCuti)
  const [izinList, setIzinList] = useState(db.pengajuanIzinKaryawan)
  const [formCuti, setFormCuti] = useState({
    jenisCutiId: db.jenisCuti[0]?.id ?? '',
    tanggalMulai: '',
    tanggalSelesai: '',
    alasan: '',
  })
  const [formIzin, setFormIzin] = useState({ tanggal: '', alasan: '' })

  if (!kar) return null

  const myCuti = cutiList.filter(c => c.karyawanId === kar.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const myIzin = izinList.filter(i => i.karyawanId === kar.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const mySaldo = db.saldoCuti.filter(s => s.karyawanId === kar.id)

  const jumlahHari = useMemo(() => {
    if (!formCuti.tanggalMulai || !formCuti.tanggalSelesai) return 0
    const d1 = new Date(formCuti.tanggalMulai)
    const d2 = new Date(formCuti.tanggalSelesai)
    return Math.max(0, Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1)
  }, [formCuti.tanggalMulai, formCuti.tanggalSelesai])

  function handleAjukanCuti(e: React.FormEvent) {
    e.preventDefault()
    if (!kar) return
    const now = new Date().toISOString()
    const baru: PengajuanCuti = {
      id: generateId('cuti'),
      karyawanId: kar.id,
      ...formCuti,
      jumlahHari,
      status: 'MENUNGGU',
      createdAt: now, updatedAt: now,
    }
    db.pengajuanCuti.push(baru)
    persistDb()
    setCutiList([...db.pengajuanCuti])
    setShowFormCuti(false)
    setFormCuti(f => ({ ...f, tanggalMulai: '', tanggalSelesai: '', alasan: '' }))
  }

  function handleAjukanIzin(e: React.FormEvent) {
    e.preventDefault()
    if (!kar) return
    const now = new Date().toISOString()
    const baru: PengajuanIzinKaryawan = {
      id: generateId('izin-kar'),
      karyawanId: kar.id,
      ...formIzin,
      status: 'MENUNGGU',
      createdAt: now, updatedAt: now,
    }
    db.pengajuanIzinKaryawan.push(baru)
    persistDb()
    setIzinList([...db.pengajuanIzinKaryawan])
    setShowFormIzin(false)
    setFormIzin({ tanggal: '', alasan: '' })
  }

  const statusColor: Record<string, string> = {
    MENUNGGU: 'bg-amber-100 text-amber-700',
    DISETUJUI: 'bg-green-100 text-green-700',
    DITOLAK: 'bg-red-100 text-red-600',
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Cuti & Izin</h1>
          <p className="text-sm text-gray-500 mt-0.5">Ajukan dan pantau status cuti atau izin kamu</p>
        </div>
        <div className="flex gap-2">
          {tab === 'cuti' && (
            <button onClick={() => setShowFormCuti(true)}
              className="flex items-center gap-2 bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-800">
              <PlusCircle className="w-4 h-4" /> Ajukan Cuti
            </button>
          )}
          {tab === 'izin' && (
            <button onClick={() => setShowFormIzin(true)}
              className="flex items-center gap-2 bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-800">
              <PlusCircle className="w-4 h-4" /> Ajukan Izin
            </button>
          )}
        </div>
      </div>

      {/* Saldo cuti */}
      {mySaldo.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {mySaldo.map(s => {
            const jenis = db.jenisCuti.find(j => j.id === s.jenisCutiId)
            return (
              <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-3">
                <p className="text-xs text-gray-400">{jenis?.nama ?? s.jenisCutiId}</p>
                <p className="text-xl font-bold text-blue-700 mt-0.5">{s.sisaSaldo}</p>
                <p className="text-xs text-gray-400">dari {s.total} hari tersisa</p>
              </div>
            )
          })}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {[
          { id: 'cuti', label: `Cuti (${myCuti.length})` },
          { id: 'izin', label: `Izin Harian (${myIzin.length})` },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as typeof tab)}
            className={`py-1.5 px-4 rounded text-sm font-medium transition-colors ${
              tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>{t.label}</button>
        ))}
      </div>

      {tab === 'cuti' && (
        <div className="space-y-3">
          {myCuti.map(c => {
            const jenis = db.jenisCuti.find(j => j.id === c.jenisCutiId)
            return (
              <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{jenis?.nama ?? c.jenisCutiId}</p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {c.tanggalMulai}{c.tanggalMulai !== c.tanggalSelesai ? ` — ${c.tanggalSelesai}` : ''} ({c.jumlahHari} hari)
                    </p>
                    <p className="text-xs text-gray-400 mt-1 italic">{c.alasan}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[c.status]}`}>
                    {c.status}
                  </span>
                </div>
              </div>
            )
          })}
          {myCuti.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-sm">
              Belum ada pengajuan cuti
            </div>
          )}
        </div>
      )}

      {tab === 'izin' && (
        <div className="space-y-3">
          {myIzin.map(i => (
            <div key={i.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900">Izin Tanggal {i.tanggal}</p>
                  <p className="text-xs text-gray-400 mt-1 italic">{i.alasan}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[i.status]}`}>
                  {i.status}
                </span>
              </div>
            </div>
          ))}
          {myIzin.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-sm">
              Belum ada pengajuan izin
            </div>
          )}
        </div>
      )}

      {/* Modal Cuti */}
      {showFormCuti && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Ajukan Cuti</h2>
            <form onSubmit={handleAjukanCuti} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Jenis Cuti</label>
                <select value={formCuti.jenisCutiId} onChange={e => setFormCuti(f => ({ ...f, jenisCutiId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {db.jenisCuti.filter(j => j.isAktif).map(j => <option key={j.id} value={j.id}>{j.nama}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Mulai</label>
                  <input type="date" value={formCuti.tanggalMulai} onChange={e => setFormCuti(f => ({ ...f, tanggalMulai: e.target.value }))} required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Selesai</label>
                  <input type="date" value={formCuti.tanggalSelesai} onChange={e => setFormCuti(f => ({ ...f, tanggalSelesai: e.target.value }))} required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              {jumlahHari > 0 && <p className="text-sm text-blue-700 font-medium">{jumlahHari} hari</p>}
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Alasan</label>
                <textarea value={formCuti.alasan} onChange={e => setFormCuti(f => ({ ...f, alasan: e.target.value }))} required rows={2}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowFormCuti(false)}
                  className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">Batal</button>
                <button type="submit"
                  className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800">Ajukan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Izin */}
      {showFormIzin && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Ajukan Izin Harian</h2>
            <form onSubmit={handleAjukanIzin} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal</label>
                <input type="date" value={formIzin.tanggal} onChange={e => setFormIzin(f => ({ ...f, tanggal: e.target.value }))} required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Alasan</label>
                <textarea value={formIzin.alasan} onChange={e => setFormIzin(f => ({ ...f, alasan: e.target.value }))} required rows={2}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowFormIzin(false)}
                  className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">Batal</button>
                <button type="submit"
                  className="flex-1 bg-blue-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800">Ajukan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
