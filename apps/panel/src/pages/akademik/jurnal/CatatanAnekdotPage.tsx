import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import type { CatatanAnekdot } from '@shared/types'
import { addCatatanAnekdot } from '../../../store/academicStoreLanjutan'

const KAT_BADGE = {
  POSITIF: 'bg-green-100 text-green-700',
  NEGATIF: 'bg-red-100 text-red-700',
  NETRAL:  'bg-gray-100 text-gray-600',
}

export function CatatanAnekdotPage() {
  const semuaKelas = db.kelas.filter(k => k.isActive)
  const [selectedKelasId, setSelectedKelasId] = useState(semuaKelas[0]?.id ?? '')
  const [selectedSantriId, setSelectedSantriId] = useState<string | null>(null)

  const [form, setForm] = useState({
    kategori: 'POSITIF' as CatatanAnekdot['kategori'],
    deskripsi: '',
    tindakLanjut: '',
    tanggal: new Date().toISOString().slice(0, 10),
  })

  const kelas = db.kelas.find(k => k.id === selectedKelasId)
  const santriList = useMemo(() => {
    return db.masterSantri.filter(s => s.status === 'AKTIF' && (s.kelas === kelas?.nama || s.kelas === selectedKelasId))
  }, [selectedKelasId, kelas])

  function hasNegatifBulanIni(santriId: string) {
    const now = new Date()
    const bulanIni = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    return db.catatanAnekdot.some(c => c.santriId === santriId && c.kategori === 'NEGATIF' && c.tanggal.startsWith(bulanIni))
  }

  const catatanSantri = useMemo(() => {
    if (!selectedSantriId) return []
    return db.catatanAnekdot
      .filter(c => c.santriId === selectedSantriId)
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
  }, [selectedSantriId])

  function handleSubmit() {
    if (!selectedSantriId || !form.deskripsi) return
    addCatatanAnekdot({
      santriId: selectedSantriId,
      kelasId: selectedKelasId,
      tanggal: form.tanggal,
      kategori: form.kategori,
      deskripsi: form.deskripsi,
      tindakLanjut: form.tindakLanjut || undefined,
      createdBy: 'staf-003',
    })
    setForm(f => ({ ...f, deskripsi: '', tindakLanjut: '' }))
  }

  const selectedSantri = santriList.find(s => s.id === selectedSantriId)

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-800">Catatan Anekdot</h1>

      <div className="flex gap-4" style={{ minHeight: 600 }}>
        {/* Panel Kiri */}
        <div className="w-64 shrink-0 bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col">
          <div className="p-3 border-b border-gray-100">
            <select value={selectedKelasId} onChange={e => { setSelectedKelasId(e.target.value); setSelectedSantriId(null) }}
              className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm">
              {semuaKelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>
          </div>
          <div className="flex-1 overflow-y-auto">
            {santriList.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-8">Tidak ada santri.</p>
            ) : santriList.map(s => (
              <button key={s.id}
                onClick={() => setSelectedSantriId(s.id)}
                className={`w-full text-left px-3 py-2.5 border-b border-gray-50 hover:bg-gray-50 transition-colors ${selectedSantriId === s.id ? 'bg-primary-50' : ''}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-medium ${selectedSantriId === s.id ? 'text-primary-700' : 'text-gray-700'}`}>
                    {s.nama_lengkap}
                  </span>
                  {hasNegatifBulanIni(s.id) && (
                    <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">!</span>
                  )}
                </div>
                <div className="text-xs text-gray-400">{s.nis}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Panel Kanan */}
        <div className="flex-1 flex flex-col gap-3">
          {!selectedSantriId ? (
            <div className="flex-1 bg-white rounded-xl border border-gray-200 flex items-center justify-center">
              <p className="text-gray-400">Pilih santri untuk melihat catatan anekdot</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="bg-white rounded-xl border border-gray-200 px-4 py-3">
                <div className="font-semibold text-gray-800">{selectedSantri?.nama_lengkap}</div>
                <div className="text-xs text-gray-400">{selectedSantri?.nis} · {kelas?.nama}</div>
              </div>

              {/* Riwayat */}
              <div className="bg-white rounded-xl border border-gray-200 flex-1 overflow-y-auto">
                <div className="px-4 py-3 border-b border-gray-100 font-semibold text-gray-700 text-sm">
                  Riwayat Catatan ({catatanSantri.length})
                </div>
                {catatanSantri.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 text-sm">Belum ada catatan anekdot.</div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {catatanSantri.map(c => (
                      <div key={c.id} className="px-4 py-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm text-gray-700">{c.deskripsi}</p>
                            {c.tindakLanjut && (
                              <p className="text-xs text-gray-500 mt-1">Tindak lanjut: {c.tindakLanjut}</p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${KAT_BADGE[c.kategori]}`}>{c.kategori}</span>
                            <div className="text-[10px] text-gray-400 mt-1">{c.tanggal}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form Tambah */}
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-700 text-sm mb-3">Tambah Catatan Baru</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Kategori</label>
                    <select value={form.kategori} onChange={e => setForm(f => ({ ...f, kategori: e.target.value as CatatanAnekdot['kategori'] }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                      <option value="POSITIF">Positif</option>
                      <option value="NEGATIF">Negatif</option>
                      <option value="NETRAL">Netral</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Tanggal</label>
                    <input type="date" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-500 mb-1">Deskripsi <span className="text-red-400">*</span></label>
                    <textarea rows={2} value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                      placeholder="Deskripsikan kejadian atau perilaku santri..." />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-500 mb-1">Tindak Lanjut (opsional)</label>
                    <input type="text" value={form.tindakLanjut} onChange={e => setForm(f => ({ ...f, tindakLanjut: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                      placeholder="Mis: Dipanggil wali kelas, orang tua dihubungi..." />
                  </div>
                </div>
                <button onClick={handleSubmit} disabled={!form.deskripsi}
                  className="mt-3 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-40">
                  Tambah Catatan
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
