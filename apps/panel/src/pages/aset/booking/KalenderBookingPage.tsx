import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { useAsetStore } from '../../../store/asetStore'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import type { StatusBooking, BookingFasilitas } from '@shared/types'

const STATUS_COLOR: Record<StatusBooking, string> = {
  MENUNGGU: 'bg-orange-100 text-orange-700',
  DISETUJUI: 'bg-green-100 text-green-700',
  DITOLAK: 'bg-red-100 text-red-700',
  BERJALAN: 'bg-blue-100 text-blue-700',
  SELESAI: 'bg-gray-100 text-gray-500',
  DIBATALKAN: 'bg-gray-100 text-gray-400',
}

const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export function KalenderBookingPage() {
  const { addBookingFasilitas, updateStatusBooking } = useAsetStore()
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [filterAset, setFilterAset] = useState('aset-005')
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [showBuatModal, setShowBuatModal] = useState(false)
  const [tolakId, setTolakId] = useState<string | null>(null)
  const [alasanTolak, setAlasanTolak] = useState('')
  const [error, setError] = useState('')
  const [, forceUpdate] = useState(0)

  const [form, setForm] = useState({
    asetId: 'aset-005', keperluan: '', jumlahPeserta: '1',
    tanggal: '', jamMulai: '', jamSelesai: '',
  })

  const bookingsThisMonth = useMemo(() => db.bookingFasilitas.filter(b => {
    if (filterAset && b.asetId !== filterAset) return false
    const d = new Date(b.tanggal)
    return d.getFullYear() === year && d.getMonth() === month
  }), [filterAset, year, month])

  const bookingsForDay = useMemo(() => {
    if (selectedDay === null) return []
    const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(selectedDay).padStart(2,'0')}`
    return db.bookingFasilitas.filter(b => b.tanggal === dateStr && (!filterAset || b.asetId === filterAset))
  }, [selectedDay, year, month, filterAset])

  function getStafNama(id: string) { return db.staf.find(s => s.id === id)?.nama ?? id }

  function getDayColor(day: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
    const dayBookings = bookingsThisMonth.filter(b => b.tanggal === dateStr && b.status === 'DISETUJUI')
    if (dayBookings.length === 0) return ''
    if (dayBookings.length >= 3) return 'bg-red-100 text-red-700'
    if (dayBookings.length >= 2) return 'bg-yellow-100 text-yellow-700'
    return 'bg-green-100 text-green-700'
  }

  function daysInMonth() {
    return new Date(year, month + 1, 0).getDate()
  }

  function firstDayOfMonth() {
    return new Date(year, month, 1).getDay()
  }

  function prevMonth() { if (month === 0) { setMonth(11); setYear(y => y - 1) } else setMonth(m => m - 1) }
  function nextMonth() { if (month === 11) { setMonth(0); setYear(y => y + 1) } else setMonth(m => m + 1) }

  function handleApprove(b: BookingFasilitas) {
    setError('')
    try {
      updateStatusBooking(b.id, 'DISETUJUI')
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

  function handleBuat() {
    setError('')
    try {
      addBookingFasilitas({
        asetId: form.asetId, pemohonId: 'staf-001',
        keperluan: form.keperluan, jumlahPeserta: Number(form.jumlahPeserta),
        tanggal: form.tanggal, jamMulai: form.jamMulai, jamSelesai: form.jamSelesai,
        status: 'MENUNGGU', createdBy: 'staf-001',
      })
      setShowBuatModal(false)
      forceUpdate(n => n + 1)
    } catch (e: any) { setError(e.message) }
  }

  const days = daysInMonth()
  const firstDay = firstDayOfMonth()
  const cells = Array.from({ length: firstDay + days }, (_, i) => i < firstDay ? null : i - firstDay + 1)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Kalender Booking Fasilitas</h1>
          <p className="text-sm text-gray-500">Jadwal penggunaan fasilitas/aset</p>
        </div>
        <button onClick={() => setShowBuatModal(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus size={16} /> Buat Booking Baru
        </button>
      </div>

      <div className="flex gap-4">
        {/* Kalender */}
        <div className="flex-1 bg-white rounded-xl border border-gray-200 p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button onClick={prevMonth} className="p-1 rounded hover:bg-gray-100"><ChevronLeft size={18} /></button>
              <h2 className="text-base font-semibold text-gray-900">{BULAN[month]} {year}</h2>
              <button onClick={nextMonth} className="p-1 rounded hover:bg-gray-100"><ChevronRight size={18} /></button>
            </div>
            <select value={filterAset} onChange={e => setFilterAset(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none">
              <option value="">Semua Aset</option>
              {db.aset.filter(a => a.status === 'AKTIF').map(a => <option key={a.id} value={a.id}>{a.namaAset}</option>)}
            </select>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mb-3 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-200 inline-block"/> 1 booking</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-yellow-200 inline-block"/> 2 booking</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-200 inline-block"/> ≥3 booking (padat)</span>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-7 gap-1">
            {['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map(d => (
              <div key={d} className="text-center text-xs font-medium text-gray-400 py-2">{d}</div>
            ))}
            {cells.map((day, idx) => {
              if (!day) return <div key={idx} />
              const dayColor = getDayColor(day)
              const isSelected = selectedDay === day
              const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
              const bookCount = bookingsThisMonth.filter(b => b.tanggal === dateStr).length
              return (
                <button key={idx} onClick={() => setSelectedDay(day)}
                  className={`aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-medium transition-all border ${
                    isSelected ? 'border-primary-400 bg-primary-50 text-primary-700' :
                    dayColor ? `${dayColor} border-transparent` : 'border-transparent text-gray-700 hover:bg-gray-50'
                  }`}>
                  <span>{day}</span>
                  {bookCount > 0 && <span className="text-[10px] font-normal">{bookCount}</span>}
                </button>
              )
            })}
          </div>
        </div>

        {/* Panel Kanan */}
        {selectedDay !== null && (
          <div className="w-80 bg-white rounded-xl border border-gray-200 shrink-0">
            <div className="px-4 py-3 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900">
                {selectedDay} {BULAN[month]} {year}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">{bookingsForDay.length} booking</p>
            </div>
            <div className="divide-y divide-gray-50 overflow-y-auto max-h-[500px]">
              {bookingsForDay.map(b => (
                <div key={b.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{b.jamMulai}–{b.jamSelesai}</p>
                      <p className="text-xs text-gray-700 mt-0.5">{b.keperluan}</p>
                      <p className="text-xs text-gray-400">{getStafNama(b.pemohonId)} · {b.jumlahPeserta} peserta</p>
                    </div>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${STATUS_COLOR[b.status]} shrink-0`}>
                      {b.status.replace('_',' ')}
                    </span>
                  </div>
                  {b.status === 'MENUNGGU' && (
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => handleApprove(b)}
                        className="flex-1 bg-green-500 text-white py-1 rounded text-xs font-medium hover:bg-green-600">
                        Setujui
                      </button>
                      <button onClick={() => { setTolakId(b.id); setAlasanTolak('') }}
                        className="flex-1 bg-red-50 text-red-600 py-1 rounded text-xs font-medium hover:bg-red-100">
                        Tolak
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {bookingsForDay.length === 0 && (
                <div className="p-6 text-center text-gray-400 text-sm">Tidak ada booking pada hari ini</div>
              )}
            </div>
          </div>
        )}
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">{error}</div>}

      {/* Tolak Modal */}
      {tolakId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[380px] p-6">
            <h2 className="font-bold text-gray-900 mb-3">Tolak Booking</h2>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Alasan Penolakan</label>
              <textarea value={alasanTolak} onChange={e => setAlasanTolak(e.target.value)} rows={3}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setTolakId(null)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600">Batal</button>
              <button onClick={handleTolak} className="flex-1 bg-red-500 text-white rounded-lg py-2 text-sm font-medium hover:bg-red-600">Tolak</button>
            </div>
          </div>
        </div>
      )}

      {/* Buat Booking Modal */}
      {showBuatModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[420px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-900">Buat Booking Baru</h2>
              <button onClick={() => setShowBuatModal(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Fasilitas/Aset</label>
                <select value={form.asetId} onChange={e => setForm(f => ({ ...f, asetId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih aset...</option>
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
              <button onClick={() => setShowBuatModal(false)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600">Batal</button>
              <button onClick={handleBuat} disabled={!form.asetId || !form.keperluan || !form.tanggal || !form.jamMulai || !form.jamSelesai}
                className="flex-1 bg-primary-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
                Buat Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
