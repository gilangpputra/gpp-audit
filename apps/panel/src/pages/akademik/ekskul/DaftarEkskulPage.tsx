import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { addEkskul, updateEkskul, addNilaiEkskul, updateNilaiEkskul } from '../../../store/academicStoreLanjutan'

function predikatFromNilai(n: number) {
  if (n >= 90) return 'A'
  if (n >= 80) return 'B'
  if (n >= 70) return 'C'
  return 'D'
}

export function DaftarEkskulPage() {
  const semuaSemester = db.tahunAjaran.flatMap(ta => ta.semesters)
  const [selectedEkskulId, setSelectedEkskulId] = useState<string | null>(db.ekskul[0]?.id ?? null)
  const [selectedSemId, setSelectedSemId] = useState(semuaSemester.find(s => s.status === 'AKTIF')?.id ?? '')

  const [showAddEkskul, setShowAddEkskul] = useState(false)
  const [ekskulForm, setEkskulForm] = useState({ nama: '', pembina: '', jadwal: '', kapasitas: 30, deskripsi: '' })

  const [nilaiModal, setNilaiModal] = useState<{ santriId: string; existingId?: string; kehadiran: number; nilaiAkhir: number; keterangan: string } | null>(null)

  const selectedEkskul = db.ekskul.find(e => e.id === selectedEkskulId)

  const nilaiList = useMemo(() => {
    if (!selectedEkskulId || !selectedSemId) return []
    return db.nilaiEkskul.filter(n => n.ekskulId === selectedEkskulId && n.semesterId === selectedSemId)
  }, [selectedEkskulId, selectedSemId])

  function getSantriNama(id: string) {
    return db.masterSantri.find(s => s.id === id)?.nama_lengkap ?? id
  }

  function handleSaveEkskul() {
    if (!ekskulForm.nama || !ekskulForm.pembina) return
    addEkskul({ nama: ekskulForm.nama, pembina: ekskulForm.pembina, jadwal: ekskulForm.jadwal, kapasitas: ekskulForm.kapasitas, deskripsi: ekskulForm.deskripsi, status: 'AKTIF' })
    setShowAddEkskul(false)
    setEkskulForm({ nama: '', pembina: '', jadwal: '', kapasitas: 30, deskripsi: '' })
  }

  function handleSaveNilai() {
    if (!nilaiModal || !selectedEkskulId) return
    const predikat = predikatFromNilai(nilaiModal.nilaiAkhir)
    if (nilaiModal.existingId) {
      updateNilaiEkskul(nilaiModal.existingId, { kehadiran: nilaiModal.kehadiran, nilaiAkhir: nilaiModal.nilaiAkhir, predikat, keterangan: nilaiModal.keterangan || undefined })
    } else {
      addNilaiEkskul({ santriId: nilaiModal.santriId, ekskulId: selectedEkskulId, semesterId: selectedSemId, kehadiran: nilaiModal.kehadiran, nilaiAkhir: nilaiModal.nilaiAkhir, predikat, keterangan: nilaiModal.keterangan || undefined, createdBy: 'staf-001' })
    }
    setNilaiModal(null)
  }

  function openNilaiModal(santriId: string) {
    const existing = db.nilaiEkskul.find(n => n.santriId === santriId && n.ekskulId === selectedEkskulId && n.semesterId === selectedSemId)
    setNilaiModal({ santriId, existingId: existing?.id, kehadiran: existing?.kehadiran ?? 80, nilaiAkhir: existing?.nilaiAkhir ?? 75, keterangan: existing?.keterangan ?? '' })
  }

  // Semua santri aktif (bisa dipilih untuk input nilai)
  const allSantriAktif = db.masterSantri.filter(s => s.status === 'AKTIF')

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-800">Ekskul</h1>

      <div className="flex gap-4" style={{ minHeight: 560 }}>
        {/* Panel Kiri — Master Ekskul */}
        <div className="w-72 shrink-0 flex flex-col gap-3">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden flex-1">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <span className="font-semibold text-gray-700 text-sm">Daftar Ekskul</span>
              <button onClick={() => setShowAddEkskul(true)}
                className="text-xs bg-primary-600 text-white px-2 py-1 rounded hover:bg-primary-700">+ Tambah</button>
            </div>
            <div className="overflow-y-auto">
              {db.ekskul.length === 0 ? (
                <p className="text-center text-gray-400 text-sm py-6">Belum ada ekskul.</p>
              ) : db.ekskul.map(e => (
                <div key={e.id}
                  onClick={() => setSelectedEkskulId(e.id)}
                  className={`px-4 py-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 ${selectedEkskulId === e.id ? 'bg-primary-50' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className={`font-medium text-sm ${selectedEkskulId === e.id ? 'text-primary-700' : 'text-gray-700'}`}>{e.nama}</div>
                      <div className="text-xs text-gray-400">{e.pembina}</div>
                      <div className="text-xs text-gray-400">{e.jadwal}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${e.status === 'AKTIF' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                        {e.status}
                      </span>
                      <div className="text-xs text-gray-400 mt-1">Cap. {e.kapasitas}</div>
                    </div>
                  </div>
                  <div className="flex gap-1 mt-2">
                    {e.status === 'AKTIF' && (
                      <button onClick={ev => { ev.stopPropagation(); updateEkskul(e.id, { status: 'NONAKTIF' }) }}
                        className="text-xs text-red-500 hover:underline">Nonaktifkan</button>
                    )}
                    {e.status === 'NONAKTIF' && (
                      <button onClick={ev => { ev.stopPropagation(); updateEkskul(e.id, { status: 'AKTIF' }) }}
                        className="text-xs text-green-600 hover:underline">Aktifkan</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Panel Kanan — Nilai Santri */}
        <div className="flex-1 flex flex-col gap-3">
          {!selectedEkskul ? (
            <div className="flex-1 bg-white rounded-xl border border-gray-200 flex items-center justify-center">
              <p className="text-gray-400">Pilih ekskul di kiri</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 flex-1 flex flex-col overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-800">{selectedEkskul.nama}</div>
                  <div className="text-xs text-gray-400">Pembina: {selectedEkskul.pembina} · {selectedEkskul.jadwal}</div>
                </div>
                <select value={selectedSemId} onChange={e => setSelectedSemId(e.target.value)}
                  className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs">
                  {semuaSemester.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
                </select>
              </div>

              <div className="overflow-y-auto flex-1">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600 text-xs sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left">Nama Santri</th>
                      <th className="px-3 py-2 text-center">Kehadiran (%)</th>
                      <th className="px-3 py-2 text-center">Nilai Akhir</th>
                      <th className="px-3 py-2 text-center">Predikat</th>
                      <th className="px-3 py-2 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nilaiList.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-gray-400">
                          Belum ada nilai. Klik "Input Nilai" untuk menambahkan.
                        </td>
                      </tr>
                    ) : nilaiList.map(n => (
                      <tr key={n.id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="px-3 py-2 font-medium">{getSantriNama(n.santriId)}</td>
                        <td className="px-3 py-2 text-center">{n.kehadiran}%</td>
                        <td className="px-3 py-2 text-center font-bold">{n.nilaiAkhir}</td>
                        <td className="px-3 py-2 text-center">
                          <span className={`text-xs font-bold ${
                            n.predikat === 'A' ? 'text-green-700' :
                            n.predikat === 'B' ? 'text-blue-700' :
                            n.predikat === 'C' ? 'text-yellow-700' : 'text-red-700'
                          }`}>{n.predikat}</span>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <button onClick={() => openNilaiModal(n.santriId)}
                            className="text-xs text-primary-600 hover:underline">Edit</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="px-4 py-3 border-t border-gray-100">
                <div className="flex gap-2 items-center">
                  <select className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs flex-1"
                    onChange={e => e.target.value && openNilaiModal(e.target.value)}
                    value="">
                    <option value="">+ Input Nilai Santri Baru</option>
                    {allSantriAktif
                      .filter(s => !nilaiList.find(n => n.santriId === s.id))
                      .map(s => <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Tambah Ekskul */}
      {showAddEkskul && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-semibold text-gray-800 mb-4">Tambah Ekskul Baru</h3>
            <div className="space-y-3">
              {[
                { key: 'nama', label: 'Nama Ekskul', placeholder: 'Pramuka, Futsal...' },
                { key: 'pembina', label: 'Pembina', placeholder: 'Nama pembina...' },
                { key: 'jadwal', label: 'Jadwal', placeholder: 'Jumat 14:00-16:00' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs text-gray-500 mb-1">{f.label}</label>
                  <input type="text" value={(ekskulForm as Record<string, string | number>)[f.key] as string}
                    onChange={e => setEkskulForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                </div>
              ))}
              <div>
                <label className="block text-xs text-gray-500 mb-1">Kapasitas</label>
                <input type="number" value={ekskulForm.kapasitas}
                  onChange={e => setEkskulForm(f => ({ ...f, kapasitas: Number(e.target.value) }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowAddEkskul(false)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">Batal</button>
              <button onClick={handleSaveEkskul} disabled={!ekskulForm.nama}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-40">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Input Nilai */}
      {nilaiModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-semibold text-gray-800 mb-4">Input Nilai Ekskul</h3>
            <div className="text-sm text-gray-600 mb-3">{getSantriNama(nilaiModal.santriId)}</div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Kehadiran (%)</label>
                <input type="number" min={0} max={100} value={nilaiModal.kehadiran}
                  onChange={e => setNilaiModal(m => m ? { ...m, kehadiran: Number(e.target.value) } : null)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Nilai Akhir (0–100)</label>
                <input type="number" min={0} max={100} value={nilaiModal.nilaiAkhir}
                  onChange={e => setNilaiModal(m => m ? { ...m, nilaiAkhir: Number(e.target.value) } : null)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                <div className="text-xs text-gray-400 mt-1">
                  Predikat: <strong>{predikatFromNilai(nilaiModal.nilaiAkhir)}</strong>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Keterangan (opsional)</label>
                <input type="text" value={nilaiModal.keterangan}
                  onChange={e => setNilaiModal(m => m ? { ...m, keterangan: e.target.value } : null)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setNilaiModal(null)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">Batal</button>
              <button onClick={handleSaveNilai}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
