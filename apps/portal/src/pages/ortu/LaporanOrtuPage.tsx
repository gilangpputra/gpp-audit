import { useState, useMemo } from 'react'
import { db, formatRupiah } from '@shared/index'
import { useAuthOrtu } from '../../store/authOrtuStore'
import { Download, BarChart2 } from 'lucide-react'

export function LaporanOrtuPage() {
  const { session } = useAuthOrtu()
  const [activeSantriId] = useState(session!.akun.santriIds[0] ?? '')

  const santri = db.masterSantri.find(s => s.id === activeSantriId)
  const aktivSemester = db.tahunAjaran.flatMap(ta => ta.semesters).find(s => s.status === 'AKTIF')

  const absensiStats = useMemo(() => {
    const records = db.absensiRecord.filter(a => a.santriId === activeSantriId)
    const hadir = records.filter(r => r.status === 'HADIR').length
    const persen = records.length > 0 ? Math.round((hadir / records.length) * 100) : 0
    return { total: records.length, hadir, persen }
  }, [activeSantriId])

  const nilaiStats = useMemo(() => {
    const nilaiList = aktivSemester
      ? db.nilaiSantri.filter(n => n.santriId === activeSantriId && n.semesterId === aktivSemester.id)
      : []
    if (nilaiList.length === 0) return { avg: 0, items: [] }
    const items = nilaiList.map(n => {
      const mapel = db.mataPelajaran.find(m => m.id === n.mataPelajaranId)
      return { nama: mapel?.nama ?? n.mataPelajaranId, nilai: n.nilaiAkhir, kkm: mapel?.kkm ?? 70 }
    })
    const avg = Math.round(items.reduce((s, i) => s + i.nilai, 0) / items.length)
    return { avg, items }
  }, [activeSantriId, aktivSemester])

  const keuanganStats = useMemo(() => {
    const semua = db.tagihan.filter(t => t.santri_id === activeSantriId)
    const lunas = semua.filter(t => t.status === 'PAID' || t.status === 'WAIVED').reduce((s, t) => s + t.nominal, 0)
    const outstanding = semua.filter(t => t.status === 'UNPAID' || t.status === 'OVERDUE' || t.status === 'PARTIAL')
      .reduce((s, t) => s + (t.nominal - t.nominal_dibayar), 0)
    return { lunas, outstanding }
  }, [activeSantriId])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Laporan</h1>
          <p className="text-gray-500 text-sm">{santri?.nama_lengkap} · {santri?.kelas}</p>
        </div>
        <span title="Fitur unduh laporan tersedia setelah integrasi backend"
          className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-400 cursor-not-allowed select-none">
          <Download className="w-4 h-4" /> Unduh
          <span className="text-[10px] bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded">Demo</span>
        </span>
      </div>

      {/* Kehadiran */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-primary-600" /> Ringkasan Kehadiran
        </h3>
        <div className="flex items-center gap-4 mb-2">
          <span className="text-3xl font-bold text-primary-600">{absensiStats.persen}%</span>
          <div className="flex-1">
            <div className="w-full bg-gray-100 rounded-full h-3">
              <div className="bg-primary-600 h-3 rounded-full" style={{ width: `${absensiStats.persen}%` }} />
            </div>
            <p className="text-xs text-gray-500 mt-1">{absensiStats.hadir} hadir dari {absensiStats.total} pertemuan</p>
          </div>
        </div>
        {absensiStats.persen < 80 && (
          <p className="text-xs text-red-600 bg-red-50 rounded px-2 py-1">⚠️ Kehadiran di bawah 80% — mohon diperhatikan</p>
        )}
      </div>

      {/* Nilai */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-3">Nilai Rata-rata per Mapel</h3>
        {nilaiStats.items.length === 0 ? (
          <p className="text-gray-400 text-sm py-4 text-center">Nilai belum tersedia</p>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl font-bold text-gray-900">{nilaiStats.avg}</span>
              <span className="text-sm text-gray-500">rata-rata keseluruhan</span>
            </div>
            <div className="space-y-2">
              {nilaiStats.items.map(item => (
                <div key={item.nama} className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 w-28 shrink-0">{item.nama}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div className={`h-2 rounded-full ${item.nilai >= item.kkm ? 'bg-green-500' : 'bg-red-400'}`}
                      style={{ width: `${Math.min(item.nilai, 100)}%` }} />
                  </div>
                  <span className={`text-sm font-bold w-10 text-right ${item.nilai >= item.kkm ? 'text-green-600' : 'text-red-600'}`}>{item.nilai}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Keuangan */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-3">Ringkasan Keuangan</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <p className="text-sm text-green-700">Terlunasi</p>
            <p className="text-lg font-bold text-green-700">{formatRupiah(keuanganStats.lunas)}</p>
          </div>
          <div className={`rounded-lg p-3 text-center ${keuanganStats.outstanding > 0 ? 'bg-red-50' : 'bg-gray-50'}`}>
            <p className={`text-sm ${keuanganStats.outstanding > 0 ? 'text-red-700' : 'text-gray-500'}`}>Outstanding</p>
            <p className={`text-lg font-bold ${keuanganStats.outstanding > 0 ? 'text-red-700' : 'text-gray-600'}`}>
              {formatRupiah(keuanganStats.outstanding)}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
