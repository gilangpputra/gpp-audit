import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { useAuthOrtu } from '../../store/authOrtuStore'
import { FileText, Download } from 'lucide-react'

const HARI: Record<string, string> = {
  SENIN: 'Senin', SELASA: 'Selasa', RABU: 'Rabu',
  KAMIS: 'Kamis', JUMAT: 'Jumat', SABTU: 'Sabtu',
}

export function AkademikOrtuPage() {
  const { session } = useAuthOrtu()
  const [activeSantriId] = useState(session!.akun.santriIds[0] ?? '')
  const [activeTab, setActiveTab] = useState<'jadwal' | 'nilai' | 'absensi' | 'rapor'>('nilai')

  const santri = db.masterSantri.find(s => s.id === activeSantriId)
  const kelas = santri ? db.kelas.find(k => k.nama === santri.kelas) : null
  const aktivSemester = db.tahunAjaran
    .flatMap(ta => ta.semesters).find(s => s.status === 'AKTIF')

  const jadwal = useMemo(() => {
    if (!kelas || !aktivSemester) return []
    return db.slotJadwal.filter(s => s.kelasId === kelas.id && s.semesterId === aktivSemester.id && s.isActive)
  }, [kelas, aktivSemester])

  const nilaiList = useMemo(() =>
    activeSantriId && aktivSemester
      ? db.nilaiSantri.filter(n => n.santriId === activeSantriId && n.semesterId === aktivSemester.id)
      : [], [activeSantriId, aktivSemester])

  const absensiStats = useMemo(() => {
    const records = db.absensiRecord.filter(a => a.santriId === activeSantriId)
    const hadir = records.filter(r => r.status === 'HADIR').length
    const sakit = records.filter(r => r.status === 'SAKIT').length
    const izin = records.filter(r => r.status === 'IZIN').length
    const alpha = records.filter(r => r.status === 'ALPHA').length
    const persen = records.length > 0 ? Math.round((hadir / records.length) * 100) : 0
    return { total: records.length, hadir, sakit, izin, alpha, persen }
  }, [activeSantriId])

  const raporList = db.statusRaporSantri.filter(r => r.santriId === activeSantriId)

  const jadwalPerHari = useMemo(() => {
    const map: Record<string, typeof jadwal> = {}
    jadwal.forEach(s => {
      if (!map[s.hari]) map[s.hari] = []
      map[s.hari].push(s)
    })
    return map
  }, [jadwal])

  function getMapelNama(assignId: string) {
    const assign = db.pengajaranAssignment.find(a => a.id === assignId)
    if (!assign) return '?'
    return db.mataPelajaran.find(m => m.id === assign.mataPelajaranId)?.nama ?? '?'
  }

  function getMapelNamaById(mapelId: string) {
    return db.mataPelajaran.find(m => m.id === mapelId)?.nama ?? mapelId
  }

  function getMapelKkm(mapelId: string) {
    return db.mataPelajaran.find(m => m.id === mapelId)?.kkm ?? 70
  }

  const STATUS_RAPOR: Record<string, string> = {
    BELUM_GENERATE: 'bg-gray-100 text-gray-500',
    DRAFT: 'bg-yellow-100 text-yellow-700',
    SIAP: 'bg-green-100 text-green-700',
    DIBLOKIR: 'bg-red-100 text-red-700',
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Akademik</h1>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit flex-wrap">
        {(['jadwal', 'nilai', 'absensi', 'rapor'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-colors ${activeTab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'jadwal' && (
        <div className="space-y-4">
          {Object.keys(HARI).map(hari => {
            const slots = (jadwalPerHari[hari] ?? []).sort((a, b) => a.jamKe - b.jamKe)
            if (slots.length === 0) return null
            return (
              <div key={hari} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 font-semibold text-gray-700 text-sm">{HARI[hari]}</div>
                <div className="divide-y divide-gray-100">
                  {slots.map(s => (
                    <div key={s.id} className="px-4 py-2 flex items-center justify-between text-sm">
                      <span className="text-gray-500">{s.jamMulai} - {s.jamSelesai}</span>
                      <span className="font-medium text-gray-900">{getMapelNama(s.pengajaranAssignmentId)}</span>
                      <span className="text-gray-400 text-xs">{s.ruangan ?? '-'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
          {jadwal.length === 0 && <p className="text-center text-gray-400 py-8">Jadwal belum tersedia</p>}
        </div>
      )}

      {activeTab === 'nilai' && (
        <div className="space-y-3">
          {nilaiList.map(n => {
            const kkm = getMapelKkm(n.mataPelajaranId)
            const isLulus = n.nilaiAkhir >= kkm
            return (
              <div key={n.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-gray-900">{getMapelNamaById(n.mataPelajaranId)}</p>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isLulus ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {n.nilaiAkhir}
                    </span>
                    <span className="text-xs text-gray-500">KKM: {kkm}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-1">{n.nilaiHuruf} · {n.predikat}</p>
              </div>
            )
          })}
          {nilaiList.length === 0 && <p className="text-center text-gray-400 py-8">Nilai belum tersedia</p>}
        </div>
      )}

      {activeTab === 'absensi' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Rekap Kehadiran Semester Ini</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary-600">{absensiStats.persen}%</p>
                <p className="text-xs text-gray-500">Kehadiran</p>
              </div>
              <div className="flex-1 bg-gray-100 rounded-full h-3">
                <div className="bg-primary-600 h-3 rounded-full" style={{ width: `${absensiStats.persen}%` }} />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: 'Hadir', value: absensiStats.hadir, color: 'text-green-600' },
                { label: 'Sakit', value: absensiStats.sakit, color: 'text-blue-600' },
                { label: 'Izin', value: absensiStats.izin, color: 'text-yellow-600' },
                { label: 'Alpha', value: absensiStats.alpha, color: 'text-red-600' },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rapor' && (
        <div className="space-y-3">
          {raporList.map(r => {
            const sem = db.tahunAjaran.flatMap(ta => ta.semesters).find(s => s.id === r.semesterId)
            return (
              <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">Rapor {sem?.nama ?? r.semesterId}</p>
                    <p className="text-xs text-gray-500">{r.kelasId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_RAPOR[r.status]}`}>{r.status}</span>
                  {r.status === 'SIAP' && (
                    <span title="Fitur unduh rapor tersedia setelah integrasi backend"
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-400 rounded-lg text-xs font-medium cursor-not-allowed select-none">
                      <Download className="w-3.5 h-3.5" /> Unduh
                      <span className="text-[10px] bg-gray-200 text-gray-500 px-1 rounded">Demo</span>
                    </span>
                  )}
                </div>
              </div>
            )
          })}
          {raporList.length === 0 && <p className="text-center text-gray-400 py-8">Rapor belum tersedia</p>}
        </div>
      )}
    </div>
  )
}
