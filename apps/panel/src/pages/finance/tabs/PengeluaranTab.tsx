import { useState } from 'react'
import { Plus, X, FileText } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { AuditTrailKeuangan } from '@shared/types'
import type { Pengeluaran } from '@shared/types'
import { useAuthPanel } from '../../../store/authStore'

const KATEGORI_COLORS: Record<string, string> = {
  'katpel-1': 'bg-blue-100 text-blue-700',
  'katpel-2': 'bg-purple-100 text-purple-700',
  'katpel-3': 'bg-orange-100 text-orange-700',
  'katpel-4': 'bg-green-100 text-green-700',
  'katpel-5': 'bg-cyan-100 text-cyan-700',
  'katpel-6': 'bg-red-100 text-red-700',
  'katpel-7': 'bg-gray-100 text-gray-700',
}

function CatatPengeluaranModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const session = useAuthPanel(s => s.session)
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10))
  const [kategoriId, setKategoriId] = useState(db.kategoriPengeluaran[0]?.id ?? '')
  const [nominal, setNominal] = useState(0)
  const [keterangan, setKeterangan] = useState('')
  const [metodeBayar, setMetode] = useState<'Tunai' | 'Transfer' | 'QRIS'>('Tunai')
  const [error, setError] = useState('')

  function handleSimpan() {
    if (!keterangan.trim()) { setError('Keterangan wajib diisi'); return }
    if (nominal <= 0) { setError('Nominal harus lebih dari 0'); return }
    const kat = db.kategoriPengeluaran.find(k => k.id === kategoriId)
    const newPel: Pengeluaran = {
      id: generateId('pel'),
      tanggal,
      kategoriId,
      nominal,
      keterangan,
      metodeBayar,
      dicatatOleh: session?.user.id ?? 'staf-003',
    }
    db.pengeluaran.push(newPel)
    const auditEntry: AuditTrailKeuangan = {
      id: generateId('audit'),
      tipe: 'Pengeluaran',
      deskripsi: `Catat pengeluaran: ${keterangan} — ${kat?.nama ?? 'Lain-lain'}`,
      oleh: session?.user.nama ?? session?.user.id ?? 'Staf',
      waktu: new Date().toISOString(),
      nilaiSesudah: formatRupiah(nominal),
      referensiId: newPel.id,
    }
    db.auditTrailKeuangan.push(auditEntry)
    db.jurnalAkuntansi.push({
      id: generateId('jurnal'),
      tanggal,
      keterangan: `Pengeluaran: ${keterangan}`,
      debit: `Beban ${kat?.nama ?? 'Lain-lain'}`,
      kredit: 'Kas',
      nominal,
      refId: newPel.id,
      refType: 'pengeluaran',
    })
    persistDb()
    onSuccess()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Catat Pengeluaran</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="px-5 py-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Tanggal</label>
            <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Kategori</label>
            <select value={kategoriId} onChange={e => setKategoriId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
              {db.kategoriPengeluaran.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Nominal</label>
            <input type="number" value={nominal || ''} onChange={e => setNominal(Number(e.target.value))} placeholder="0" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Keterangan</label>
            <input type="text" value={keterangan} onChange={e => setKeterangan(e.target.value)} placeholder="Deskripsi pengeluaran..." className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Metode</label>
            <select value={metodeBayar} onChange={e => setMetode(e.target.value as typeof metodeBayar)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
              <option value="Tunai">Tunai</option>
              <option value="Transfer">Transfer</option>
              <option value="QRIS">QRIS</option>
            </select>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
        <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600">Batal</button>
          <button onClick={handleSimpan} className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700">Simpan</button>
        </div>
      </div>
    </div>
  )
}

export function PengeluaranTab() {
  const now = new Date()
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2,'0')}`

  const [filterKategori, setFilterKategori] = useState('')
  const [filterBulan, setFilterBulan]       = useState('')
  const [selected, setSelected]             = useState<Pengeluaran | null>(null)
  const [showCatat, setShowCatat]           = useState(false)
  const [, forceUpdate]                     = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  const filtered = db.pengeluaran.filter(p => {
    if (filterKategori && p.kategoriId !== filterKategori) return false
    if (filterBulan && !p.tanggal.startsWith(filterBulan)) return false
    return true
  }).sort((a, b) => b.tanggal.localeCompare(a.tanggal))

  const totalBulanIni = db.pengeluaran.filter(p => p.tanggal.startsWith(thisMonth)).reduce((s, p) => s + p.nominal, 0)
  const totalFiltered = filtered.reduce((s, p) => s + p.nominal, 0)

  const bulanOptions = (Array.from(new Set(db.pengeluaran.map(p => p.tanggal.slice(0,7)))) as string[]).sort().reverse()

  return (
    <div className="flex gap-4 flex-col lg:flex-row">
      {/* Left panel */}
      <div className="w-full lg:w-2/5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Total Bulan Ini</p>
            <p className="text-lg font-bold text-gray-900">{formatRupiah(totalBulanIni)}</p>
          </div>
          <button onClick={() => setShowCatat(true)} className="flex items-center gap-1 px-3 py-2 bg-primary-600 text-white rounded-xl text-sm hover:bg-primary-700">
            <Plus className="w-4 h-4" /> Catat
          </button>
        </div>

        <div className="flex gap-2">
          <select value={filterKategori} onChange={e => setFilterKategori(e.target.value)} className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm">
            <option value="">Semua Kategori</option>
            {db.kategoriPengeluaran.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </select>
          <select value={filterBulan} onChange={e => setFilterBulan(e.target.value)} className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm">
            <option value="">Semua Bulan</option>
            {bulanOptions.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>

        <div className="space-y-1 flex-1">
          {filtered.map(p => {
            const kat = db.kategoriPengeluaran.find(k => k.id === p.kategoriId)
            return (
              <button
                key={p.id}
                onClick={() => setSelected(p)}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-colors ${selected?.id === p.id ? 'bg-primary-50 border border-primary-200' : 'hover:bg-gray-50'}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${KATEGORI_COLORS[p.kategoriId] ?? 'bg-gray-100 text-gray-700'}`}>{kat?.nama}</span>
                    <span className="text-xs text-gray-400">{p.tanggal}</span>
                  </div>
                  <p className="text-sm text-gray-700 truncate mt-0.5">{p.keterangan}</p>
                </div>
                <p className="text-sm font-semibold text-gray-900 shrink-0">{formatRupiah(p.nominal)}</p>
              </button>
            )
          })}
          {filtered.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">Tidak ada pengeluaran ditemukan</div>
          )}
        </div>

        <div className="border-t border-gray-100 pt-2 flex justify-between text-sm">
          <span className="text-gray-500">Total ({filtered.length} item)</span>
          <span className="font-semibold text-gray-900">{formatRupiah(totalFiltered)}</span>
        </div>
      </div>

      {/* Right panel — detail */}
      <div className="flex-1">
        {selected ? (
          <div className="bg-gray-50 rounded-2xl p-5 h-full">
            <div className="flex items-center justify-between mb-4">
              <p className="font-semibold text-gray-900">Detail Pengeluaran</p>
              <button onClick={() => setSelected(null)}><X className="w-4 h-4 text-gray-400" /></button>
            </div>
            <div className="space-y-3 text-sm">
              {(() => {
                const kat = db.kategoriPengeluaran.find(k => k.id === selected.kategoriId)
                return (
                  <>
                    <div className="flex justify-between"><span className="text-gray-500">Tanggal</span><span>{selected.tanggal}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Kategori</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${KATEGORI_COLORS[selected.kategoriId] ?? 'bg-gray-100 text-gray-700'}`}>{kat?.nama}</span>
                    </div>
                    <div className="flex justify-between"><span className="text-gray-500">Nominal</span><span className="font-bold text-lg text-gray-900">{formatRupiah(selected.nominal)}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Metode</span><span>{selected.metodeBayar}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Dicatat Oleh</span><span>{db.staf.find(s => s.id === selected.dicatatOleh)?.nama ?? selected.dicatatOleh ?? '—'}</span></div>
                    <div><span className="text-gray-500">Keterangan</span><p className="mt-1 text-gray-900">{selected.keterangan}</p></div>
                    {selected.buktiDummy && (
                      <div className="flex items-center gap-2 bg-white rounded-xl p-3 border border-gray-100">
                        <FileText className="w-8 h-8 text-gray-400" />
                        <div>
                          <p className="text-xs font-medium text-gray-700">{selected.buktiDummy}</p>
                          <p className="text-xs text-gray-400">Preview tersedia setelah integrasi storage</p>
                        </div>
                      </div>
                    )}
                  </>
                )
              })()}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full bg-gray-50 rounded-2xl text-gray-400 text-sm p-8">
            Pilih pengeluaran untuk melihat detail
          </div>
        )}
      </div>

      {showCatat && <CatatPengeluaranModal onClose={() => setShowCatat(false)} onSuccess={() => { setShowCatat(false); refresh() }} />}
    </div>
  )
}
