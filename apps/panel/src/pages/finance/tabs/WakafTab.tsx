import { useState } from 'react'
import { Plus, X, Heart } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { ProgramWakaf } from '@shared/types'

function ProgressBar({ pct }: { pct: number }) {
  return (
    <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
      <div className="bg-primary-600 h-2 rounded-full transition-all" style={{ width: `${Math.min(pct, 100)}%` }} />
    </div>
  )
}

function BuatProgramModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [nama, setNama]         = useState('')
  const [deskripsi, setDesk]    = useState('')
  const [target, setTarget]     = useState(0)
  const [error, setError]       = useState('')

  function handleSimpan() {
    if (!nama.trim()) { setError('Nama program wajib diisi'); return }
    if (target <= 0) { setError('Target harus lebih dari 0'); return }
    db.programWakaf.push({
      id: generateId('prog-wakaf'),
      nama, deskripsi, target, terkumpul: 0, status: 'aktif',
      createdAt: new Date().toISOString(),
    })
    persistDb()
    onSuccess()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Buat Program Wakaf</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="px-5 py-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Nama Program</label>
            <input type="text" value={nama} onChange={e => setNama(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Deskripsi</label>
            <textarea value={deskripsi} onChange={e => setDesk(e.target.value)} rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Target (Rp)</label>
            <input type="number" value={target || ''} onChange={e => setTarget(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
        <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600">Batal</button>
          <button onClick={handleSimpan} className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium">Buat Program</button>
        </div>
      </div>
    </div>
  )
}

function DetailProgramModal({ program, onClose, onSuccess }: { program: ProgramWakaf; onClose: () => void; onSuccess: () => void }) {
  const donasi = db.donasiWakaf.filter(d => d.programId === program.id)
  const pct = program.target > 0 ? (program.terkumpul / program.target) * 100 : 0

  const [showDonasiForm, setShowDonasiForm] = useState(false)
  const [namaDonatur, setNama] = useState('')
  const [nominal, setNominal]  = useState(0)
  const [tanggal, setTanggal]  = useState(new Date().toISOString().slice(0, 10))
  const [metode, setMetode]    = useState<'Tunai' | 'Transfer' | 'QRIS'>('Tunai')
  const [catatan, setCatatan]  = useState('')
  const [error, setError]      = useState('')
  const [, forceUpdate]        = useState(0)

  function handleCatatDonasi() {
    if (!namaDonatur.trim()) { setError('Nama donatur wajib'); return }
    if (nominal <= 0) { setError('Nominal harus lebih dari 0'); return }
    const newDon = { id: generateId('don'), programId: program.id, namaDonatur, nominal, tanggal, metodeBayar: metode, catatan: catatan || undefined }
    db.donasiWakaf.push(newDon)
    const pIdx = db.programWakaf.findIndex(p => p.id === program.id)
    if (pIdx !== -1) {
      db.programWakaf[pIdx].terkumpul += nominal
      if (db.programWakaf[pIdx].terkumpul >= db.programWakaf[pIdx].target) db.programWakaf[pIdx].status = 'selesai'
      program.terkumpul = db.programWakaf[pIdx].terkumpul
    }
    db.jurnalAkuntansi.push({ id: generateId('jurnal'), tanggal, keterangan: `Donasi wakaf ${program.nama} - ${namaDonatur}`, debit: 'Kas', kredit: `Dana Wakaf ${program.nama}`, nominal, refId: newDon.id, refType: 'donasi_wakaf' })
    persistDb()
    setNama(''); setNominal(0); setCatatan(''); setShowDonasiForm(false); setError(''); forceUpdate(n => n+1); onSuccess()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h2 className="font-semibold text-gray-900">{program.nama}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">
          <p className="text-sm text-gray-600">{program.deskripsi}</p>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-500">Terkumpul</span>
              <span className="font-semibold">{formatRupiah(program.terkumpul)} / {formatRupiah(program.target)}</span>
            </div>
            <ProgressBar pct={pct} />
            <p className="text-xs text-gray-500 mt-1">{pct.toFixed(1)}% dari target</p>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Daftar Donatur ({donasi.length})</p>
            {donasi.length === 0 ? (
              <div className="text-center py-6 text-gray-400 text-sm bg-gray-50 rounded-xl">Belum ada donatur</div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500">
                    <tr>
                      <th className="px-3 py-2 text-left">Donatur</th>
                      <th className="px-3 py-2 text-right">Nominal</th>
                      <th className="px-3 py-2 text-left">Tanggal</th>
                      <th className="px-3 py-2 text-left">Metode</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {donasi.map(d => (
                      <tr key={d.id} className="hover:bg-gray-50">
                        <td className="px-3 py-2 font-medium text-gray-900">{d.namaDonatur}</td>
                        <td className="px-3 py-2 text-right font-semibold text-green-600">{formatRupiah(d.nominal)}</td>
                        <td className="px-3 py-2 text-gray-500">{d.tanggal}</td>
                        <td className="px-3 py-2 text-gray-500">{d.metodeBayar}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {program.status === 'aktif' && !showDonasiForm && (
            <button onClick={() => setShowDonasiForm(true)} className="w-full flex items-center justify-center gap-2 py-2 border border-dashed border-primary-300 text-primary-600 rounded-xl text-sm hover:bg-primary-50">
              <Plus className="w-4 h-4" /> Catat Donasi
            </button>
          )}

          {showDonasiForm && (
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <p className="text-sm font-semibold text-gray-700">Catat Donasi Baru</p>
              <input type="text" value={namaDonatur} onChange={e => setNama(e.target.value)} placeholder="Nama donatur" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" />
              <input type="number" value={nominal || ''} onChange={e => setNominal(Number(e.target.value))} placeholder="Nominal" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" />
              <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" />
              <select value={metode} onChange={e => setMetode(e.target.value as typeof metode)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
                <option value="Tunai">Tunai</option>
                <option value="Transfer">Transfer</option>
                <option value="QRIS">QRIS</option>
              </select>
              <input type="text" value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Catatan (opsional)" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="flex gap-2">
                <button onClick={() => { setShowDonasiForm(false); setError('') }} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm">Batal</button>
                <button onClick={handleCatatDonasi} className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm">Simpan</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function WakafTab() {
  const [showBuat, setShowBuat]       = useState(false)
  const [detail, setDetail]           = useState<ProgramWakaf | null>(null)
  const [, forceUpdate]               = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  const totalTerkumpul = db.programWakaf.reduce((s, p) => s + p.terkumpul, 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500">Total Terkumpul Semua Program</p>
          <p className="text-2xl font-bold text-primary-700">{formatRupiah(totalTerkumpul)}</p>
        </div>
        <button onClick={() => setShowBuat(true)} className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white rounded-xl text-sm hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Buat Program
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {db.programWakaf.map(p => {
          const pct = p.target > 0 ? (p.terkumpul / p.target) * 100 : 0
          const donorCount = db.donasiWakaf.filter(d => d.programId === p.id).length
          return (
            <div key={p.id} className="bg-gray-50 rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-primary-600 shrink-0" />
                  <p className="font-semibold text-gray-900 text-sm">{p.nama}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${p.status === 'aktif' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                  {p.status === 'aktif' ? 'Aktif' : 'Selesai'}
                </span>
              </div>
              <p className="text-xs text-gray-500 line-clamp-2">{p.deskripsi}</p>
              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>{formatRupiah(p.terkumpul)}</span>
                  <span>Target: {formatRupiah(p.target)}</span>
                </div>
                <ProgressBar pct={pct} />
                <p className="text-xs text-gray-500 mt-1">{pct.toFixed(1)}% · {donorCount} donatur</p>
              </div>
              <button onClick={() => setDetail(p)} className="w-full py-1.5 rounded-xl border border-primary-200 text-primary-600 text-sm hover:bg-primary-50">
                Lihat Detail
              </button>
            </div>
          )
        })}
        {db.programWakaf.length === 0 && (
          <div className="col-span-2 text-center py-12 text-gray-400 text-sm">Belum ada program wakaf</div>
        )}
      </div>

      {showBuat && <BuatProgramModal onClose={() => setShowBuat(false)} onSuccess={() => { setShowBuat(false); refresh() }} />}
      {detail && <DetailProgramModal program={detail} onClose={() => setDetail(null)} onSuccess={refresh} />}
    </div>
  )
}
