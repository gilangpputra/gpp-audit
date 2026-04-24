import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { useAsetStore } from '../../../store/asetStore'
import { Plus, X, AlertCircle } from 'lucide-react'
import type { StatusBooking } from '@shared/types'

const STATUS_COLOR: Record<StatusBooking, string> = {
  MENUNGGU: 'bg-orange-100 text-orange-700',
  DISETUJUI: 'bg-green-100 text-green-700',
  DITOLAK: 'bg-red-100 text-red-700',
  BERJALAN: 'bg-blue-100 text-blue-700',
  SELESAI: 'bg-gray-100 text-gray-500',
  DIBATALKAN: 'bg-gray-100 text-gray-400',
}

export function DaftarBookingPage() {
  const { addBookingFasilitas, updateStatusBooking } = useAsetStore()
  const [filterStatus, setFilterStatus] = useState('')
  const [filterAset, setFilterAset] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [tolakId, setTolakId] = useState<string | null>(null)
  const [alasanTolak, setAlasanTolak] = useState('')
  const [batalId, setBatalId] = useState<string | null>(null)
  const [alasanBatal, setAlasanBatal] = useState('')
  const [error, setError] = useState('')
  const [, forceUpdate] = useState(0)

  const [form, setForm] = useState({
    asetId: '', keperluan: '', jumlahPeserta: '1',
    tanggal: '', jamMulai: '', jamSelesai: '',
  })

  const filtered = useMemo(() => db.bookingFasilitas.filter(b => {
    if (filterStatus && b.status !== filterStatus) return false
    if (filterAset && b.asetId !== filterAset) return false
    return true
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [filterStatus, filterAset])

  const getAsetNama = (id: string) => db.aset.find(a => a.id === id)?.namaAset ?? id
  const getStafNama = (id: string) => db.staf.find(s => s.id === id)?.nama ?? id

  function handleBuat() {
    setError('')
    try {
      addBookingFasilitas({
        asetId: form.asetId, pemohonId: 'staf-001',
        keperluan: form.keperluan, jumlahPeserta: Number(form.jumlahPeserta),
        tanggal: form.tanggal, jamMulai: form.jamMulai, jamSelesai: form.jamSelesai,
        status: 'MENUNGGU', createdBy: 'staf-001',
      })
      setShowModal(false)
      setForm({ asetId: '', keperluan: '', jumlahPeserta: '1', tanggal: '', jamMulai: '', jamSelesai: '' })
      forceUpdate(n => n + 1)
    } catch (e: any) { setError(e.message) }
  }

  function handleSetujui(id: string) {
    setError('')
    try {
      updateStatusBooking(id, 'DISETUJUI')
      forceUpdate(n => n + 1)
    } catch (e: any) { setError(e.message) }
  }

  function handleTolak() {
    if (!tolakId) return
    updateStatusBooking(tolakId, 'DITOLAK', { alasanTolak })
    setTolakId(null)
    setAlasanTolak('')
    forceUpdate(n => n + 1)
  }

  function handleBatal() {
    if (!batalId) return
    updateStatusBooking(batalId, 'DIBATALKAN', { catatanAdmin: alasanBatal })
    setBatalId(null)
    setAlasanBatal('')
    forceUpdate(n => n + 1)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Daftar Booking Fasilitas</h1>
          <p className="text-sm text-gray-500">{db.bookingFasilitas.length} total booking</p>
        </div>
        <button onClick={() => { setShowModal(true); setError('') }}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus size={16} /> Buat Booking
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-3">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Status</option>
          {Object.keys(STATUS_COLOR).map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
        </select>
        <select value={filterAset} onChange={e => setFilterAset(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Fasilitas</option>
          {db.aset.map(a => <option key={a.id} value={a.id}>{a.namaAset}</option>)}
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle size={14} /> {error}
          <button onClick={() => setError('')} className="ml-auto"><X size={14} /></button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Fasilitas','Pemohon','Keperluan','Tanggal','Jam','Peserta','Status','Aksi'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(b => (
              <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{getAsetNama(b.asetId)}</td>
                <td className="px-4 py-3 text-gray-600">{getStafNama(b.pemohonId)}</td>
                <td className="px-4 py-3 text-gray-700 max-w-[140px] truncate">{b.keperluan}</td>
                <td className="px-4 py-3 text-gray-600">{b.tanggal}</td>
                <td className="px-4 py-3 text-gray-600">{b.jamMulai}–{b.jamSelesai}</td>
                <td className="px-4 py-3 text-gray-600">{b.jumlahPeserta}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[b.status]}`}>
                    {b.status.replace(/_/g,' ')}
                  </span>
                  {b.alasanTolak && <p className="text-xs text-gray-400 mt-0.5 max-w-[120px] truncate">{b.alasanTolak}</p>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {b.status === 'MENUNGGU' && (
                      <>
                        <button onClick={() => handleSetujui(b.id)}
                          className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded hover:bg-green-100">Setujui</button>
                        <button onClick={() => { setTolakId(b.id); setAlasanTolak('') }}
                          className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded hover:bg-red-100">Tolak</button>
                      </>
                    )}
                    {b.status === 'DISETUJUI' && (
                      <button onClick={() => { setBatalId(b.id); setAlasanBatal('') }}
                        className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded hover:bg-gray-100">Batalkan</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400 text-sm">Tidak ada booking</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Buat Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[420px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-900">Buat Booking Baru</h2>
              <button onClick={() => setShowModal(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Fasilitas (hanya Aktif)</label>
                <select value={form.asetId} onChange={e => setForm(f => ({ ...f, asetId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih fasilitas...</option>
                  {db.aset.filter(a => a.status === 'AKTIF').map(a => <option key={a.id} value={a.id}>{a.namaAset}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Keperluan</label>
                <input value={form.keperluan} onChange={e => setForm(f => ({ ...f, keperluan: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Jumlah Peserta</label>
                <input type="number" value={form.jumlahPeserta} onChange={e => setForm(f => ({ ...f, jumlahPeserta: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tanggal</label>
                <input type="date" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Jam Mulai</label>
                  <input type="time" value={form.jamMulai} onChange={e => setForm(f => ({ ...f, jamMulai: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Jam Selesai</label>
                  <input type="time" value={form.jamSelesai} onChange={e => setForm(f => ({ ...f, jamSelesai: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
              {error && <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</p>}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600">Batal</button>
              <button onClick={handleBuat} disabled={!form.asetId || !form.keperluan || !form.tanggal || !form.jamMulai || !form.jamSelesai}
                className="flex-1 bg-primary-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
                Buat Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tolak Modal */}
      {tolakId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[380px] p-6">
            <h2 className="font-bold text-gray-900 mb-3">Tolak Booking</h2>
            <textarea value={alasanTolak} onChange={e => setAlasanTolak(e.target.value)} rows={3}
              placeholder="Alasan penolakan..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setTolakId(null)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600">Batal</button>
              <button onClick={handleTolak} className="flex-1 bg-red-500 text-white rounded-lg py-2 text-sm font-medium hover:bg-red-600">Tolak</button>
            </div>
          </div>
        </div>
      )}

      {/* Batalkan Modal */}
      {batalId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[380px] p-6">
            <h2 className="font-bold text-gray-900 mb-3">Batalkan Booking</h2>
            <textarea value={alasanBatal} onChange={e => setAlasanBatal(e.target.value)} rows={3}
              placeholder="Alasan pembatalan (opsional)..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setBatalId(null)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600">Kembali</button>
              <button onClick={handleBatal} className="flex-1 bg-gray-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-gray-700">Batalkan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
