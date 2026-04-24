import { useState } from 'react'
import { Save, Lock } from 'lucide-react'
import { db, persistDb, formatRupiah } from '@shared/index'

export function AnggaranTahunanPage() {
  const [, forceUpdate] = useState(0)
  const [selectedId, setSelectedId] = useState(db.anggaranTahunan[db.anggaranTahunan.length - 1]?.id ?? '')
  const [editNominal, setEditNominal] = useState<Record<string, string>>({})

  const anggaran = db.anggaranTahunan.find(a => a.id === selectedId)
  const isFinal = anggaran?.status === 'Final'

  function getEdited(katId: string): number {
    if (editNominal[katId] !== undefined) return Number(editNominal[katId]) || 0
    return anggaran?.items.find(i => i.kategoriId === katId)?.anggaran ?? 0
  }

  function handleSaveDraft() {
    if (!anggaran) return
    db.kategoriPengeluaran.forEach(kat => {
      const item = anggaran.items.find(i => i.kategoriId === kat.id)
      const val = editNominal[kat.id] !== undefined ? (Number(editNominal[kat.id]) || 0) : (item?.anggaran ?? 0)
      if (item) item.anggaran = val
      else anggaran.items.push({ kategoriId: kat.id, anggaran: val })
    })
    persistDb()
    setEditNominal({})
    forceUpdate(n => n + 1)
  }

  function handleFinalisasi() {
    if (!anggaran) return
    handleSaveDraft()
    anggaran.status = 'Final'
    // Auto-distribute to anggaranBulanan ÷12 for each month in the year
    const [tahunMulai] = anggaran.tahunAjaran.split('/')
    const tahun = Number(tahunMulai)
    anggaran.items.forEach(item => {
      for (let m = 7; m <= 12; m++) {
        const key = `${tahun}-${String(m).padStart(2,'0')}`
        const existing = db.anggaranBulanan.find(a => a.kategoriId === item.kategoriId && a.periode === key)
        if (existing) existing.anggaran = Math.round(item.anggaran / 12)
        else db.anggaranBulanan.push({ id: `ang-${key}-${item.kategoriId}`, periode: key, kategoriId: item.kategoriId, anggaran: Math.round(item.anggaran / 12) })
      }
      for (let m = 1; m <= 6; m++) {
        const key = `${tahun + 1}-${String(m).padStart(2,'0')}`
        const existing = db.anggaranBulanan.find(a => a.kategoriId === item.kategoriId && a.periode === key)
        if (existing) existing.anggaran = Math.round(item.anggaran / 12)
        else db.anggaranBulanan.push({ id: `ang-${key}-${item.kategoriId}`, periode: key, kategoriId: item.kategoriId, anggaran: Math.round(item.anggaran / 12) })
      }
    })
    persistDb()
    forceUpdate(n => n + 1)
  }

  const totalAnggaran = db.kategoriPengeluaran.reduce((s, kat) => s + getEdited(kat.id), 0)

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Anggaran Tahunan</h2>
          <p className="text-xs text-gray-500 mt-0.5">Rencanakan anggaran per tahun ajaran — distribusi otomatis ke anggaran bulanan</p>
        </div>
        <select value={selectedId} onChange={e => { setSelectedId(e.target.value); setEditNominal({}) }}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none">
          {db.anggaranTahunan.map(a => (
            <option key={a.id} value={a.id}>TA {a.tahunAjaran} — {a.status}</option>
          ))}
        </select>
      </div>

      {anggaran && (
        <>
          {isFinal && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-2.5 text-sm text-green-700">
              <Lock className="w-4 h-4 shrink-0" />
              Anggaran sudah difinalisasi — hanya Super Admin yang bisa mengubah.
              <span className="ml-auto text-xs text-green-600">Siap connect D1 System Settings</span>
            </div>
          )}

          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left">Kategori</th>
                  <th className="px-4 py-3 text-right">Anggaran Tahunan (Rp)</th>
                  <th className="px-4 py-3 text-right">Per Bulan (÷12)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {db.kategoriPengeluaran.map(kat => {
                  const val = getEdited(kat.id)
                  return (
                    <tr key={kat.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-800">{kat.nama}</td>
                      <td className="px-4 py-3 text-right">
                        {isFinal ? (
                          <span className="tabular-nums text-gray-700">{formatRupiah(val)}</span>
                        ) : (
                          <input
                            type="number" min={0} step={1000000}
                            value={editNominal[kat.id] ?? String(val)}
                            onChange={e => setEditNominal(prev => ({ ...prev, [kat.id]: e.target.value }))}
                            className="w-40 text-right border border-gray-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 tabular-nums"
                          />
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-gray-500">{formatRupiah(Math.round(val / 12))}</td>
                    </tr>
                  )
                })}
                <tr className="bg-gray-50 font-bold">
                  <td className="px-4 py-3 text-gray-900">TOTAL</td>
                  <td className="px-4 py-3 text-right tabular-nums text-primary-700">{formatRupiah(totalAnggaran)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-gray-500">{formatRupiah(Math.round(totalAnggaran / 12))}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {!isFinal && (
            <div className="flex gap-2 justify-end">
              <button onClick={handleSaveDraft}
                className="flex items-center gap-1.5 px-4 py-2 text-sm border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50">
                <Save className="w-4 h-4" /> Simpan Draft
              </button>
              <button onClick={handleFinalisasi}
                className="flex items-center gap-1.5 px-4 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700">
                <Lock className="w-4 h-4" /> Finalisasi & Distribusi ke Bulanan
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
