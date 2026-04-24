import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { Send, CheckCircle, Clock, Info } from 'lucide-react'
import type { SinkronisasiNilaiSikap } from '@shared/types'

function hitungNilaiSikap(poinNet: number): { nilaiSikap: number; predikat: 'A' | 'B' | 'C' | 'D' } {
  // Skala: poinNet >= 50 → 100, poinNet = 0 → 70, poinNet <= -50 → 40
  const nilaiSikap = Math.max(40, Math.min(100, 70 + poinNet))
  const predikat: 'A' | 'B' | 'C' | 'D' = nilaiSikap >= 90 ? 'A' : nilaiSikap >= 80 ? 'B' : nilaiSikap >= 70 ? 'C' : 'D'
  return { nilaiSikap, predikat }
}

export function SinkronisasiNilaiSikapPage() {
  const { getSinkronisasiByAsrama, kirimNilaiSikapKeAkademik, getPoinNetBySantri } = useBoardingStore()
  const [filterAsrama, setFilterAsrama] = useState(db.asrama[0]?.id ?? '')
  const [semester, setSemester] = useState('Genap')
  const [tahunAjaran, setTahunAjaran] = useState('2025/2026')
  const [catatan, setCatatan] = useState<Record<string, string>>({})
  const [, forceUpdate] = useState(0)

  const sinkList = getSinkronisasiByAsrama(filterAsrama)
  const santriAsrama = db.alokasiKamar
    .filter(a => a.asramaId === filterAsrama && a.status === 'AKTIF')
    .map(a => db.masterSantri.find(s => s.id === a.santriId))
    .filter(Boolean)

  function getSinkStatus(santriId: string): SinkronisasiNilaiSikap | undefined {
    return sinkList.find(s => s.santriId === santriId && s.semester === semester && s.tahunAjaran === tahunAjaran)
  }

  function handleKirim(santriId: string) {
    const poinPelanggaran = db.catatanPelanggaran
      .filter(p => p.santriId === santriId && p.statusSanksi !== 'DIBATALKAN')
      .reduce((s, p) => s + p.poin, 0)
    const poinReward = db.catatanReward
      .filter(r => r.santriId === santriId)
      .reduce((s, r) => s + r.poin, 0)
    const poinNet = getPoinNetBySantri(santriId)
    const { nilaiSikap, predikat } = hitungNilaiSikap(poinNet)
    kirimNilaiSikapKeAkademik({
      asramaId: filterAsrama, santriId, semester, tahunAjaran,
      poinPelanggaran, poinReward, poinNet, nilaiSikap, predikat,
      catatan: catatan[santriId] || undefined,
      dikirimOleh: 'staf-013', status: 'DIKIRIM',
    })
    forceUpdate(n => n + 1)
  }

  function handleKirimSemua() {
    for (const s of santriAsrama) {
      if (s) handleKirim(s.id)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Sinkronisasi Nilai Sikap</h1>
        <p className="text-sm text-gray-500">Kirim data poin disiplin santri sebagai nilai sikap ke modul Akademik</p>
        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded mt-1 inline-block">
          [DEPENDENCY: D4 Akademik] — Data tersimpan di boarding, integrasi penuh setelah API tersedia
        </span>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-800 space-y-0.5">
          <p className="font-medium">Formula Nilai Sikap</p>
          <p>Poin Net = Total Reward − Total Pelanggaran</p>
          <p>Nilai Sikap = 70 + Poin Net (range 40–100) | A ≥ 90 | B ≥ 80 | C ≥ 70 | D &lt; 70</p>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-600">Asrama:</label>
          <select value={filterAsrama} onChange={e => setFilterAsrama(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
            {db.asrama.filter(a => a.isAktif).map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-600">Semester:</label>
          <select value={semester} onChange={e => setSemester(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
            <option>Ganjil</option>
            <option>Genap</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-600">Tahun Ajaran:</label>
          <input value={tahunAjaran} onChange={e => setTahunAjaran(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm w-28" />
        </div>
        <button onClick={handleKirimSemua}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 ml-auto">
          <Send className="w-4 h-4" /> Kirim Semua
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-700">{santriAsrama.length} santri aktif</p>
        </div>
        <div className="divide-y divide-gray-50">
          {santriAsrama.length === 0 && <div className="px-4 py-8 text-center text-sm text-gray-400">Belum ada santri aktif di asrama ini</div>}
          {santriAsrama.map(s => {
            if (!s) return null
            const poinNet = getPoinNetBySantri(s.id)
            const { nilaiSikap, predikat } = hitungNilaiSikap(poinNet)
            const sudahDikirim = getSinkStatus(s.id)
            return (
              <div key={s.id} className="px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{s.nama_lengkap} — {s.kelas}</p>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
                      <span>Poin Net: <span className={poinNet >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>{poinNet >= 0 ? '+' : ''}{poinNet}</span></span>
                      <span>→ Nilai Sikap: <span className="font-medium text-gray-700">{nilaiSikap} ({predikat})</span></span>
                    </div>
                    {!sudahDikirim && (
                      <input value={catatan[s.id] ?? ''} onChange={e => setCatatan(c => ({ ...c, [s.id]: e.target.value }))}
                        className="mt-1.5 w-64 border border-gray-200 rounded px-2 py-1 text-xs placeholder-gray-400"
                        placeholder="Catatan tambahan (opsional)..." />
                    )}
                    {sudahDikirim && sudahDikirim.catatan && (
                      <p className="text-xs text-gray-400 mt-0.5 italic">"{sudahDikirim.catatan}"</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    {sudahDikirim ? (
                      <div className="flex items-center gap-1.5 text-xs text-green-600">
                        <CheckCircle className="w-4 h-4" />
                        <span className="font-medium">Dikirim</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Belum dikirim</span>
                      </div>
                    )}
                    <button onClick={() => handleKirim(s.id)}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                      <Send className="w-3 h-3" />
                      {sudahDikirim ? 'Kirim Ulang' : 'Kirim'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {sinkList.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-4 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-700">Riwayat Sinkronisasi — {semester} {tahunAjaran}</p>
          </div>
          <div className="divide-y divide-gray-50">
            {sinkList.filter(s => s.semester === semester && s.tahunAjaran === tahunAjaran).map(s => {
              const santri = db.masterSantri.find(x => x.id === s.santriId)
              return (
                <div key={s.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-800">{santri?.nama_lengkap}</p>
                    <p className="text-xs text-gray-500">Nilai: {s.nilaiSikap} ({s.predikat}) · Net: {s.poinNet >= 0 ? '+' : ''}{s.poinNet}</p>
                  </div>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{s.status}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
