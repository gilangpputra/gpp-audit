import { useState } from 'react'
import { Plus, CheckCircle, FileText, X, Trash2 } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { JurnalManual, JurnalBaris } from '@shared/types'
import { NotaKreditPanel } from './NotaKreditPanel'

const STATUS_BADGE: Record<string, string> = {
  Draft:  'bg-yellow-100 text-yellow-700',
  Posted: 'bg-green-100 text-green-700',
}

// ── Create Jurnal Modal ────────────────────────────────────────────────────────
interface BuatJurnalModalProps {
  onClose: () => void
  onSuccess: () => void
}
function BuatJurnalModal({ onClose, onSuccess }: BuatJurnalModalProps) {
  const [tanggal, setTanggal]       = useState(new Date().toISOString().slice(0, 10))
  const [deskripsi, setDesk]        = useState('')
  const [simpanSebagai, setSimpan]  = useState<'Draft' | 'Posted'>('Draft')
  const [baris, setBaris]           = useState<Omit<JurnalBaris, 'id'>[]>([
    { akunId: '', kodeAkun: '', namaAkun: '', posisi: 'Debit',  nominal: 0 },
    { akunId: '', kodeAkun: '', namaAkun: '', posisi: 'Kredit', nominal: 0 },
  ])
  const [error, setError] = useState('')

  const totalDebit  = baris.filter(b => b.posisi === 'Debit').reduce((s, b) => s + b.nominal, 0)
  const totalKredit = baris.filter(b => b.posisi === 'Kredit').reduce((s, b) => s + b.nominal, 0)
  const isBalanced  = totalDebit > 0 && totalDebit === totalKredit

  function updateBaris(idx: number, field: keyof Omit<JurnalBaris, 'id'>, val: string | number) {
    setBaris(prev => prev.map((b, i) => i === idx ? { ...b, [field]: val } : b))
  }

  function setAkun(idx: number, akunId: string) {
    const akun = db.chartOfAccounts.find(a => a.id === akunId)
    if (!akun) return
    setBaris(prev => prev.map((b, i) => i === idx
      ? { ...b, akunId: akun.id, kodeAkun: akun.kode, namaAkun: akun.nama }
      : b
    ))
  }

  function addBaris() {
    setBaris(prev => [...prev, { akunId: '', kodeAkun: '', namaAkun: '', posisi: 'Debit', nominal: 0 }])
  }

  function removeBaris(idx: number) {
    if (baris.length <= 2) return
    setBaris(prev => prev.filter((_, i) => i !== idx))
  }

  function handleSimpan() {
    setError('')
    if (!deskripsi.trim()) { setError('Deskripsi wajib diisi'); return }
    if (!isBalanced) { setError('Total Debit harus sama dengan total Kredit'); return }
    if (baris.some(b => !b.akunId)) { setError('Semua baris harus memiliki akun'); return }

    const now = new Date().toISOString()
    const nomorCount = db.jurnalManual.filter(j => j.tanggal.startsWith(tanggal.slice(0,7))).length + 1
    const nomorJurnal = `JM/${tanggal.slice(0,4)}${tanggal.slice(5,7)}/${String(nomorCount).padStart(3,'0')}`

    const jurnal: JurnalManual = {
      id: generateId('jm'),
      nomorJurnal,
      tanggal,
      deskripsi: deskripsi.trim(),
      baris: baris.map((b, i) => ({ ...b, id: generateId(`jmb-${i}`) })),
      status: simpanSebagai,
      createdBy: 'staf-003',
      createdAt: now,
      auditLog: [{ id: generateId('jmal'), aksi: 'Dibuat', oleh: 'Budi Santoso (Bendahara)', waktu: now, detail: `Simpan sebagai ${simpanSebagai}` }],
    }
    if (simpanSebagai === 'Posted') {
      jurnal.postedAt = now
      jurnal.postedBy = 'staf-003'
      jurnal.auditLog.push({ id: generateId('jmal'), aksi: 'Diposting', oleh: 'Budi Santoso (Bendahara)', waktu: now })
    }
    db.jurnalManual.push(jurnal)
    persistDb()
    onSuccess()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4 flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <h2 className="font-semibold text-gray-900">Buat Jurnal Manual</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="px-6 py-4 space-y-4 overflow-y-auto">
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Tanggal</label>
              <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
            </div>
            <div className="flex-[2]">
              <label className="block text-xs text-gray-500 mb-1">Deskripsi Transaksi *</label>
              <input type="text" value={deskripsi} onChange={e => setDesk(e.target.value)}
                placeholder="Jelaskan tujuan jurnal ini"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
            </div>
          </div>

          {/* Baris jurnal */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-gray-700">Baris Jurnal</label>
              <button onClick={addBaris} className="text-xs text-primary-600 hover:underline flex items-center gap-1">
                <Plus className="w-3 h-3" /> Tambah baris
              </button>
            </div>
            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500">
                  <tr>
                    <th className="px-3 py-2 text-left">Akun</th>
                    <th className="px-3 py-2 text-center w-24">Posisi</th>
                    <th className="px-3 py-2 text-right w-36">Nominal</th>
                    <th className="px-3 py-2 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {baris.map((b, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2">
                        <select value={b.akunId} onChange={e => setAkun(idx, e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary-300">
                          <option value="">— Pilih akun —</option>
                          {db.chartOfAccounts.filter(a => a.level === 'Detail').map(a => (
                            <option key={a.id} value={a.id}>{a.kode} — {a.nama}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <select value={b.posisi}
                          onChange={e => updateBaris(idx, 'posisi', e.target.value as 'Debit' | 'Kredit')}
                          className="border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none">
                          <option value="Debit">Debit</option>
                          <option value="Kredit">Kredit</option>
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" min={0} value={b.nominal || ''}
                          onChange={e => updateBaris(idx, 'nominal', Number(e.target.value))}
                          className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs text-right focus:outline-none focus:ring-1 focus:ring-primary-300" />
                      </td>
                      <td className="px-3 py-2 text-center">
                        {baris.length > 2 && (
                          <button onClick={() => removeBaris(idx)} className="text-gray-300 hover:text-red-400">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Balance indicator */}
            <div className={`mt-2 px-3 py-2 rounded-lg text-xs flex justify-between ${isBalanced ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
              <span>Total Debit: <strong>{formatRupiah(totalDebit)}</strong></span>
              <span>{isBalanced ? '✓ Balance' : '✗ Tidak balance'}</span>
              <span>Total Kredit: <strong>{formatRupiah(totalKredit)}</strong></span>
            </div>
          </div>

          {/* Simpan sebagai */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Simpan Sebagai</label>
            <div className="flex gap-2">
              {(['Draft', 'Posted'] as const).map(s => (
                <button key={s} onClick={() => setSimpan(s)}
                  className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors ${
                    simpanSebagai === s ? 'border-primary-500 bg-primary-50 text-primary-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}>
                  {s === 'Draft' ? '📝 Draft' : '✅ Langsung Post'}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-2 px-6 py-4 border-t border-gray-100 shrink-0">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600">Batal</button>
          <button onClick={handleSimpan} disabled={!isBalanced}
            className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium disabled:opacity-50">
            Simpan Jurnal
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export function JurnalManualPage() {
  const [, forceUpdate]    = useState(0)
  const [selected, setSelected] = useState<JurnalManual | null>(null)
  const [showModal, setShowModal] = useState(false)

  function handlePost(jurnal: JurnalManual) {
    const idx = db.jurnalManual.findIndex(j => j.id === jurnal.id)
    if (idx === -1) return
    const now = new Date().toISOString()
    db.jurnalManual[idx].status   = 'Posted'
    db.jurnalManual[idx].postedAt = now
    db.jurnalManual[idx].postedBy = 'staf-001'
    db.jurnalManual[idx].auditLog.push({ id: generateId('jmal'), aksi: 'Diposting', oleh: 'Ahmad Fauzi (Super Admin)', waktu: now })
    persistDb()
    forceUpdate(n => n + 1)
    setSelected(db.jurnalManual[idx])
  }

  function handleSuccess() {
    setShowModal(false)
    forceUpdate(n => n + 1)
  }

  const list = [...db.jurnalManual].sort((a, b) => b.tanggal.localeCompare(a.tanggal))

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Jurnal Manual</h2>
          <p className="text-xs text-gray-500 mt-0.5">Input penyesuaian manual dengan audit trail</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Buat Jurnal Manual
        </button>
      </div>

      <NotaKreditPanel onJurnal={() => forceUpdate(n => n + 1)} />

      <div className="flex gap-4" style={{ minHeight: '450px' }}>
        {/* List */}
        <div className="w-80 shrink-0 space-y-2 overflow-y-auto">
          {list.map(j => (
            <button key={j.id} onClick={() => setSelected(j)}
              className={`w-full text-left p-3 rounded-xl border transition-colors ${
                selected?.id === j.id ? 'border-primary-300 bg-primary-50' : 'border-gray-100 bg-white hover:bg-gray-50'
              }`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-gray-500">{j.nomorJurnal}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[j.status]}`}>{j.status}</span>
              </div>
              <p className="text-sm font-medium text-gray-900 truncate">{j.deskripsi}</p>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-400">{j.tanggal}</span>
                <span className="text-xs font-medium text-gray-700">
                  {formatRupiah(j.baris.filter(b => b.posisi === 'Debit').reduce((s, b) => s + b.nominal, 0))}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Detail */}
        <div className="flex-1 bg-gray-50 rounded-2xl p-5 overflow-y-auto">
          {!selected ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
              <FileText className="w-8 h-8" />
              <p className="text-sm">Pilih jurnal di sebelah kiri</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-mono text-gray-500">{selected.nomorJurnal}</p>
                  <h3 className="font-semibold text-gray-900 mt-0.5">{selected.deskripsi}</h3>
                  <p className="text-xs text-gray-500">{selected.tanggal} · Dibuat oleh: {db.staf.find(s => s.id === selected.createdBy)?.nama ?? selected.createdBy}</p>
                </div>
                <div className="flex gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[selected.status]}`}>{selected.status}</span>
                  {selected.status === 'Draft' && (
                    <button onClick={() => handlePost(selected)}
                      className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700">
                      <CheckCircle className="w-3.5 h-3.5" /> Post
                    </button>
                  )}
                </div>
              </div>

              {/* Baris jurnal */}
              <div className="rounded-xl border border-gray-100 overflow-hidden bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-2 text-left">Akun</th>
                      <th className="px-4 py-2 text-center">Posisi</th>
                      <th className="px-4 py-2 text-right">Nominal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {selected.baris.map(b => (
                      <tr key={b.id}>
                        <td className="px-4 py-2">
                          <span className="font-mono text-xs text-gray-500 mr-2">{b.kodeAkun}</span>
                          {b.namaAkun}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${b.posisi === 'Debit' ? 'bg-blue-100 text-blue-700' : 'bg-indigo-100 text-indigo-700'}`}>
                            {b.posisi}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-right font-medium">{formatRupiah(b.nominal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Audit trail */}
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2">Audit Trail</p>
                <div className="space-y-2">
                  {selected.auditLog.map(log => (
                    <div key={log.id} className="flex items-start gap-3 text-xs">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary-400 mt-1.5 shrink-0" />
                      <div>
                        <span className="font-medium text-gray-700">{log.aksi}</span>
                        <span className="text-gray-400 ml-1">oleh {log.oleh}</span>
                        <span className="text-gray-300 ml-1">· {new Date(log.waktu).toLocaleString('id-ID')}</span>
                        {log.detail && <p className="text-gray-400 mt-0.5">{log.detail}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <BuatJurnalModal
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  )
}
