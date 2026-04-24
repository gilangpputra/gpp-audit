import { useState } from 'react'
import { AlertTriangle, Plus, X } from 'lucide-react'
import { db, persistDb, formatRupiah } from '@shared/index'
import type { MutasiBank } from '@shared/types'

function BuatJurnalModal({ mutasi, onClose }: { mutasi: MutasiBank; onClose: () => void }) {
  const [akunDebit,  setAkunDebit]  = useState('')
  const [akunKredit, setAkunKredit] = useState('')
  const [deskripsi,  setDeskripsi]  = useState(`Penyesuaian selisih: ${mutasi.deskripsi}`)

  const akunList = db.chartOfAccounts.filter(a => a.level === 'Detail')

  function handleSimpan() {
    if (!akunDebit || !akunKredit) return
    const nowISO = new Date().toISOString()
    const debitAkun  = akunList.find(a => a.id === akunDebit)
    const kreditAkun = akunList.find(a => a.id === akunKredit)
    db.jurnalManual.push({
      id: `jm-adj-${Date.now()}`,
      nomorJurnal: `JM/ADJ/${Date.now().toString().slice(-6)}`,
      tanggal: mutasi.tanggal,
      deskripsi,
      baris: [
        { id: `jmb-d-${Date.now()}`, akunId: akunDebit,  kodeAkun: debitAkun?.kode  ?? '', namaAkun: debitAkun?.nama  ?? '', posisi: 'Debit',  nominal: mutasi.nominal },
        { id: `jmb-k-${Date.now()}`, akunId: akunKredit, kodeAkun: kreditAkun?.kode ?? '', namaAkun: kreditAkun?.nama ?? '', posisi: 'Kredit', nominal: mutasi.nominal },
      ],
      status: 'Draft',
      createdBy: 'staf-003',
      createdAt: nowISO,
      auditLog: [{ id: `jmal-adj-${Date.now()}`, aksi: 'Dibuat', oleh: 'Budi Santoso (Bendahara)', waktu: nowISO, detail: 'Jurnal penyesuaian selisih rekon bank' }],
    })
    persistDb()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-gray-900">Buat Jurnal Penyesuaian</p>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700">
          <span className="font-medium">{mutasi.tanggal}</span> · {mutasi.deskripsi} ·{' '}
          <span className={mutasi.tipe === 'Kredit' ? 'text-green-700 font-medium' : 'text-red-600 font-medium'}>
            {mutasi.tipe === 'Kredit' ? '+' : '-'}{formatRupiah(mutasi.nominal)}
          </span>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Akun Debit</label>
            <select value={akunDebit} onChange={e => setAkunDebit(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
              <option value="">-- Pilih akun --</option>
              {akunList.map(a => <option key={a.id} value={a.id}>{a.kode} — {a.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Akun Kredit</label>
            <select value={akunKredit} onChange={e => setAkunKredit(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
              <option value="">-- Pilih akun --</option>
              {akunList.map(a => <option key={a.id} value={a.id}>{a.kode} — {a.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Deskripsi</label>
            <input value={deskripsi} onChange={e => setDeskripsi(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Batal</button>
          <button onClick={handleSimpan} disabled={!akunDebit || !akunKredit}
            className="px-4 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-40">
            <Plus className="w-4 h-4 inline mr-1" />Simpan Draft
          </button>
        </div>
      </div>
    </div>
  )
}

export function SelisihPage() {
  const [jurnalModal, setJurnalModal] = useState<MutasiBank | null>(null)
  const [diabaikan,   setDiabaikan]   = useState<Set<string>>(new Set())

  const unmatched = db.mutasiBankDummy.filter(m => m.matchStatus === 'unmatched' && !diabaikan.has(m.id))
  const totalUnmatched = db.mutasiBankDummy.filter(m => m.matchStatus === 'unmatched').length

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Selisih & Penyesuaian</h2>
        <p className="text-xs text-gray-500 mt-0.5">Tangani transaksi yang tidak cocok antara bank dan sistem</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
          <p className="text-xs text-amber-600 mb-1">Belum Cocok</p>
          <p className="text-2xl font-bold text-amber-700">{totalUnmatched}</p>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
          <p className="text-xs text-blue-600 mb-1">Jurnal Dibuat</p>
          <p className="text-2xl font-bold text-blue-700">{db.jurnalManual.filter(j => j.id.startsWith('jm-adj')).length}</p>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
          <p className="text-xs text-gray-500 mb-1">Diabaikan</p>
          <p className="text-2xl font-bold text-gray-600">{diabaikan.size}</p>
        </div>
      </div>

      {/* Unmatched list */}
      {unmatched.length === 0 ? (
        <div className="bg-green-50 border border-green-100 rounded-2xl py-12 text-center">
          <p className="text-green-700 font-medium">Semua selisih sudah ditangani!</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <p className="text-sm font-semibold text-gray-700">{unmatched.length} mutasi belum cocok</p>
          </div>
          <div className="divide-y divide-gray-100">
            {unmatched.map(m => (
              <div key={m.id} className="px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{m.deskripsi}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{m.tanggal} · {m.bankKode}</p>
                  </div>
                  <p className={`text-sm font-bold tabular-nums shrink-0 ${m.tipe === 'Kredit' ? 'text-green-700' : 'text-red-600'}`}>
                    {m.tipe === 'Kredit' ? '+' : '-'}{formatRupiah(m.nominal)}
                  </p>
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => setJurnalModal(m)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs bg-primary-50 text-primary-700 border border-primary-200 rounded-lg hover:bg-primary-100">
                    <Plus className="w-3 h-3" /> Buat Jurnal Penyesuaian
                  </button>
                  <button onClick={() => setDiabaikan(prev => new Set([...prev, m.id]))}
                    className="px-3 py-1.5 text-xs text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50">
                    Tandai Tidak Relevan
                  </button>
                  <button className="px-3 py-1.5 text-xs text-amber-600 border border-amber-200 rounded-lg hover:bg-amber-50">
                    Eskalasi
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {jurnalModal && (
        <BuatJurnalModal mutasi={jurnalModal} onClose={() => setJurnalModal(null)} />
      )}
    </div>
  )
}
