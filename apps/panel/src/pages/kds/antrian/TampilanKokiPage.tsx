import { useEffect, useRef, useState } from 'react'
import { db } from '@shared/index'
import { useKDSStore } from '../../../store/kdsStore'
import { useAuthPanel } from '../../../store/authStore'

const LS_STASIUN_KEY = 'kds_selected_stasiun'

const WARNA: Record<string, string> = {
  PENDING: 'border-yellow-400 bg-yellow-50',
  COOKING: 'border-blue-400 bg-blue-50',
  READY:   'border-green-400 bg-green-50',
}
const BADGE: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  COOKING: 'bg-blue-100  text-blue-800',
  READY:   'bg-green-100 text-green-800',
}
const LABEL: Record<string, string> = {
  PENDING: 'Menunggu', COOKING: 'Dimasak', READY: 'Siap Diambil',
}

function minsAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
}
function jam(iso: string): string {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

// ── Web Audio API beep (no external files) ────────────────────────────────────
function playBeep(type: 'new' | 'late'): void {
  try {
    const ctx = new AudioContext()
    const beep = (freq: number, start: number, dur: number) => {
      const osc  = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start)
      gain.gain.setValueAtTime(0.3, ctx.currentTime + start)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur)
      osc.start(ctx.currentTime + start)
      osc.stop(ctx.currentTime + start + dur)
    }
    if (type === 'new') {
      beep(880, 0, 0.35)                  // 1× tinggi — order baru
    } else {
      beep(660, 0, 0.15); beep(660, 0.22, 0.15)  // 2× medium — order terlambat
    }
  } catch { /* AudioContext not supported */ }
}

const LS_SORT_KEY = 'kds_sort_order'

export function TampilanKokiPage() {
  const { mulaiMasak, selesaiMasak, completeOrder, refresh } = useKDSStore()
  const session  = useAuthPanel(s => s.session)
  const stafId   = session?.user.id ?? 'staf-001'
  const cfg      = db.konfigurasiKDS[0]
  const suaraAktif = cfg?.notifikasiSuara ?? true

  // ── G21: FIFO/LIFO sort order ───────────────────────────────────────────────
  const [sortOrder, setSortOrder] = useState<'FIFO' | 'LIFO'>(
    () => (localStorage.getItem(LS_SORT_KEY) as 'FIFO' | 'LIFO') ?? 'FIFO'
  )
  function toggleSort() {
    const next: 'FIFO' | 'LIFO' = sortOrder === 'FIFO' ? 'LIFO' : 'FIFO'
    setSortOrder(next)
    localStorage.setItem(LS_SORT_KEY, next)
  }

  // ── PATCH-01: per-station selector ──────────────────────────────────────────
  const stasiun = db.stasiunDapur.filter(s => s.isAktif)
  const [selectedId, setSelectedId] = useState<string>(
    () => localStorage.getItem(LS_STASIUN_KEY) ?? stasiun[0]?.id ?? ''
  )
  function pilihStasiun(id: string) {
    setSelectedId(id)
    localStorage.setItem(LS_STASIUN_KEY, id)
  }

  // ── PATCH-02: audio state via refs (avoid stale closure) ────────────────────
  const [isMuted, setIsMuted] = useState(false)
  const isMutedRef   = useRef(false)
  const prevCountRef = useRef(0)
  const alertedLate  = useRef<Set<string>>(new Set())
  useEffect(() => { isMutedRef.current = isMuted }, [isMuted])

  const [, setTick] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    timerRef.current = setInterval(() => {
      refresh()
      const allAktif = db.orderKDS.filter(o => ['PENDING', 'COOKING', 'READY'].includes(o.status))

      if (suaraAktif && !isMutedRef.current) {
        // Beep: order baru masuk
        if (allAktif.length > prevCountRef.current) playBeep('new')

        // Beep: order >15 mnt (sekali per order)
        allAktif.forEach(o => {
          if (['PENDING', 'COOKING'].includes(o.status) &&
              minsAgo(o.waktuMasuk) > 15 &&
              !alertedLate.current.has(o.id)) {
            alertedLate.current.add(o.id)
            playBeep('late')
          }
        })
      }
      prevCountRef.current = allAktif.length
      setTick(t => t + 1)
    }, 10000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [refresh, suaraAktif])

  const aktif = db.orderKDS
    .filter(o =>
      ['PENDING', 'COOKING', 'READY'].includes(o.status) &&
      (selectedId ? o.stasiunDapurId === selectedId : true)
    )
    .sort((a, b) => {
      const diff = new Date(a.waktuMasuk).getTime() - new Date(b.waktuMasuk).getTime()
      return sortOrder === 'FIFO' ? diff : -diff
    })
  const selectedStasiun = stasiun.find(s => s.id === selectedId)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-lg font-bold text-gray-900">Tampilan Koki</h2>
          {/* PATCH-01: chip selector stasiun */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {stasiun.map(s => (
              <button key={s.id} onClick={() => pilihStasiun(s.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  selectedId === s.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}>
                {s.nama}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          {/* G21: FIFO/LIFO sort chip */}
          <button onClick={toggleSort}
            title={sortOrder === 'FIFO' ? 'Urutan: Pertama masuk, pertama diproses — klik untuk LIFO' : 'Urutan: Terakhir masuk, pertama diproses — klik untuk FIFO'}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium border transition-colors ${
              sortOrder === 'FIFO'
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}>
            {sortOrder === 'FIFO' ? '↑ FIFO' : '↓ LIFO'}
          </button>
          {/* PATCH-02: mute/unmute button */}
          {suaraAktif && (
            <button onClick={() => setIsMuted(m => !m)}
              title={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${
                isMuted ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'
              }`}>
              {isMuted ? '🔇 Bisu' : '🔊 Suara'}
            </button>
          )}
          <span>{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
          <span>Auto-refresh 10 dtk</span>
        </div>
      </div>

      {selectedStasiun && (
        <p className="text-xs text-gray-400">
          Stasiun: <span className="font-medium text-gray-600">{selectedStasiun.nama}</span>
          {' '}· {selectedStasiun.tipeStasiun}
          {' '}· {aktif.length} order aktif
        </p>
      )}

      {/* Grid order */}
      {aktif.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <span className="text-5xl mb-3">🍽️</span>
          <p className="text-lg font-medium">Tidak ada order aktif</p>
          <p className="text-sm mt-1">
            {selectedStasiun
              ? `Stasiun ${selectedStasiun.nama} tidak ada antrian`
              : 'Order baru akan muncul di sini secara otomatis'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {aktif.map(order => {
            const items  = db.itemOrderKDS.filter(i => i.orderKDSId === order.id)
            const durasi = minsAgo(order.waktuMasuk)
            const isLate = durasi > 15

            return (
              <div key={order.id}
                className={`border-2 rounded-2xl p-4 flex flex-col gap-3 ${WARNA[order.status] ?? 'border-gray-200 bg-white'} ${isLate ? 'ring-2 ring-red-300' : ''}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-4xl font-black text-gray-900">#{order.nomorAntrian}</span>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {order.tipeOrder === 'DINE_IN' ? 'Dine-in' : 'Take Away'} · {jam(order.waktuMasuk)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${BADGE[order.status]}`}>
                      {LABEL[order.status]}
                    </span>
                    <span className={`text-xs font-bold ${isLate ? 'text-red-600' : 'text-gray-500'}`}>
                      {durasi} mnt {isLate && '⚠️'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 flex-1">
                  {items.map(item => (
                    <div key={item.id} className="flex items-start gap-2">
                      <span className="text-xl font-black text-gray-800 leading-none w-6 shrink-0">{item.jumlah}×</span>
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-gray-900 leading-tight">{item.namaProduk}</p>
                        {item.modifiers && item.modifiers.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {item.modifiers.map((m, i) => (
                              <span key={i} className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-medium">{m}</span>
                            ))}
                          </div>
                        )}
                        {item.catatan && <p className="text-xs text-orange-600 mt-0.5">⚑ {item.catatan}</p>}
                      </div>
                    </div>
                  ))}
                </div>

                {order.catatanKasir && (
                  <p className="text-xs bg-white/70 rounded-lg px-3 py-2 text-gray-600 border border-gray-200">
                    📝 {order.catatanKasir}
                  </p>
                )}

                <div className="flex gap-2 pt-1">
                  {order.status === 'PENDING' && (
                    <button onClick={() => mulaiMasak(order.id, stafId)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
                      Mulai Masak
                    </button>
                  )}
                  {order.status === 'COOKING' && (
                    <button onClick={() => selesaiMasak(order.id, stafId)}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
                      Selesai Masak
                    </button>
                  )}
                  {order.status === 'READY' && (
                    <button onClick={() => completeOrder(order.id, stafId)}
                      className="flex-1 bg-gray-700 hover:bg-gray-800 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
                      Diambil ✓
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
