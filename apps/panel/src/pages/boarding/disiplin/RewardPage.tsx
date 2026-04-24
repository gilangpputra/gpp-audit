import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { Star, Plus, TrendingUp } from 'lucide-react'

export function RewardPage() {
  const { getRewardBySantri, createReward, getPoinNetBySantri } = useBoardingStore()
  const [filterAsrama, setFilterAsrama] = useState(db.asrama[0]?.id ?? '')
  const [selectedSantri, setSelectedSantri] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [, forceUpdate] = useState(0)

  const santriAsrama = db.alokasiKamar
    .filter(a => a.asramaId === filterAsrama && a.status === 'AKTIF')
    .map(a => db.masterSantri.find(s => s.id === a.santriId))
    .filter(Boolean)

  const rewardList = selectedSantri ? getRewardBySantri(selectedSantri) : []
  const poinNet = selectedSantri ? getPoinNetBySantri(selectedSantri) : 0

  const initForm = { deskripsi: '', poin: 25, tanggal: new Date().toISOString().slice(0, 10), musyrifId: 'staf-013' }
  const [form, setForm] = useState(initForm)

  function handleSave() {
    if (!selectedSantri || !form.deskripsi) return
    createReward({ santriId: selectedSantri, asramaId: filterAsrama, deskripsi: form.deskripsi, poin: form.poin, tanggal: form.tanggal, musyrifId: form.musyrifId })
    setShowForm(false)
    setForm(initForm)
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Reward & Poin Santri</h1>
          <p className="text-sm text-gray-500">Catat prestasi dan reward poin untuk santri berprestasi</p>
        </div>
        <button onClick={() => setShowForm(true)} disabled={!selectedSantri}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
          <Plus className="w-4 h-4" /> Beri Reward
        </button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-600">Asrama:</label>
          <select value={filterAsrama} onChange={e => { setFilterAsrama(e.target.value); setSelectedSantri(null) }}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
            {db.asrama.filter(a => a.isAktif).map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-600">Santri:</label>
          <select value={selectedSantri ?? ''} onChange={e => setSelectedSantri(e.target.value || null)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
            <option value="">-- Pilih Santri --</option>
            {santriAsrama.map(s => s && <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
          </select>
        </div>
      </div>

      {selectedSantri && (
        <>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Total Reward Poin', value: db.catatanReward.filter(r => r.santriId === selectedSantri).reduce((s, r) => s + r.poin, 0), color: 'text-green-600', icon: Star },
              { label: 'Poin Net (Reward - Pelanggaran)', value: poinNet, color: poinNet >= 0 ? 'text-green-600' : 'text-red-600', icon: TrendingUp },
            ].map(card => (
              <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
                <div className="p-2 bg-gray-50 rounded-lg">
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{card.label}</p>
                  <p className={`text-xl font-bold ${card.color}`}>{card.value >= 0 ? '+' : ''}{card.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-200">
            <div className="p-4 border-b border-gray-100">
              <p className="text-sm font-semibold text-gray-700">Riwayat Reward</p>
            </div>
            <div className="divide-y divide-gray-50">
              {rewardList.length === 0 && <div className="px-4 py-8 text-center text-sm text-gray-400">Belum ada reward</div>}
              {rewardList.map(r => (
                <div key={r.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-800">{r.deskripsi}</p>
                    <p className="text-xs text-gray-400">{r.tanggal}</p>
                  </div>
                  <span className="text-sm font-bold text-green-600">+{r.poin} poin</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {!selectedSantri && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          <Star className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Pilih santri untuk melihat riwayat reward</p>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-900">Beri Reward</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Deskripsi Prestasi</label>
                <textarea value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows={2} placeholder="Jelaskan prestasi santri..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Poin Reward</label>
                  <input type="number" min={1} value={form.poin} onChange={e => setForm(f => ({ ...f, poin: Number(e.target.value) }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal</label>
                  <input type="date" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={handleSave} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
