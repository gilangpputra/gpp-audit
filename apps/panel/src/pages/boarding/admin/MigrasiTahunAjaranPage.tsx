import { useState } from 'react'
import { db } from '@shared/index'
import { generateId, persistDb } from '@shared/index'
import type { MigrasiTahunAjaran } from '@shared/types'
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

export function MigrasiTahunAjaranPage() {
  const [dariId, setDariId] = useState('')
  const [keId, setKeId] = useState('')
  const [opsi, setOpsi] = useState<'COPY' | 'RESET'>('COPY')
  const [konfirmasi, setKonfirmasi] = useState(false)
  const [riwayat, setRiwayat] = useState(db.migrasiTahunAjaran)
  const [loading, setLoading] = useState(false)

  const tahunAjaranList = db.tahunAjaran

  const santriAktif = db.alokasiKamar.filter(a => a.status === 'AKTIF')

  const preview = santriAktif.length

  function handleMigrasi() {
    if (!dariId || !keId || dariId === keId) return
    setLoading(true)
    setTimeout(() => {
      const now = new Date().toISOString()
      try {
        if (opsi === 'COPY') {
          // Buat AlokasiKamar baru untuk TA baru
          santriAktif.forEach(alok => {
            const newAlok = {
              ...alok,
              id: generateId('alok'),
              createdAt: now,
              updatedAt: now,
            }
            db.alokasiKamar.push(newAlok)
          })
        } else {
          // RESET: set semua alokasi → KELUAR
          db.alokasiKamar.forEach((a, idx) => {
            if (a.status === 'AKTIF') {
              db.alokasiKamar[idx] = { ...a, status: 'KELUAR', tanggalKeluar: now, updatedAt: now }
              const kamarIdx = db.kamar.findIndex(k => k.id === a.kamarId)
              if (kamarIdx !== -1) db.kamar[kamarIdx].jumlahIsi = Math.max(0, db.kamar[kamarIdx].jumlahIsi - 1)
            }
          })
        }

        const record: MigrasiTahunAjaran = {
          id: generateId('mig'),
          dariTahunAjaranId: dariId,
          keTahunAjaranId: keId,
          opsi,
          jumlahSantriMigrasi: preview,
          status: 'SELESAI',
          createdBy: 'staf-001',
          createdAt: now,
          selesaiAt: now,
        }
        db.migrasiTahunAjaran.push(record)
        persistDb()
        setRiwayat([...db.migrasiTahunAjaran])
        setKonfirmasi(false)
        setDariId('')
        setKeId('')
      } catch {
        const record: MigrasiTahunAjaran = {
          id: generateId('mig'),
          dariTahunAjaranId: dariId,
          keTahunAjaranId: keId,
          opsi,
          jumlahSantriMigrasi: 0,
          status: 'GAGAL',
          errorMessage: 'Terjadi kesalahan saat migrasi',
          createdBy: 'staf-001',
          createdAt: now,
        }
        db.migrasiTahunAjaran.push(record)
        persistDb()
        setRiwayat([...db.migrasiTahunAjaran])
      }
      setLoading(false)
    }, 800)
  }

  const namaTahun = (id: string) => db.tahunAjaran.find(t => t.id === id)?.nama ?? id

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Migrasi Tahun Ajaran</h1>
        <p className="text-sm text-gray-500 mt-0.5">Pindahkan data alokasi kamar ke tahun ajaran baru</p>
      </div>

      {/* Form Migrasi */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Konfigurasi Migrasi</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Tahun Ajaran Asal</label>
              <select value={dariId} onChange={e => setDariId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="">Pilih tahun asal</option>
                {tahunAjaranList.map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">Tahun Ajaran Tujuan</label>
              <select value={keId} onChange={e => setKeId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="">Pilih tahun tujuan</option>
                {tahunAjaranList.filter(t => t.id !== dariId).map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 mb-2 block">Opsi Migrasi</label>
            <div className="grid grid-cols-2 gap-3">
              {([
                { val: 'COPY', title: 'Salin (COPY)', desc: 'Santri tetap di kamar yang sama pada tahun ajaran baru' },
                { val: 'RESET', title: 'Reset (RESET)', desc: 'Semua alokasi dihapus, mulai penempatan dari awal' },
              ] as const).map(({ val, title, desc }) => (
                <button key={val} type="button" onClick={() => setOpsi(val)}
                  className={`text-left p-4 rounded-xl border-2 transition-colors ${
                    opsi === val ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                  <p className={`text-sm font-semibold ${opsi === val ? 'text-primary-700' : 'text-gray-800'}`}>{title}</p>
                  <p className="text-xs text-gray-500 mt-1">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {dariId && keId && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>{preview} santri</strong> akan dimigrasi dari TA <strong>{namaTahun(dariId)}</strong> ke <strong>{namaTahun(keId)}</strong> dengan opsi <strong>{opsi}</strong>.
              </p>
            </div>
          )}

          <button
            onClick={() => setKonfirmasi(true)}
            disabled={!dariId || !keId || dariId === keId}
            className="bg-primary-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Jalankan Migrasi
          </button>
        </div>
      </div>

      {/* Riwayat Migrasi */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h2 className="text-sm font-semibold text-gray-700">Riwayat Migrasi</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Dari → Ke</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Opsi</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Santri</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Tanggal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {riwayat.map(m => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-800">
                  {namaTahun(m.dariTahunAjaranId)} → {namaTahun(m.keTahunAjaranId)}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded">{m.opsi}</span>
                </td>
                <td className="px-4 py-3 text-center text-gray-700">{m.jumlahSantriMigrasi} santri</td>
                <td className="px-4 py-3 text-center">
                  <span className={`flex items-center justify-center gap-1 text-xs font-medium ${
                    m.status === 'SELESAI' ? 'text-green-600' :
                    m.status === 'GAGAL' ? 'text-red-600' : 'text-amber-600'
                  }`}>
                    {m.status === 'SELESAI' ? <CheckCircle className="w-3.5 h-3.5" /> :
                     m.status === 'GAGAL' ? <XCircle className="w-3.5 h-3.5" /> : null}
                    {m.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs">{m.createdAt.slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {riwayat.length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">Belum ada riwayat migrasi</div>
        )}
      </div>

      {/* Dialog Konfirmasi */}
      {konfirmasi && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-semibold text-gray-900">Konfirmasi Migrasi</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Tindakan ini <strong>tidak bisa diundo</strong>. Akan memindahkan <strong>{preview} santri</strong> dari TA <strong>{namaTahun(dariId)}</strong> ke <strong>{namaTahun(keId)}</strong> dengan opsi <strong>{opsi}</strong>.
                </p>
                {opsi === 'RESET' && (
                  <p className="text-sm text-red-600 mt-2 font-medium">
                    ⚠ Opsi RESET akan menghapus semua data alokasi kamar yang ada.
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setKonfirmasi(false)}
                className="flex-1 border border-gray-200 text-gray-700 py-2.5 rounded-lg text-sm hover:bg-gray-50">
                Batal
              </button>
              <button onClick={handleMigrasi} disabled={loading}
                className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
                {loading ? 'Memproses...' : 'Ya, Jalankan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
