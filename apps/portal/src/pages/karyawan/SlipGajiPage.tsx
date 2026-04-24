import { useState } from 'react'
import { db } from '@shared/index'
import { formatRupiah } from '@shared/index'
import { useAuthKaryawan } from '../../store/authKaryawanStore'
import { DollarSign, Eye } from 'lucide-react'
import type { SlipGaji, PayrollPeriode } from '@shared/types'

const BULAN = ['','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export function SlipGajiPage() {
  const { session } = useAuthKaryawan()
  const kar = session?.karyawan
  const [preview, setPreview] = useState<SlipGaji | null>(null)

  if (!kar) return null

  const mySlips = db.slipGaji
    .filter(s => s.karyawanId === kar.id && s.status === 'FINAL')
    .map(s => {
      const periode = db.payrollPeriode.find(p => p.id === s.payrollPeriodeId) as PayrollPeriode | undefined
      return { slip: s, periode }
    })
    .filter(x => x.periode)
    .sort((a, b) => {
      if (!a.periode || !b.periode) return 0
      return b.periode.tahun !== a.periode.tahun
        ? b.periode.tahun - a.periode.tahun
        : b.periode.bulan - a.periode.bulan
    })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">Slip Gaji</h1>
        <p className="text-sm text-gray-500 mt-0.5">Riwayat slip gaji Anda</p>
      </div>

      {mySlips.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <DollarSign className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 text-sm">Belum ada slip gaji tersedia.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <h2 className="text-sm font-semibold text-gray-700">Riwayat Slip Gaji</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {mySlips.map(({ slip, periode }) => (
              <div key={slip.id} className="px-4 py-3 flex items-center justify-between hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900 text-sm">
                    {BULAN[periode!.bulan]} {periode!.tahun}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Gaji Pokok: {formatRupiah(slip.gajiPokok)}
                    {slip.totalTunjangan > 0 && (
                      <span className="text-green-600 ml-2">+{formatRupiah(slip.totalTunjangan)}</span>
                    )}
                    {slip.totalPotongan > 0 && (
                      <span className="text-red-500 ml-1">-{formatRupiah(slip.totalPotongan)}</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-900 text-sm">{formatRupiah(slip.gajiBersih)}</span>
                  <button
                    onClick={() => setPreview(slip)}
                    className="p-1.5 rounded bg-blue-50 text-blue-600 hover:bg-blue-100"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary card */}
      {mySlips.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-blue-50 rounded-xl border border-blue-100 p-4">
            <p className="text-xs text-blue-500 font-medium">Gaji Terakhir</p>
            <p className="text-lg font-bold text-blue-700 mt-1">
              {formatRupiah(mySlips[0].slip.gajiBersih)}
            </p>
            <p className="text-xs text-blue-400 mt-0.5">
              {BULAN[mySlips[0].periode!.bulan]} {mySlips[0].periode!.tahun}
            </p>
          </div>
          <div className="bg-green-50 rounded-xl border border-green-100 p-4">
            <p className="text-xs text-green-500 font-medium">Total Diterima</p>
            <p className="text-lg font-bold text-green-700 mt-1">
              {formatRupiah(mySlips.reduce((s, x) => s + x.slip.gajiBersih, 0))}
            </p>
            <p className="text-xs text-green-400 mt-0.5">{mySlips.length} periode</p>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {preview && (() => {
        const periode = db.payrollPeriode.find(p => p.id === preview.payrollPeriodeId)
        return (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <h2 className="font-semibold text-gray-900">Slip Gaji</h2>
              </div>
              <div className="space-y-2 text-sm">
                <p className="font-medium text-gray-900">{kar.nama}</p>
                <p className="text-xs text-gray-400">{kar.jabatan} · {kar.departemen}</p>
                <p className="text-xs text-gray-400">
                  {BULAN[periode?.bulan ?? 0]} {periode?.tahun}
                </p>
                <div className="border-t border-gray-100 pt-2 space-y-1.5 mt-2">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Gaji Pokok</span>
                    <span className="font-medium">{formatRupiah(preview.gajiPokok)}</span>
                  </div>
                  {preview.komponen.map((k, i) => {
                    const komp = db.komponenGaji.find(x => x.id === k.komponenGajiId)
                    return (
                      <div key={i} className="flex justify-between">
                        <span className={k.tipe === 'TUNJANGAN' ? 'text-green-600' : 'text-red-500'}>
                          {komp?.nama ?? k.komponenGajiId}
                        </span>
                        <span className={k.tipe === 'TUNJANGAN' ? 'text-green-600' : 'text-red-500'}>
                          {k.tipe === 'TUNJANGAN' ? '+' : '-'}{formatRupiah(k.nominal)}
                        </span>
                      </div>
                    )
                  })}
                </div>
                <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-base">
                  <span>Gaji Bersih</span>
                  <span className="text-blue-600">{formatRupiah(preview.gajiBersih)}</span>
                </div>
              </div>
              <button
                onClick={() => setPreview(null)}
                className="w-full mt-4 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50"
              >
                Tutup
              </button>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
