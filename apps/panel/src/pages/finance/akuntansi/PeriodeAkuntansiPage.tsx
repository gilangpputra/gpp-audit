import { useState } from 'react'
import { CheckCircle, Lock, AlertCircle } from 'lucide-react'
import { db, persistDb } from '@shared/index'
import type { PeriodeAkuntansi } from '@shared/types'

const CLOSING_CHECKLIST = [
  'Semua tagihan bulan ini sudah diverifikasi',
  'Semua jurnal Draft sudah di-Post atau dihapus',
  'Rekonsiliasi wallet harian sudah selesai',
  'Saldo kas sistem sudah diverifikasi dengan fisik',
]

function ConfirmModal({
  periode,
  onConfirm,
  onClose,
}: {
  periode: PeriodeAkuntansi
  onConfirm: () => void
  onClose: () => void
}) {
  const isOpening  = periode.status === 'Tutup'
  const openPeriode = db.periodeAkuntansi.find(p => p.status === 'Buka')
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const allChecked = CLOSING_CHECKLIST.every((_, i) => checked[i])

  if (isOpening) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-gray-900">Buka Periode — {periode.nama}</p>
              {openPeriode && (
                <p className="text-sm text-gray-500 mt-1">
                  Periode <strong>{openPeriode.nama}</strong> saat ini sedang Buka.
                  Membuka periode baru akan otomatis menutup periode tersebut.
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Batal</button>
            <button onClick={onConfirm} className="px-4 py-2 text-sm text-white rounded-xl bg-primary-600 hover:bg-primary-700">Buka Periode</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-gray-900">Tutup Periode — {periode.nama}</p>
            <p className="text-sm text-gray-500 mt-1">
              Periode yang ditutup tidak bisa dibuka kembali tanpa persetujuan Super Admin.
              Centang semua item untuk melanjutkan.
            </p>
          </div>
        </div>
        <div className="space-y-2">
          {CLOSING_CHECKLIST.map((item, i) => (
            <label key={i} className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-gray-50">
              <input type="checkbox" checked={!!checked[i]}
                onChange={e => setChecked(prev => ({ ...prev, [i]: e.target.checked }))}
                className="w-4 h-4 rounded text-primary-600" />
              <span className={`text-sm ${checked[i] ? 'text-gray-700 line-through' : 'text-gray-600'}`}>{item}</span>
            </label>
          ))}
        </div>
        {!allChecked && (
          <p className="text-xs text-red-500">Centang semua item checklist untuk mengaktifkan tombol Tutup Periode.</p>
        )}
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Batal</button>
          <button onClick={onConfirm} disabled={!allChecked}
            className="px-4 py-2 text-sm text-white rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed">
            Tutup Periode
          </button>
        </div>
      </div>
    </div>
  )
}

export function PeriodeAkuntansiPage() {
  const [, forceUpdate]     = useState(0)
  const [confirm, setConfirm] = useState<PeriodeAkuntansi | null>(null)

  const periodes = [...db.periodeAkuntansi].reverse() // newest first

  function handleToggle() {
    if (!confirm) return
    const isOpening = confirm.status === 'Tutup'

    if (isOpening) {
      // Close currently open period first
      const current = db.periodeAkuntansi.find(p => p.status === 'Buka')
      if (current) {
        current.status   = 'Tutup'
        current.closedAt = new Date().toISOString()
        current.closedBy = 'staf-001' // current user
      }
      confirm.status   = 'Buka'
      delete confirm.closedAt
      delete confirm.closedBy
    } else {
      confirm.status   = 'Tutup'
      confirm.closedAt = new Date().toISOString()
      confirm.closedBy = 'staf-001'
      // Save snapshot: total saldo semua wallet sebagai kas
      confirm.snapshotSaldo = {
        kas: db.wallet.reduce((s, w) => s + w.saldo, 0),
        piutang: db.tagihan.filter(t => t.status === 'UNPAID' || t.status === 'PARTIAL').reduce((s, t) => s + (t.nominal - t.nominal_dibayar), 0),
      }
    }

    persistDb()
    forceUpdate(n => n + 1)
    setConfirm(null)
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Periode Akuntansi</h2>
        <p className="text-xs text-gray-500 mt-0.5">Kelola periode buku — hanya satu periode yang boleh berstatus Buka</p>
      </div>

      <div className="rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Periode</th>
              <th className="px-4 py-3 text-left">Tanggal Mulai</th>
              <th className="px-4 py-3 text-left">Tanggal Selesai</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-left">Ditutup Oleh</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {periodes.map(p => {
              const isBuka = p.status === 'Buka'
              const closedByStaf = db.staf.find(s => s.id === p.closedBy)
              return (
                <tr key={p.id} className={`hover:bg-gray-50 ${isBuka ? 'bg-green-50/40' : ''}`}>
                  <td className="px-4 py-3 font-medium text-gray-900">{p.nama}</td>
                  <td className="px-4 py-3 text-gray-600">{p.tanggalMulai}</td>
                  <td className="px-4 py-3 text-gray-600">{p.tanggalSelesai}</td>
                  <td className="px-4 py-3 text-center">
                    {isBuka ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        <CheckCircle className="w-3 h-3" /> Buka
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                        <Lock className="w-3 h-3" /> Tutup
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {p.closedAt
                      ? <>{closedByStaf?.nama ?? p.closedBy}<br /><span className="text-gray-400">{new Date(p.closedAt).toLocaleDateString('id-ID')}</span></>
                      : '—'
                    }
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setConfirm(p)}
                      className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                        isBuka
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
                      }`}>
                      {isBuka ? 'Tutup' : 'Buka'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {confirm && (
        <ConfirmModal periode={confirm} onConfirm={handleToggle} onClose={() => setConfirm(null)} />
      )}
    </div>
  )
}
