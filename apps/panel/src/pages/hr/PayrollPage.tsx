import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { generateId, persistDb, formatRupiah } from '@shared/index'
import type { PayrollPeriode, SlipGaji } from '@shared/types'
import { DollarSign, FileText, CheckCircle, Eye } from 'lucide-react'

const BULAN = ['', 'Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export function PayrollPage() {
  const [periodeList, setPeriodeList] = useState(db.payrollPeriode)
  const [slipList, setSlipList] = useState(db.slipGaji)
  const [selectedPeriode, setSelectedPeriode] = useState<PayrollPeriode | null>(null)
  const [showPreview, setShowPreview] = useState<SlipGaji | null>(null)

  const statusColor: Record<string, string> = {
    DRAFT: 'bg-gray-100 text-gray-600',
    DIPROSES: 'bg-amber-100 text-amber-700',
    DIBAYAR: 'bg-green-100 text-green-700',
  }

  function handleProses(periodeId: string) {
    // Simulate generating slips for all active karyawan
    const periode = db.payrollPeriode.find(p => p.id === periodeId)
    if (!periode || periode.status !== 'DRAFT') return
    const now = new Date().toISOString()
    let totalGaji = 0

    db.karyawan.filter(k => k.statusKaryawan === 'AKTIF').forEach(kar => {
      const existing = db.slipGaji.find(s => s.payrollPeriodeId === periodeId && s.karyawanId === kar.id)
      if (existing) return
      const komponen = db.komponenGajiKaryawan.filter(kgk => kgk.karyawanId === kar.id)
      const tunjangan = komponen
        .filter(kgk => db.komponenGaji.find(k => k.id === kgk.komponenGajiId)?.tipe === 'TUNJANGAN')
        .reduce((s, kgk) => s + kgk.nominal, 0)
      const potongan = komponen
        .filter(kgk => db.komponenGaji.find(k => k.id === kgk.komponenGajiId)?.tipe === 'POTONGAN')
        .reduce((s, kgk) => s + kgk.nominal, 0)
      const gajiBersih = kar.gajiPokok + tunjangan - potongan
      totalGaji += gajiBersih
      const slip: SlipGaji = {
        id: generateId('slip'),
        payrollPeriodeId: periodeId,
        karyawanId: kar.id,
        gajiPokok: kar.gajiPokok,
        totalTunjangan: tunjangan,
        totalPotongan: potongan,
        gajiBersih,
        komponen: komponen.map(kgk => ({
          komponenGajiId: kgk.komponenGajiId,
          nominal: kgk.nominal,
          tipe: db.komponenGaji.find(k => k.id === kgk.komponenGajiId)?.tipe ?? 'TUNJANGAN',
        })),
        status: 'DRAFT',
        createdAt: now,
      }
      db.slipGaji.push(slip)
    })

    const idx = db.payrollPeriode.findIndex(p => p.id === periodeId)
    db.payrollPeriode[idx] = { ...db.payrollPeriode[idx], status: 'DIPROSES', totalGaji }
    persistDb()
    setPeriodeList([...db.payrollPeriode])
    setSlipList([...db.slipGaji])
    setSelectedPeriode(db.payrollPeriode[idx])
  }

  function handleBayar(periodeId: string) {
    const idx = db.payrollPeriode.findIndex(p => p.id === periodeId)
    if (idx === -1) return
    const slipIdx = db.slipGaji.filter(s => s.payrollPeriodeId === periodeId)
    slipIdx.forEach(s => {
      const si = db.slipGaji.findIndex(x => x.id === s.id)
      if (si !== -1) db.slipGaji[si] = { ...db.slipGaji[si], status: 'FINAL' }
    })
    db.payrollPeriode[idx] = {
      ...db.payrollPeriode[idx], status: 'DIBAYAR',
      dibayarOleh: 'staf-003', dibayarAt: new Date().toISOString(),
    }
    persistDb()
    setPeriodeList([...db.payrollPeriode])
    setSlipList([...db.slipGaji])
    setSelectedPeriode(db.payrollPeriode[idx])
  }

  const slipsForPeriode = useMemo(() =>
    selectedPeriode ? slipList.filter(s => s.payrollPeriodeId === selectedPeriode.id) : [],
    [slipList, selectedPeriode]
  )

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Payroll</h1>
        <p className="text-sm text-gray-500 mt-0.5">Kelola penggajian karyawan per periode</p>
      </div>

      <div className={`flex gap-5 ${selectedPeriode ? '' : ''}`}>
        {/* Daftar Periode */}
        <div className={`${selectedPeriode ? 'w-80 shrink-0' : 'w-full'}`}>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <h2 className="text-sm font-semibold text-gray-700">Periode Payroll</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {periodeList.sort((a, b) => b.tahun !== a.tahun ? b.tahun - a.tahun : b.bulan - a.bulan).map(p => (
                <div key={p.id}
                  onClick={() => setSelectedPeriode(p === selectedPeriode ? null : p)}
                  className={`px-4 py-3 cursor-pointer hover:bg-gray-50 ${selectedPeriode?.id === p.id ? 'bg-primary-50' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{BULAN[p.bulan]} {p.tahun}</p>
                      <p className="text-xs text-gray-400">{p.jumlahKaryawan} karyawan · {formatRupiah(p.totalGaji)}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[p.status]}`}>
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Detail Periode */}
        {selectedPeriode && (
          <div className="flex-1 space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-gray-900">{BULAN[selectedPeriode.bulan]} {selectedPeriode.tahun}</h2>
                  <p className="text-sm text-gray-500">{selectedPeriode.jumlahKaryawan} karyawan</p>
                </div>
                <div className="flex gap-2">
                  {selectedPeriode.status === 'DRAFT' && (
                    <button onClick={() => handleProses(selectedPeriode.id)}
                      className="flex items-center gap-2 bg-amber-500 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-amber-600">
                      <FileText className="w-4 h-4" /> Generate Slip
                    </button>
                  )}
                  {selectedPeriode.status === 'DIPROSES' && (
                    <button onClick={() => handleBayar(selectedPeriode.id)}
                      className="flex items-center gap-2 bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-green-700">
                      <CheckCircle className="w-4 h-4" /> Tandai Dibayar
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-4">
                {[
                  { label: 'Total Gaji Bersih', value: formatRupiah(slipsForPeriode.reduce((s, x) => s + x.gajiBersih, 0)) },
                  { label: 'Total Tunjangan', value: formatRupiah(slipsForPeriode.reduce((s, x) => s + x.totalTunjangan, 0)) },
                  { label: 'Total Potongan', value: formatRupiah(slipsForPeriode.reduce((s, x) => s + x.totalPotongan, 0)) },
                ].map(s => (
                  <div key={s.label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400">{s.label}</p>
                    <p className="font-semibold text-gray-900 mt-1">{s.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Daftar Slip */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700">Slip Gaji</h3>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Karyawan</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Gaji Pokok</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Tunjangan</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Potongan</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Gaji Bersih</th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {slipsForPeriode.map(s => {
                    const kar = db.karyawan.find(k => k.id === s.karyawanId)
                    return (
                      <tr key={s.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{kar?.nama}</td>
                        <td className="px-4 py-3 text-right text-gray-700">{formatRupiah(s.gajiPokok)}</td>
                        <td className="px-4 py-3 text-right text-green-600">+{formatRupiah(s.totalTunjangan)}</td>
                        <td className="px-4 py-3 text-right text-red-600">-{formatRupiah(s.totalPotongan)}</td>
                        <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatRupiah(s.gajiBersih)}</td>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => setShowPreview(s)}
                            className="p-1.5 rounded bg-gray-100 text-gray-600 hover:bg-gray-200">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {slipsForPeriode.length === 0 && (
                <div className="text-center py-8 text-gray-400 text-sm">
                  Belum ada slip. Klik "Generate Slip" untuk membuat.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal Preview Slip */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-5 h-5 text-primary-600" />
              <h2 className="font-semibold text-gray-900">Slip Gaji</h2>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-medium text-gray-900">{db.karyawan.find(k => k.id === showPreview.karyawanId)?.nama}</p>
              <p className="text-xs text-gray-400">{BULAN[periodeList.find(p => p.id === showPreview.payrollPeriodeId)?.bulan ?? 0]} {periodeList.find(p => p.id === showPreview.payrollPeriodeId)?.tahun}</p>
              <div className="border-t border-gray-100 pt-2 space-y-1.5">
                <div className="flex justify-between"><span className="text-gray-500">Gaji Pokok</span><span>{formatRupiah(showPreview.gajiPokok)}</span></div>
                {showPreview.komponen.map(k => {
                  const komp = db.komponenGaji.find(x => x.id === k.komponenGajiId)
                  return (
                    <div key={k.komponenGajiId} className="flex justify-between">
                      <span className={k.tipe === 'TUNJANGAN' ? 'text-green-600' : 'text-red-600'}>{komp?.nama}</span>
                      <span className={k.tipe === 'TUNJANGAN' ? 'text-green-600' : 'text-red-600'}>
                        {k.tipe === 'TUNJANGAN' ? '+' : '-'}{formatRupiah(k.nominal)}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="border-t border-gray-200 pt-2 flex justify-between font-bold">
                <span>Gaji Bersih</span>
                <span className="text-primary-600">{formatRupiah(showPreview.gajiBersih)}</span>
              </div>
            </div>
            <button onClick={() => setShowPreview(null)}
              className="w-full mt-4 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
