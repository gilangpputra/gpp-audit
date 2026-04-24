import { useState, useEffect } from 'react'
import { CheckCircle, RefreshCw, Info, Link } from 'lucide-react'
import { db, formatRupiah, persistDb } from '@shared/index'

const TOLERANCE = 1000 // ±Rp 1.000

export function MatchingPage() {
  const [matched, setMatched]   = useState<Set<string>>(new Set())
  const [animating, setAnimating] = useState<string | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [manualSelect, setManualSelect] = useState<Record<string, string>>({})

  const mutasi   = db.mutasiBankDummy
  const unmatched = mutasi.filter(m => !matched.has(m.id) && m.matchStatus !== 'exception')

  // Auto-match: nominal ±1000 tolerance
  function runAutoMatch() {
    setIsRunning(true)
    const toMatch = mutasi.filter(m => m.matchStatus === 'matched' && !matched.has(m.id))
    let i = 0
    function step() {
      if (i >= toMatch.length) { setIsRunning(false); return }
      const m = toMatch[i]
      setAnimating(m.id)
      setTimeout(() => {
        setMatched(prev => new Set([...prev, m.id]))
        setAnimating(null)
        i++
        setTimeout(step, 150)
      }, 300)
    }
    step()
  }

  useEffect(() => {
    // Pre-match already matched ones on mount
    const prematched = new Set<string>(mutasi.filter(m => m.matchStatus === 'matched').map(m => m.id))
    setMatched(prematched)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleManualMatch(mutasiId: string, pembayaranId: string) {
    if (!pembayaranId) return
    setManualSelect(prev => ({ ...prev, [mutasiId]: pembayaranId }))
    setMatched(prev => new Set([...prev, mutasiId]))
    const entry = db.mutasiBankDummy.find(m => m.id === mutasiId)
    if (entry) {
      entry.matchStatus = 'matched'
      entry.matchedToId = pembayaranId
      persistDb()
    }
  }

  const totalMutasi   = mutasi.length
  const totalMatched  = matched.size
  const totalException = mutasi.filter(m => m.matchStatus === 'exception').length
  const pctDone = totalMutasi > 0 ? Math.round((totalMatched / totalMutasi) * 100) : 0

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Matching Otomatis</h2>
          <p className="text-xs text-gray-500 mt-0.5">Cocokkan mutasi bank dengan transaksi sistem (toleransi ±Rp 1.000)</p>
        </div>
        <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-medium flex items-center gap-1">
          <Info className="w-3 h-3" /> Demo
        </span>
      </div>

      {/* Progress bar */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex gap-4 text-sm">
            <span className="text-green-700 font-semibold">{totalMatched} cocok</span>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600">{totalMutasi} total</span>
            <span className="text-red-500">{totalException} exception</span>
          </div>
          <span className="text-primary-700 font-bold text-sm">{pctDone}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div className="bg-primary-500 h-2 rounded-full transition-all duration-500" style={{ width: `${pctDone}%` }} />
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={runAutoMatch} disabled={isRunning}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50">
            <RefreshCw className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
            {isRunning ? 'Mencocokkan...' : 'Jalankan Auto-Match'}
          </button>
        </div>
      </div>

      {/* Split view */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Mutasi bank */}
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-700">Mutasi Bank ({mutasi.length})</p>
          </div>
          <div className="divide-y divide-gray-100">
            {mutasi.map(m => {
              const isMatched   = matched.has(m.id)
              const isAnimating = animating === m.id
              const isException = m.matchStatus === 'exception'
              return (
                <div key={m.id}
                  className={`px-4 py-3 transition-colors
                    ${isAnimating ? 'bg-primary-50 animate-pulse' :
                      isMatched   ? 'bg-green-50/40' :
                      isException ? 'bg-red-50/40' : 'hover:bg-gray-50'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">{m.deskripsi}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{m.tanggal} · {m.bankKode}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-semibold tabular-nums ${m.tipe === 'Kredit' ? 'text-green-700' : 'text-red-600'}`}>
                        {m.tipe === 'Kredit' ? '+' : '-'}{formatRupiah(m.nominal)}
                      </p>
                      {isMatched && !isException && <CheckCircle className="w-4 h-4 text-green-500 ml-auto mt-1" />}
                      {isException && <span className="text-xs text-red-500 font-medium">Exception</span>}
                    </div>
                  </div>
                  {/* Manual match for unmatched */}
                  {!isMatched && !isException && (
                    <div className="mt-2 flex items-center gap-2">
                      <Link className="w-3 h-3 text-gray-400 shrink-0" />
                      <select className="text-xs border border-gray-200 rounded-lg px-2 py-1 flex-1 focus:outline-none"
                        value={manualSelect[m.id] ?? ''}
                        onChange={e => handleManualMatch(m.id, e.target.value)}>
                        <option value="">-- Pilih transaksi manual --</option>
                        {db.pembayaran.slice(-10).map(p => {
                          const diff = Math.abs(p.nominal - m.nominal)
                          return (
                            <option key={p.id} value={p.id}>
                              {p.created_at.slice(0,10)} · {formatRupiah(p.nominal)}
                              {diff <= TOLERANCE ? ' ✓' : ''}
                            </option>
                          )
                        })}
                      </select>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Transaksi sistem */}
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-700">Transaksi Sistem (10 terbaru)</p>
          </div>
          <div className="divide-y divide-gray-100">
            {db.pembayaran.slice(-10).map(p => {
              const isUsed = mutasi.some(m => m.matchedToId === p.id && matched.has(m.id))
              const isManual = Object.values(manualSelect).includes(p.id)
              return (
                <div key={p.id} className={`px-4 py-3 ${isUsed || isManual ? 'bg-green-50/40' : 'hover:bg-gray-50'}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-800">{p.referensi ?? p.id}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{p.created_at.slice(0,10)} · {p.metode}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-green-700 tabular-nums">{formatRupiah(p.nominal)}</p>
                      {(isUsed || isManual) && <CheckCircle className="w-4 h-4 text-green-500 ml-auto mt-1" />}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Unmatched summary */}
      {unmatched.length > 0 && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm text-amber-700">
          {unmatched.length} mutasi belum dicocokkan.
          Gunakan manual match di atas atau lanjut ke halaman <strong>Selisih & Penyesuaian</strong>.
        </div>
      )}
    </div>
  )
}
