import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { Users, Plus, LogOut, ArrowRight, ChevronDown } from 'lucide-react'

export function AlokasiKamarPage() {
  const { alokasiSantri, keluarAsrama, getAlokasiAktif } = useBoardingStore()
  const [filterAsrama, setFilterAsrama] = useState<string>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [keluarModal, setKeluarModal] = useState<{ alokasiId: string; namaSantri: string } | null>(null)
  const [form, setForm] = useState({ santriId: '', asramaId: '', kamarId: '' })
  const [, forceUpdate] = useState(0)

  const alokasiAktif = getAlokasiAktif()
  const alokasiFiltered = filterAsrama === 'all' ? alokasiAktif : alokasiAktif.filter(a => a.asramaId === filterAsrama)

  // Santri yang belum dialokasikan
  const santriTerAlokasi = new Set(alokasiAktif.map(a => a.santriId))
  const santriTersedia = db.masterSantri.filter(s => s.status === 'AKTIF' && !santriTerAlokasi.has(s.id))

  const kamarTersedia = form.asramaId
    ? db.kamar.filter(k => k.asramaId === form.asramaId && k.isAktif && k.jumlahIsi < k.kapasitas)
    : []

  // Cek gender: santri harus sesuai gender asrama
  const asramaOptions = db.asrama.filter(a => a.isAktif)

  function getValidAsramaForSantri(santriId: string) {
    const santri = db.masterSantri.find(s => s.id === santriId)
    if (!santri) return asramaOptions
    const targetGender = santri.jenis_kelamin === 'L' ? 'PUTRA' : 'PUTRI'
    return asramaOptions.filter(a => a.gender === targetGender)
  }

  function handleAlokasi() {
    if (!form.santriId || !form.asramaId || !form.kamarId) return
    alokasiSantri({
      santriId: form.santriId,
      kamarId: form.kamarId,
      asramaId: form.asramaId,
      tanggalMasuk: new Date().toISOString().slice(0, 10),
      status: 'AKTIF',
      createdBy: 'staf-015',
    })
    setModalOpen(false)
    setForm({ santriId: '', asramaId: '', kamarId: '' })
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Alokasi Santri</h1>
          <p className="text-sm text-gray-500">{alokasiAktif.length} santri bermukim · {santriTersedia.length} santri belum dialokasikan</p>
        </div>
        <button onClick={() => { setForm({ santriId: '', asramaId: '', kamarId: '' }); setModalOpen(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Alokasi Santri
        </button>
      </div>

      {santriTersedia.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
          <strong>{santriTersedia.length} santri aktif</strong> belum mendapat kamar.
        </div>
      )}

      {/* Filter */}
      <div className="relative inline-block">
        <select value={filterAsrama} onChange={e => setFilterAsrama(e.target.value)}
          className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm bg-white">
          <option value="all">Semua Asrama</option>
          {db.asrama.filter(a => a.isAktif).map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
        <ChevronDown className="absolute right-2 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Santri</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Asrama</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Kamar</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Tgl Masuk</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {alokasiFiltered.map(al => {
              const santri = db.masterSantri.find(s => s.id === al.santriId)
              const kamar = db.kamar.find(k => k.id === al.kamarId)
              const asrama = db.asrama.find(a => a.id === al.asramaId)
              return (
                <tr key={al.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-semibold text-primary-700">
                        {santri?.nama_lengkap.charAt(0) ?? '?'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{santri?.nama_lengkap ?? al.santriId}</p>
                        <p className="text-xs text-gray-400">NIS: {santri?.nis ?? '-'} · {santri?.kelas}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${asrama?.gender === 'PUTRA' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'}`}>
                      {asrama?.nama ?? '-'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{kamar?.namaKamar ?? '-'}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{al.tanggalMasuk}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setKeluarModal({ alokasiId: al.id, namaSantri: santri?.nama_lengkap ?? al.santriId })}
                      className="flex items-center gap-1 px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded ml-auto">
                      <LogOut className="w-3.5 h-3.5" /> Keluar
                    </button>
                  </td>
                </tr>
              )
            })}
            {alokasiFiltered.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                <Users className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">Belum ada santri dialokasikan</p>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Alokasi */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">Alokasi Santri ke Kamar</h2>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Santri</label>
                <select value={form.santriId}
                  onChange={e => setForm(f => ({ ...f, santriId: e.target.value, asramaId: '', kamarId: '' }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="">-- Pilih Santri --</option>
                  {santriTersedia.map(s => <option key={s.id} value={s.id}>{s.nama_lengkap} ({s.kelas})</option>)}
                </select>
              </div>
              {form.santriId && (
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Asrama</label>
                  <select value={form.asramaId}
                    onChange={e => setForm(f => ({ ...f, asramaId: e.target.value, kamarId: '' }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <option value="">-- Pilih Asrama --</option>
                    {getValidAsramaForSantri(form.santriId).map(a => <option key={a.id} value={a.id}>{a.nama} ({a.gender})</option>)}
                  </select>
                </div>
              )}
              {form.asramaId && (
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">
                    Kamar <span className="text-gray-400">(hanya yang belum penuh)</span>
                  </label>
                  <select value={form.kamarId} onChange={e => setForm(f => ({ ...f, kamarId: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <option value="">-- Pilih Kamar --</option>
                    {kamarTersedia.map(k => (
                      <option key={k.id} value={k.id}>{k.namaKamar} ({k.jumlahIsi}/{k.kapasitas} terisi)</option>
                    ))}
                  </select>
                  {kamarTersedia.length === 0 && (
                    <p className="text-xs text-red-500 mt-1">Tidak ada kamar tersedia di asrama ini</p>
                  )}
                </div>
              )}
              {form.santriId && form.asramaId && form.kamarId && (
                <div className="bg-blue-50 rounded-lg p-3 flex items-center gap-2 text-xs text-blue-700">
                  <ArrowRight className="w-4 h-4 shrink-0" />
                  <span>
                    {db.masterSantri.find(s => s.id === form.santriId)?.nama_lengkap} akan ditempatkan di{' '}
                    {db.kamar.find(k => k.id === form.kamarId)?.namaKamar},{' '}
                    {db.asrama.find(a => a.id === form.asramaId)?.nama}
                  </span>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={handleAlokasi} disabled={!form.santriId || !form.asramaId || !form.kamarId}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
                Alokasikan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Keluar */}
      {keluarModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-2">Konfirmasi Keluar Asrama</h2>
            <p className="text-sm text-gray-600 mb-4">
              <strong>{keluarModal.namaSantri}</strong> akan dikeluarkan dari kamar ini. Slot kamar akan terbuka kembali.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setKeluarModal(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={() => {
                keluarAsrama(keluarModal.alokasiId, 'Keluar asrama')
                setKeluarModal(null)
                forceUpdate(n => n + 1)
              }} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">
                Konfirmasi Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
