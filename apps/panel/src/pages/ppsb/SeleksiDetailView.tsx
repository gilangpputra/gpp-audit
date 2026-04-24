import { useState, useEffect } from 'react'
import { ChevronLeft, Loader2, Check, AlertCircle, Trophy, Save, Calendar } from 'lucide-react'
import {
  listPendaftaran, listKomponenUjian, getPendaftaran, submitNilai,
} from '../../lib/ppsbApi'
import type { PendaftaranListItem, KomponenUjianItem, PendaftaranDetail, GelombangItem } from '../../lib/ppsbApi'

interface Props {
  gelombangId: string
  gelombangNama: string
  gelombang: GelombangItem
  onBack: () => void
}

type CellStatus = 'idle' | 'saving' | 'saved' | 'error'
type TabKey = 'input' | 'ranking'

const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-500',
  BUKA:  'bg-green-100 text-green-700',
  TUTUP: 'bg-red-50 text-red-600',
}
const STATUS_LABEL: Record<string, string> = { DRAFT: 'Draft', BUKA: 'Buka', TUTUP: 'Tutup' }

export function SeleksiDetailView({ gelombangId, gelombangNama, gelombang, onBack }: Props) {
  const [tab, setTab] = useState<TabKey>('input')
  const [rows, setRows] = useState<PendaftaranListItem[]>([])
  const [komponens, setKomponens] = useState<KomponenUjianItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [cellValues, setCellValues] = useState<Record<string, string>>({})
  const [cellStatus, setCellStatus] = useState<Record<string, CellStatus>>({})
  const [cellError, setCellErrorMap] = useState<Record<string, string>>({})
  const [rowDetail, setRowDetail] = useState<Record<string, PendaftaranDetail>>({})
  const [rowSaving, setRowSaving] = useState<Record<string, boolean>>({})
  const [savingAll, setSavingAll] = useState(false)
  const [saveAllProgress, setSaveAllProgress] = useState<{ done: number; total: number } | null>(null)

  useEffect(() => {
    setLoading(true)
    setError('')
    Promise.all([
      listPendaftaran({ gelombang_id: gelombangId }),
      listKomponenUjian(gelombangId),
    ])
      .then(([pendRes, kompRes]) => {
        setRows(pendRes.data)
        setKomponens(kompRes.data.filter(k => k.isActive))

        // Auto-load all details in background (pre-fill existing scores)
        Promise.allSettled(pendRes.data.map(async r => {
          try {
            const res = await getPendaftaran(r.id)
            const detail = res.data
            setRowDetail(s => ({ ...s, [r.id]: detail }))
            const nilaiArr = detail.hasilUjian?.[0]?.nilaiPerKomponen
            if (Array.isArray(nilaiArr)) {
              setCellValues(prev => {
                const next = { ...prev }
                for (const entry of nilaiArr as Array<{ komponenId: string; nilai: number }>) {
                  const key = `${r.id}:${entry.komponenId}`
                  if (!(key in next)) next[key] = String(entry.nilai)
                }
                return next
              })
            }
          } catch {
            // silently ignore per-row fetch errors
          }
        }))
      })
      .catch(e => setError(e instanceof Error ? e.message : 'Gagal memuat'))
      .finally(() => setLoading(false))
  }, [gelombangId])

  async function handleSaveNilai(pendId: string, kompId: string, rawVal: string) {
    const nilai = parseFloat(rawVal)
    if (isNaN(nilai) || rawVal.trim() === '') return
    const key = `${pendId}:${kompId}`
    setCellStatus(s => ({ ...s, [key]: 'saving' }))
    try {
      await submitNilai({ pendaftaranId: pendId, komponenId: kompId, nilai: Math.min(100, Math.max(0, nilai)) })
      setCellStatus(s => ({ ...s, [key]: 'saved' }))
      setTimeout(() => setCellStatus(s => ({ ...s, [key]: 'idle' })), 3000)
    } catch (e) {
      setCellStatus(s => ({ ...s, [key]: 'error' }))
      setCellErrorMap(s => ({ ...s, [key]: e instanceof Error ? e.message : 'Gagal' }))
    }
  }

  async function handleSaveAll() {
    setSavingAll(true)
    const showProgress = rows.length > 100
    if (showProgress) setSaveAllProgress({ done: 0, total: rows.length })
    let done = 0
    await Promise.allSettled(rows.map(async r => {
      await handleSaveRow(r.id)
      done++
      if (showProgress) setSaveAllProgress({ done, total: rows.length })
    }))
    setSavingAll(false)
    if (showProgress) setTimeout(() => setSaveAllProgress(null), 1200)
  }

  async function handleSaveRow(pendId: string) {
    setRowSaving(s => ({ ...s, [pendId]: true }))
    await Promise.allSettled(
      activeKomponens
        .filter(k => (cellValues[`${pendId}:${k.id}`] ?? '').trim() !== '')
        .map(k => handleSaveNilai(pendId, k.id, cellValues[`${pendId}:${k.id}`]))
    )
    setRowSaving(s => ({ ...s, [pendId]: false }))
  }

  const activeKomponens = komponens.filter(k => k.isActive)

  function computeWeighted(pendId: string): number | null {
    let totalScore = 0
    let hasAnyValue = false
    activeKomponens.forEach(k => {
      const val = cellValues[`${pendId}:${k.id}`]
      if (val !== undefined && val.trim() !== '') {
        const n = parseFloat(val)
        if (!isNaN(n)) {
          totalScore += n * (k.bobot / 100)
          hasAnyValue = true
        }
      }
    })
    return hasAnyValue ? Math.round(totalScore * 10) / 10 : null
  }

  // Stats derived from loaded details
  const sudahDinilai = rows.filter(r => {
    const arr = rowDetail[r.id]?.hasilUjian?.[0]?.nilaiPerKomponen
    return Array.isArray(arr) && arr.length > 0
  }).length
  const belumDinilai = rows.length - sudahDinilai
  const pct = rows.length > 0 ? Math.round(sudahDinilai / rows.length * 100) : 0

  // Aggregate stats for second card row
  const allWeighted = rows
    .map(r => computeWeighted(r.id))
    .filter((w): w is number => w !== null)
  const totalBaik      = allWeighted.filter(w => w >= 75).length
  const totalMenengah  = allWeighted.filter(w => w >= 60 && w < 75).length
  const totalKurang    = allWeighted.filter(w => w < 60).length
  const avgNilai       = allWeighted.length > 0
    ? Math.round(allWeighted.reduce((a, b) => a + b, 0) / allWeighted.length * 10) / 10
    : null

  // Ranking from all rows (rowDetail may still be loading for some)
  const rankingRows = rows
    .map(r => {
      const detail = rowDetail[r.id]
      if (!detail) return { row: r, weighted: null, kelulusan: null, loading: true }
      const nilaiArr = Array.isArray(detail.hasilUjian?.[0]?.nilaiPerKomponen)
        ? (detail.hasilUjian[0].nilaiPerKomponen as Array<{ komponenId: string; nilai: number }>)
        : []
      const nilaiByKompId = Object.fromEntries(nilaiArr.map(e => [e.komponenId, e.nilai]))
      let totalScore = 0
      let totalBobot = 0
      activeKomponens.forEach(k => {
        const key = `${r.id}:${k.id}`
        const raw = cellValues[key] ?? (nilaiByKompId[k.id] !== undefined ? String(nilaiByKompId[k.id]) : undefined)
        const n = raw !== undefined ? parseFloat(raw) : NaN
        if (!isNaN(n)) {
          totalScore += n * (k.bobot / 100)
          totalBobot += k.bobot
        }
      })
      const weighted = r.nilaiTotal !== undefined && r.nilaiTotal !== null
        ? parseFloat(r.nilaiTotal)
        : (totalBobot > 0 ? Math.round(totalScore * 10) / 10 : null)
      return { row: r, weighted, kelulusan: detail.kelulusan?.status ?? null, loading: false }
    })
    .sort((a, b) => {
      if (a.weighted === null && b.weighted === null) return 0
      if (a.weighted === null) return 1
      if (b.weighted === null) return -1
      return b.weighted - a.weighted
    })

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 gap-2 text-gray-400 text-sm">
        <Loader2 className="w-4 h-4 animate-spin" /> Memuat data...
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col gap-4">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary-600" />
              Seleksi & Nilai
            </h1>
            <p className="text-[10px] text-gray-500 mt-0.5 font-bold uppercase tracking-wider">
              PILIH GELOMBANG UNTUK INPUT NILAI DAN LIHAT RANKING · {gelombangNama}
            </p>
          </div>
        </div>

        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-primary-600 transition-colors bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm"
        >
          <ChevronLeft className="w-4 h-4" /> Kembali
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 space-y-6">

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2">{error}</div>
      )}

      {/* Info cards — row 1: penilaian progress */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-500 rounded-xl px-4 py-3">
          <p className="text-xs text-green-100 mb-0.5">Sudah Dinilai</p>
          <p className="text-2xl font-bold text-white">{sudahDinilai}</p>
        </div>
        <div className="bg-amber-500 rounded-xl px-4 py-3">
          <p className="text-xs text-amber-100 mb-0.5">Belum Dinilai</p>
          <p className="text-2xl font-bold text-white">{belumDinilai}</p>
        </div>
        <div className="bg-primary-600 rounded-xl px-4 py-3">
          <p className="text-xs text-primary-100 mb-0.5">Progress</p>
          <p className="text-2xl font-bold text-white">{pct}%</p>
        </div>
      </div>

      {/* Info cards — row 2: nilai distribution */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3">
          <p className="text-xs text-green-600 mb-0.5">Baik (≥75)</p>
          <p className="text-xl font-bold text-green-700">{totalBaik}</p>
        </div>
        <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
          <p className="text-xs text-amber-600 mb-0.5">Menengah (≥60)</p>
          <p className="text-xl font-bold text-amber-700">{totalMenengah}</p>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <p className="text-xs text-red-500 mb-0.5">Kurang (&lt;60)</p>
          <p className="text-xl font-bold text-red-600">{totalKurang}</p>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
          <p className="text-xs text-gray-500 mb-0.5">Rata-rata Nilai</p>
          <p className={`text-xl font-bold ${
            avgNilai === null ? 'text-gray-300' :
            avgNilai >= 75 ? 'text-green-600' :
            avgNilai >= 60 ? 'text-amber-600' :
            'text-red-500'
          }`}>
            {avgNilai !== null ? avgNilai : '—'}
          </p>
        </div>
      </div>

      {/* Underline tabs */}
      <div className="flex border-b border-gray-200">
        {(['input', 'ranking'] as TabKey[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'input' ? 'Input Nilai' : 'Ranking'}
          </button>
        ))}
      </div>

      {/* Input Nilai Tab */}
      {tab === 'input' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {activeKomponens.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-amber-600 font-medium text-sm">Belum ada komponen ujian aktif untuk gelombang ini.</p>
              <p className="text-gray-400 text-xs mt-1">Tambahkan komponen ujian di menu Data Pendukung → Komponen Ujian.</p>
            </div>
          ) : rows.length === 0 ? (
            <div className="px-6 py-10 text-center text-gray-400 text-sm">
              Belum ada peserta untuk gelombang ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left text-xs text-gray-500 font-medium px-3 py-3 min-w-[130px]">No. Pendaftaran</th>
                    <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 min-w-[160px]">Nama</th>
                    <th className="text-left text-xs text-gray-500 font-medium px-3 py-3 min-w-[140px]">Asal Sekolah</th>
                    {activeKomponens.map(k => (
                      <th key={k.id} className="text-center text-xs text-gray-500 font-medium px-3 py-3 min-w-[110px]">
                        {k.nama}
                        <span className="block text-[10px] font-normal text-gray-400">{k.bobot}%</span>
                      </th>
                    ))}
                    <th className="text-center text-xs text-gray-500 font-medium px-3 py-3 min-w-[90px]">Total</th>
                    <th className="text-center text-xs text-gray-500 font-medium px-3 py-3 min-w-[110px]">Status</th>
                    <th className="px-4 py-3 min-w-[120px] text-right">
                      <button
                        onClick={handleSaveAll}
                        disabled={savingAll || rows.length === 0}
                        className="flex items-center gap-1.5 text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors ml-auto"
                      >
                        {savingAll ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                        Simpan Semua
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {rows.map(r => {
                    const total = computeWeighted(r.id)
                    const statusNilai = total === null ? null : total >= 75 ? 'lulus' : total >= 60 ? 'menengah' : 'kurang'
                    return (
                    <tr key={r.id} className="hover:bg-gray-50/50">
                      <td className="px-3 py-3">
                        <p className="text-xs text-gray-500 font-mono">{r.nomorPendaftaran ?? r.id.slice(0, 8)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 text-sm">{r.namaCalonSantri ?? '—'}</p>
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-xs text-gray-500">{r.asalSekolah ?? '—'}</p>
                      </td>
                      {activeKomponens.map(k => {
                        const key = `${r.id}:${k.id}`
                        const status = cellStatus[key] ?? 'idle'
                        return (
                          <td key={k.id} className="px-3 py-3">
                            <div className="relative">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={cellValues[key] ?? ''}
                                onChange={e => setCellValues(s => ({ ...s, [key]: e.target.value }))}
                                onBlur={e => handleSaveNilai(r.id, k.id, e.target.value)}
                                placeholder="0–100"
                                className={`w-full border rounded-lg px-2.5 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-400 transition-colors ${
                                  status === 'error' ? 'border-red-300 bg-red-50' :
                                  status === 'saved' ? 'border-green-300 bg-green-50' :
                                  'border-gray-200'
                                }`}
                              />
                              {status === 'saving' && (
                                <Loader2 className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 animate-spin text-gray-400" />
                              )}
                              {status === 'saved' && (
                                <Check className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-green-500" />
                              )}
                              {status === 'error' && (
                                <span title={cellError[key]}>
                                  <AlertCircle className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-red-500" />
                                </span>
                              )}
                            </div>
                          </td>
                        )
                      })}
                      {/* Total Nilai */}
                      <td className="px-3 py-3 text-center">
                        <span className={`text-sm font-bold ${
                          total === null ? 'text-gray-300' :
                          total >= 75 ? 'text-green-600' :
                          total >= 60 ? 'text-amber-600' :
                          'text-red-500'
                        }`}>
                          {total !== null ? total : '—'}
                        </span>
                      </td>
                      {/* Status Penilaian */}
                      <td className="px-3 py-3 text-center">
                        {statusNilai === null ? (
                          <span className="text-xs text-gray-300">—</span>
                        ) : statusNilai === 'lulus' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                            Baik
                          </span>
                        ) : statusNilai === 'menengah' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                            Menengah
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                            Kurang
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleSaveRow(r.id)}
                          disabled={rowSaving[r.id]}
                          className="flex items-center gap-1.5 text-xs bg-primary-600 text-white px-3 py-1.5 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors ml-auto"
                        >
                          {rowSaving[r.id]
                            ? <Loader2 className="w-3 h-3 animate-spin" />
                            : <Save className="w-3 h-3" />}
                          Simpan
                        </button>
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Ranking Tab */}
      {tab === 'ranking' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {rows.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Trophy className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">Belum ada peserta untuk gelombang ini.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 w-10">#</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Peserta</th>
                  {activeKomponens.map(k => (
                    <th key={k.id} className="text-center text-xs text-gray-500 font-medium px-3 py-3 hidden md:table-cell">
                      {k.nama}
                    </th>
                  ))}
                  <th className="text-center text-xs text-gray-500 font-medium px-3 py-3">Nilai Akhir</th>
                  <th className="text-center text-xs text-gray-500 font-medium px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rankingRows.map(({ row, weighted, kelulusan, loading: rowLoading }, idx) => (
                  <tr key={row.id} className={idx === 0 && weighted !== null ? 'bg-amber-50/40' : 'hover:bg-gray-50'}>
                    <td className="px-4 py-3 text-sm">
                      {weighted !== null
                        ? (idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`)
                        : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{row.namaCalonSantri ?? '—'}</p>
                      <p className="text-xs text-gray-400">{row.nomorPendaftaran ?? row.id.slice(0, 8)}</p>
                    </td>
                    {activeKomponens.map(k => {
                      const val = cellValues[`${row.id}:${k.id}`]
                      return (
                        <td key={k.id} className="px-3 py-3 text-center text-gray-600 hidden md:table-cell">
                          {rowLoading
                            ? <Loader2 className="w-3 h-3 animate-spin text-gray-300 mx-auto" />
                            : (val ?? '—')}
                        </td>
                      )
                    })}
                    <td className="px-3 py-3 text-center">
                      {rowLoading
                        ? <Loader2 className="w-3 h-3 animate-spin text-gray-300 mx-auto" />
                        : <span className={`font-bold ${
                            weighted === null ? 'text-gray-300' :
                            weighted >= 75 ? 'text-green-600' :
                            weighted >= 60 ? 'text-amber-600' :
                            'text-red-500'
                          }`}>{weighted !== null ? weighted : '—'}</span>}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {rowLoading ? (
                        <Loader2 className="w-3 h-3 animate-spin text-gray-300 mx-auto" />
                      ) : weighted === null ? (
                        <span className="text-xs text-gray-300">—</span>
                      ) : weighted >= 75 ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-green-700 bg-green-50 px-2 py-0.5 rounded-lg border border-green-100 uppercase">Baik</span>
                      ) : weighted >= 60 ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100 uppercase">Menengah</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-lg border border-red-100 uppercase">Kurang</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>

    {/* Save All progress modal — shown only when rows > 100 */}
    {saveAllProgress && (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-green-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-gray-900 text-sm">Menyimpan semua nilai…</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {saveAllProgress.done} / {saveAllProgress.total} peserta selesai
              </p>
            </div>
          </div>
          {/* Progress bar */}
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all duration-200"
              style={{ width: `${Math.round((saveAllProgress.done / saveAllProgress.total) * 100)}%` }}
            />
          </div>
          <p className="text-right text-xs font-medium text-gray-500">
            {Math.round((saveAllProgress.done / saveAllProgress.total) * 100)}%
          </p>
        </div>
      </div>
    )}
    </div>
  )
}
