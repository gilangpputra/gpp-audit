import { useState } from 'react'
import { db, formatRupiah, persistDb, generateId } from '@shared/index'
import type { ShiftKasir } from '@shared/types'
import { generateRekonsKomisi } from './generateRekonsKomisi'
import { BukaShiftModal } from './BukaShiftModal'
import { Clock, Plus, X, Printer } from 'lucide-react'

function computeSummary(shift: ShiftKasir) {
  if (shift.status === 'SELESAI') {
    return {
      totalTunai: shift.totalTunai,
      totalQris: shift.totalQris,
      totalWallet: shift.totalWallet,
      jumlahTransaksi: shift.jumlahTransaksi,
      total: shift.totalTunai + shift.totalQris + shift.totalWallet,
    }
  }
  const trxs = db.transaksiPOS.filter(t =>
    t.outlet_id === shift.outletId &&
    t.created_at >= shift.waktuBuka &&
    (t as { status?: string }).status !== 'DIBATALKAN'
  )
  const totalTunai  = trxs.filter(t => t.metode_bayar === 'TUNAI').reduce((s, t) => s + t.total, 0)
  const totalQris   = trxs.filter(t => t.metode_bayar === 'QRIS').reduce((s, t) => s + t.total, 0)
  const totalWallet = trxs.filter(t => t.metode_bayar === 'WALLET').reduce((s, t) => s + t.total, 0)
  return { totalTunai, totalQris, totalWallet, jumlahTransaksi: trxs.length, total: totalTunai + totalQris + totalWallet }
}

function ReadModal({ shift, mode, onClose, onConfirmTutup }: {
  shift: ShiftKasir
  mode: 'X' | 'Z'
  onClose: () => void
  onConfirmTutup?: (uangFisik: number, catatan: string) => void
}) {
  const [uangFisik, setUangFisik] = useState(0)
  const [catatan, setCatatan]     = useState('')
  const summary  = computeSummary(shift)
  const outlet   = db.outlet.find(o => o.id === shift.outletId)
  const selisih  = uangFisik - (shift.saldoAwal + summary.totalTunai)
  const isZRead  = mode === 'Z'

  function handleTutup() {
    if (selisih !== 0 && !catatan.trim()) {
      alert('Ada selisih. Wajib isi catatan selisih.')
      return
    }
    if (Math.abs(selisih) > 50000 && !catatan.trim()) {
      alert('Selisih > Rp 50.000. Wajib isi catatan.')
      return
    }
    onConfirmTutup?.(uangFisik, catatan)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md z-10 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full mb-1">
              {mode}-Read {isZRead ? '(Final)' : '(Sementara)'}
            </span>
            <p className="text-xs text-gray-500">{outlet?.nama} · {shift.kasirNama}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
        </div>
        <div className="px-5 py-4 space-y-4">
          <div className="bg-gray-50 rounded-xl p-3 space-y-1.5 text-xs">
            <div className="flex justify-between text-gray-600">
              <span>Buka shift</span><span>{new Date(shift.waktuBuka).toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Saldo awal</span><span className="font-semibold text-gray-900">{formatRupiah(shift.saldoAwal)}</span>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Ringkasan Penjualan</p>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-green-50 rounded-xl p-2.5 text-center">
                <p className="text-xs text-green-600">Tunai</p>
                <p className="text-sm font-bold text-green-700">{formatRupiah(summary.totalTunai)}</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-2.5 text-center">
                <p className="text-xs text-blue-600">QRIS</p>
                <p className="text-sm font-bold text-blue-700">{formatRupiah(summary.totalQris)}</p>
              </div>
              <div className="bg-purple-50 rounded-xl p-2.5 text-center">
                <p className="text-xs text-purple-600">Wallet</p>
                <p className="text-sm font-bold text-purple-700">{formatRupiah(summary.totalWallet)}</p>
              </div>
            </div>
            <div className="flex justify-between text-sm font-bold text-gray-900 pt-1 border-t border-gray-100">
              <span>Total Penjualan</span>
              <span>{formatRupiah(summary.total)}</span>
            </div>
            <p className="text-xs text-gray-400">{summary.jumlahTransaksi} transaksi</p>
          </div>

          {isZRead && (
            <div className="space-y-3 border-t border-gray-100 pt-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Rekonsiliasi Kas</p>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Uang Fisik di Laci (Rp)</label>
                <input type="number" value={uangFisik} onChange={e => setUangFisik(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
              </div>
              <div className={`flex justify-between text-sm font-bold rounded-xl p-3 ${
                selisih === 0 ? 'bg-green-50 text-green-700' : selisih > 0 ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'
              }`}>
                <span>Selisih</span>
                <span>{selisih > 0 ? '+' : ''}{formatRupiah(selisih)}</span>
              </div>
              {selisih !== 0 && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Catatan Selisih <span className="text-red-500">*</span>
                    {Math.abs(selisih) > 50000 && <span className="text-red-500"> (selisih besar — wajib detail)</span>}
                  </label>
                  <textarea rows={2} value={catatan} onChange={e => setCatatan(e.target.value)}
                    placeholder="Jelaskan penyebab selisih..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-400" />
                </div>
              )}
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Printer className="w-3.5 h-3.5" />
                <span>Simulasi Export — Z-Read PDF</span>
              </div>
            </div>
          )}
        </div>
        <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-2 sticky bottom-0 bg-white">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
            {isZRead ? 'Batal' : 'Tutup'}
          </button>
          {isZRead && (
            <button onClick={handleTutup}
              className="px-4 py-2 text-sm font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700">
              Tutup Shift & Z-Read
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function ShiftPage() {
  const [selectedOutletId, setSelectedOutletId] = useState<string | null>(db.outlet[0]?.id ?? null)
  const [showBuka, setShowBuka]   = useState(false)
  const [readMode, setReadMode]   = useState<'X' | 'Z' | null>(null)
  const [showTutupWarn, setShowTutupWarn] = useState(false)
  const [, forceUpdate]           = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  // G35 — check for pending KDS orders before tutup shift
  function checkAndTutup() {
    const pendingKDS = db.orderKDS.filter(o =>
      ['PENDING', 'COOKING', 'READY'].includes(o.status)
    )
    if (pendingKDS.length > 0) {
      setShowTutupWarn(true)
    } else {
      setReadMode('Z')
    }
  }

  const activeShift = selectedOutletId
    ? db.shiftKasir.find(s => s.outletId === selectedOutletId && s.status === 'AKTIF')
    : null
  const riwayat = selectedOutletId
    ? db.shiftKasir.filter(s => s.outletId === selectedOutletId && s.status === 'SELESAI')
    : []

  function handleBukaShift(kasirId: string, kasirNama: string, saldoAwal: number) {
    if (db.shiftKasir.some(s => s.outletId === selectedOutletId && s.status === 'AKTIF')) {
      alert('Sudah ada shift aktif di outlet ini.')
      return
    }
    const shift: ShiftKasir = {
      id: generateId('shift'),
      outletId: selectedOutletId!,
      kasirId, kasirNama,
      waktuBuka: new Date().toISOString(),
      waktuTutup: null,
      saldoAwal,
      totalTunai: 0, totalQris: 0, totalWallet: 0,
      jumlahTransaksi: 0,
      uangFisikAkhir: null, selisih: null, catatanSelisih: null,
      status: 'AKTIF',
      createdAt: new Date().toISOString(),
    }
    db.shiftKasir.push(shift)
    persistDb()
    setShowBuka(false)
    refresh()
  }

  function handleTutupShift(uangFisik: number, catatan: string) {
    if (!activeShift) return
    const summary = computeSummary(activeShift)
    const selisih = uangFisik - (activeShift.saldoAwal + summary.totalTunai)
    const idx = db.shiftKasir.findIndex(s => s.id === activeShift.id)
    if (idx !== -1) {
      db.shiftKasir[idx] = {
        ...db.shiftKasir[idx],
        waktuTutup: new Date().toISOString(),
        totalTunai: summary.totalTunai, totalQris: summary.totalQris, totalWallet: summary.totalWallet,
        jumlahTransaksi: summary.jumlahTransaksi,
        uangFisikAkhir: uangFisik, selisih, catatanSelisih: catatan || null,
        status: 'SELESAI',
      }

      // H+1 — generate RekonsKomisiHarian dari transaksi shift ini
      generateRekonsKomisi(activeShift.outletId, activeShift.waktuBuka, activeShift.id)

      persistDb()
    }
    setReadMode(null)
    refresh()
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-gray-900">Shift Management</h2>
        <p className="text-xs text-gray-500 mt-0.5">Kelola shift kasir, X-Read, dan Z-Read per outlet</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Left: Outlet List */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Outlet</p>
          {db.outlet.map(o => {
            const hasActive = db.shiftKasir.some(s => s.outletId === o.id && s.status === 'AKTIF')
            return (
              <button key={o.id} onClick={() => setSelectedOutletId(o.id)}
                className={`w-full text-left border rounded-xl p-3 transition-all ${
                  selectedOutletId === o.id ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}>
                <div className="flex items-center justify-between mb-0.5">
                  <p className="text-sm font-semibold text-gray-900">{o.nama}</p>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    hasActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>{hasActive ? 'Shift Aktif' : 'Tutup'}</span>
                </div>
                <p className="text-xs text-gray-500">{o.lokasi}</p>
              </button>
            )
          })}
        </div>

        {/* Right: Shift Detail + Riwayat */}
        <div className="md:col-span-2 space-y-4">
          {!selectedOutletId ? (
            <p className="text-sm text-gray-400 py-10 text-center">Pilih outlet untuk melihat detail shift</p>
          ) : activeShift ? (
            <div className="border border-green-200 bg-green-50 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <p className="text-sm font-bold text-green-800">Shift Aktif</p>
                </div>
                <span className="text-xs text-green-600 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Sejak {new Date(activeShift.waktuBuka).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-xs text-gray-500">Kasir</p><p className="font-semibold text-gray-900">{activeShift.kasirNama}</p></div>
                <div><p className="text-xs text-gray-500">Saldo Awal</p><p className="font-semibold text-gray-900">{formatRupiah(activeShift.saldoAwal)}</p></div>
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => setReadMode('X')}
                  className="flex-1 bg-white border border-blue-300 text-blue-700 text-sm font-semibold py-2 rounded-xl hover:bg-blue-50 transition-colors">
                  X-Read (Sementara)
                </button>
                <button onClick={checkAndTutup}
                  className="flex-1 bg-red-600 text-white text-sm font-semibold py-2 rounded-xl hover:bg-red-700 transition-colors">
                  Tutup Shift (Z-Read)
                </button>
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-gray-300 rounded-2xl p-10 text-center space-y-3 bg-white">
              <Clock className="w-10 h-10 text-gray-200 mx-auto" />
              <p className="text-sm text-gray-500">Belum ada shift aktif di outlet ini</p>
              <button onClick={() => setShowBuka(true)}
                className="inline-flex items-center gap-1.5 bg-primary-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-primary-700">
                <Plus className="w-4 h-4" /> Buka Shift
              </button>
            </div>
          )}

          {/* Riwayat Rekonsiliasi */}
          {riwayat.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Riwayat Shift</p>
              <div className="border border-gray-100 rounded-xl overflow-hidden bg-white">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-3 py-2 text-gray-500 font-semibold">Tanggal</th>
                      <th className="text-left px-3 py-2 text-gray-500 font-semibold">Kasir</th>
                      <th className="text-right px-3 py-2 text-gray-500 font-semibold">Total</th>
                      <th className="text-right px-3 py-2 text-gray-500 font-semibold">Selisih</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riwayat.map(s => (
                      <tr key={s.id} className="border-t border-gray-50">
                        <td className="px-3 py-2 text-gray-600">{new Date(s.waktuBuka).toLocaleDateString('id-ID')}</td>
                        <td className="px-3 py-2 font-medium text-gray-900">{s.kasirNama}</td>
                        <td className="px-3 py-2 text-right text-gray-900">{formatRupiah(s.totalTunai + s.totalQris + s.totalWallet)}</td>
                        <td className={`px-3 py-2 text-right font-semibold ${(s.selisih ?? 0) === 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {s.selisih !== null ? `${s.selisih >= 0 ? '+' : ''}${formatRupiah(s.selisih)}` : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {showBuka && (
        <BukaShiftModal onClose={() => setShowBuka(false)} onSave={handleBukaShift} />
      )}
      {readMode && activeShift && (
        <ReadModal
          shift={activeShift}
          mode={readMode}
          onClose={() => setReadMode(null)}
          onConfirmTutup={readMode === 'Z' ? handleTutupShift : undefined}
        />
      )}

      {/* G35 — tutup shift warning: pending KDS orders */}
      {showTutupWarn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowTutupWarn(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm z-10 p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-yellow-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">Ada order di dapur yang belum selesai</p>
                <p className="text-sm text-gray-500 mt-1">
                  {db.orderKDS.filter(o => ['PENDING', 'COOKING', 'READY'].includes(o.status)).length} order KDS masih aktif.
                  Tutup shift sekarang?
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowTutupWarn(false)}
                className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                Batal
              </button>
              <button onClick={() => { setShowTutupWarn(false); setReadMode('Z') }}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700">
                Tutup Shift
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
