import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { generateId, persistDb } from '@shared/index'
import type { PengajuanCuti } from '@shared/types'
import { PlusCircle, Check, X } from 'lucide-react'

export function CutiKaryawanPage() {
  const [tab, setTab] = useState<'pengajuan' | 'saldo' | 'izin'>('pengajuan')
  const [showForm, setShowForm] = useState(false)
  const [pengajuanCuti, setPengajuanCuti] = useState(db.pengajuanCuti)
  const [izinList, setIzinList] = useState(db.pengajuanIzinKaryawan)
  const [form, setForm] = useState({
    karyawanId: db.karyawan[0]?.id ?? '',
    jenisCutiId: db.jenisCuti[0]?.id ?? '',
    tanggalMulai: '',
    tanggalSelesai: '',
    alasan: '',
  })

  const jumlahHari = useMemo(() => {
    if (!form.tanggalMulai || !form.tanggalSelesai) return 0
    const d1 = new Date(form.tanggalMulai)
    const d2 = new Date(form.tanggalSelesai)
    return Math.max(0, Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1)
  }, [form.tanggalMulai, form.tanggalSelesai])

  function handleAjukan(e: React.FormEvent) {
    e.preventDefault()
    const now = new Date().toISOString()
    const baru: PengajuanCuti = {
      id: generateId('cuti'),
      ...form,
      jumlahHari,
      status: 'MENUNGGU',
      createdAt: now, updatedAt: now,
    }
    db.pengajuanCuti.push(baru)
    persistDb()
    setPengajuanCuti([...db.pengajuanCuti])
    setShowForm(false)
    setForm(f => ({ ...f, tanggalMulai: '', tanggalSelesai: '', alasan: '' }))
  }

  function handleApprove(id: string, approve: boolean) {
    const idx = db.pengajuanCuti.findIndex(c => c.id === id)
    if (idx === -1) return
    db.pengajuanCuti[idx] = {
      ...db.pengajuanCuti[idx],
      status: approve ? 'DISETUJUI' : 'DITOLAK',
      disetujuiOleh: 'staf-020',
      updatedAt: new Date().toISOString(),
    }
    persistDb()
    setPengajuanCuti([...db.pengajuanCuti])
  }

  function handleApproveIzin(id: string, approve: boolean) {
    const idx = db.pengajuanIzinKaryawan.findIndex(i => i.id === id)
    if (idx === -1) return
    db.pengajuanIzinKaryawan[idx] = {
      ...db.pengajuanIzinKaryawan[idx],
      status: approve ? 'DISETUJUI' : 'DITOLAK',
      disetujuiOleh: 'staf-020',
      updatedAt: new Date().toISOString(),
    }
    persistDb()
    setIzinList([...db.pengajuanIzinKaryawan])
  }

  const statusColor: Record<string, string> = {
    MENUNGGU: 'bg-amber-100 text-amber-700',
    DISETUJUI: 'bg-green-100 text-green-700',
    DITOLAK: 'bg-red-100 text-red-600',
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Cuti & Izin Karyawan</h1>
          <p className="text-sm text-gray-500 mt-0.5">Kelola pengajuan cuti dan izin karyawan</p>
        </div>
        {tab === 'pengajuan' && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
            <PlusCircle className="w-4 h-4" /> Ajukan Cuti
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {[
          { id: 'pengajuan', label: `Cuti (${pengajuanCuti.length})` },
          { id: 'izin',      label: `Izin Harian (${izinList.length})` },
          { id: 'saldo',     label: 'Saldo Cuti' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as typeof tab)}
            className={`py-1.5 px-4 rounded text-sm font-medium transition-colors ${
              tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>{t.label}</button>
        ))}
      </div>

      {/* Tab Pengajuan Cuti */}
      {tab === 'pengajuan' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Karyawan</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Jenis Cuti</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Tanggal</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Hari</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pengajuanCuti.map(c => {
                const kar = db.karyawan.find(k => k.id === c.karyawanId)
                const jenis = db.jenisCuti.find(j => j.id === c.jenisCutiId)
                return (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{kar?.nama ?? c.karyawanId}</td>
                    <td className="px-4 py-3 text-gray-600">{jenis?.nama ?? c.jenisCutiId}</td>
                    <td className="px-4 py-3 text-center text-gray-600">
                      {c.tanggalMulai}{c.tanggalMulai !== c.tanggalSelesai ? ` — ${c.tanggalSelesai}` : ''}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-700">{c.jumlahHari}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[c.status]}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {c.status === 'MENUNGGU' && (
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleApprove(c.id, true)}
                            className="p-1.5 rounded bg-green-100 text-green-700 hover:bg-green-200">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleApprove(c.id, false)}
                            className="p-1.5 rounded bg-red-100 text-red-600 hover:bg-red-200">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {pengajuanCuti.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">Belum ada pengajuan cuti</div>
          )}
        </div>
      )}

      {/* Tab Izin Harian */}
      {tab === 'izin' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Karyawan</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Tanggal</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Alasan</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {izinList.map(i => {
                const kar = db.karyawan.find(k => k.id === i.karyawanId)
                return (
                  <tr key={i.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{kar?.nama ?? i.karyawanId}</td>
                    <td className="px-4 py-3 text-center text-gray-600">{i.tanggal}</td>
                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{i.alasan}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[i.status]}`}>
                        {i.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {i.status === 'MENUNGGU' && (
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleApproveIzin(i.id, true)}
                            className="p-1.5 rounded bg-green-100 text-green-700 hover:bg-green-200">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleApproveIzin(i.id, false)}
                            className="p-1.5 rounded bg-red-100 text-red-600 hover:bg-red-200">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {izinList.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">Belum ada pengajuan izin</div>
          )}
        </div>
      )}

      {/* Tab Saldo Cuti */}
      {tab === 'saldo' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Karyawan</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Jenis Cuti</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Total</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Terpakai</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Sisa</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {db.saldoCuti.map(s => {
                const kar = db.karyawan.find(k => k.id === s.karyawanId)
                const jenis = db.jenisCuti.find(j => j.id === s.jenisCutiId)
                const pct = s.total > 0 ? Math.round((s.terpakai / s.total) * 100) : 0
                return (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{kar?.nama}</td>
                    <td className="px-4 py-3 text-gray-600">{jenis?.nama}</td>
                    <td className="px-4 py-3 text-center text-gray-700">{s.total}</td>
                    <td className="px-4 py-3 text-center text-red-600">{s.terpakai}</td>
                    <td className="px-4 py-3 text-center font-semibold text-green-600">{s.sisaSaldo}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                          <div className="h-1.5 rounded-full bg-primary-500" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-gray-500 w-8 text-right">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {db.saldoCuti.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">Belum ada data saldo cuti</div>
          )}
        </div>
      )}

      {/* Modal Ajukan Cuti */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Ajukan Cuti</h2>
            <form onSubmit={handleAjukan} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Karyawan</label>
                <select value={form.karyawanId} onChange={e => setForm(f => ({ ...f, karyawanId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  {db.karyawan.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Jenis Cuti</label>
                <select value={form.jenisCutiId} onChange={e => setForm(f => ({ ...f, jenisCutiId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  {db.jenisCuti.filter(j => j.isAktif).map(j => <option key={j.id} value={j.id}>{j.nama}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal Mulai</label>
                  <input type="date" value={form.tanggalMulai} onChange={e => setForm(f => ({ ...f, tanggalMulai: e.target.value }))} required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal Selesai</label>
                  <input type="date" value={form.tanggalSelesai} onChange={e => setForm(f => ({ ...f, tanggalSelesai: e.target.value }))} required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              {jumlahHari > 0 && (
                <p className="text-sm text-primary-600 font-medium">Jumlah: {jumlahHari} hari</p>
              )}
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Alasan</label>
                <textarea value={form.alasan} onChange={e => setForm(f => ({ ...f, alasan: e.target.value }))}
                  placeholder="Alasan pengajuan cuti..." required rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">Batal</button>
                <button type="submit"
                  className="flex-1 bg-primary-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-700">Ajukan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
