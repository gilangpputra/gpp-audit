import { useState, useMemo } from 'react'
import { db, hitungNilaiAkhir } from '@shared/index'
import type { NilaiKomponenSantri } from '@shared/types'
import { addNilaiSantri, updateNilaiSantri, finalisasiNilaiKelas } from '../../../store/academicStoreLanjutan'

// ─── NilaiTabel ──────────────────────────────────────────────────────────────

interface TabelRow {
  santriId: string
  nama: string
  nis: string
  existingId?: string
  statusNilai: 'DRAFT' | 'FINAL' | null
  komponen: { tipe: string; label: string; bobot: number; nilai: number }[]
}

function NilaiTabel({
  rows, kkm, onChange, onSimpan, onFinalisasi,
}: {
  rows: TabelRow[]
  kkm: number
  onChange: (santriId: string, tipe: string, nilai: number) => void
  onSimpan: () => void
  onFinalisasi: () => void
}) {
  if (rows.length === 0) return (
    <div className="text-center py-12 text-gray-400">Tidak ada santri di kelas ini.</div>
  )
  const headers = rows[0].komponen.map(k => k)
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-xs">
            <tr>
              <th className="px-3 py-2 text-left sticky left-0 bg-gray-50 min-w-[160px]">Nama Santri</th>
              {headers.map(h => (
                <th key={h.tipe} className="px-3 py-2 text-center whitespace-nowrap">
                  {h.label} <span className="text-gray-400">({h.bobot}%)</span>
                </th>
              ))}
              <th className="px-3 py-2 text-center">Nilai Akhir</th>
              <th className="px-3 py-2 text-center">Huruf</th>
              <th className="px-3 py-2 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => {
              const calc = hitungNilaiAkhir(row.komponen.map(k => ({ nilai: k.nilai, bobot: k.bobot })))
              const isBelowKkm = calc.nilaiAkhir < kkm
              const isFinal = row.statusNilai === 'FINAL'
              return (
                <tr key={row.santriId}
                  className={`border-t border-gray-100 ${isBelowKkm ? 'bg-red-50' : ''}`}>
                  <td className={`px-3 py-2 font-medium sticky left-0 ${isBelowKkm ? 'bg-red-50' : 'bg-white'}`}>
                    <div>{row.nama}</div>
                    <div className="text-xs text-gray-400">{row.nis}</div>
                  </td>
                  {row.komponen.map(k => (
                    <td key={k.tipe} className="px-2 py-2">
                      <input
                        type="number" min={0} max={100}
                        disabled={isFinal}
                        value={k.nilai}
                        onChange={e => onChange(row.santriId, k.tipe, Number(e.target.value))}
                        className={`w-16 text-center border rounded px-2 py-1 text-sm ${
                          isFinal
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200'
                            : 'border-gray-300 focus:border-primary-400 focus:outline-none'
                        }`}
                      />
                    </td>
                  ))}
                  <td className={`px-3 py-2 text-center font-bold ${isBelowKkm ? 'text-red-600' : 'text-gray-700'}`}>
                    {calc.nilaiAkhir}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className={`font-bold ${
                      calc.nilaiHuruf === 'A' ? 'text-green-600' :
                      calc.nilaiHuruf === 'B' ? 'text-blue-600' :
                      calc.nilaiHuruf === 'C' ? 'text-yellow-600' : 'text-red-600'
                    }`}>{calc.nilaiHuruf}</span>
                  </td>
                  <td className="px-3 py-2 text-center">
                    {isFinal
                      ? <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Final</span>
                      : <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">Draft</span>
                    }
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2 pt-2">
        <button onClick={onSimpan}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
          Simpan Draft
        </button>
        <button onClick={() => {
          if (confirm('Finalisasi semua nilai? Data tidak bisa diubah setelah difinalisasi.')) onFinalisasi()
        }}
          className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700">
          Finalisasi Semua
        </button>
      </div>
    </div>
  )
}

// ─── InputNilaiPage ───────────────────────────────────────────────────────────

export function InputNilaiPage() {
  const semuaSemester = db.tahunAjaran.flatMap(ta => ta.semesters)
  const semuaKelas = db.kelas.filter(k => k.isActive)

  const [selectedSemId, setSelectedSemId] = useState(semuaSemester.find(s => s.status === 'AKTIF')?.id ?? '')
  const [selectedKelasId, setSelectedKelasId] = useState('')
  const [selectedMapelId, setSelectedMapelId] = useState('')
  const [tampil, setTampil] = useState(false)
  const [rowData, setRowData] = useState<TabelRow[]>([])

  const mapelOptions = useMemo(() => {
    if (!selectedSemId || !selectedKelasId) return []
    return db.pengajaranAssignment
      .filter(pa => pa.semesterId === selectedSemId && pa.kelasId === selectedKelasId && pa.isActive)
      .map(pa => db.mataPelajaran.find(m => m.id === pa.mataPelajaranId))
      .filter(Boolean) as typeof db.mataPelajaran
  }, [selectedSemId, selectedKelasId])

  const kkm = useMemo(() => {
    return db.mataPelajaran.find(m => m.id === selectedMapelId)?.kkm ?? 75
  }, [selectedMapelId])

  function handleTampilkan() {
    if (!selectedKelasId || !selectedMapelId) return
    const mapel = db.mataPelajaran.find(m => m.id === selectedMapelId)
    if (!mapel) return
    const kelas = db.kelas.find(k => k.id === selectedKelasId)
    const santriList = db.masterSantri.filter(s =>
      s.status === 'AKTIF' && (s.kelas === kelas?.nama || s.kelas === selectedKelasId)
    )
    const rows: TabelRow[] = santriList.map(s => {
      const existing = db.nilaiSantri.find(
        n => n.santriId === s.id && n.mataPelajaranId === selectedMapelId && n.semesterId === selectedSemId
      )
      const komponen = mapel.komponenNilai.map(k => ({
        tipe: k.tipe,
        label: k.label,
        bobot: k.bobot,
        nilai: existing?.komponenNilai.find(kn => kn.tipe === k.tipe)?.nilai ?? 0,
      }))
      return {
        santriId: s.id,
        nama: s.nama_lengkap,
        nis: s.nis,
        existingId: existing?.id,
        statusNilai: existing?.statusNilai ?? null,
        komponen,
      }
    })
    setRowData(rows)
    setTampil(true)
  }

  function handleChange(santriId: string, tipe: string, nilai: number) {
    setRowData(prev => prev.map(row =>
      row.santriId === santriId
        ? { ...row, komponen: row.komponen.map(k => k.tipe === tipe ? { ...k, nilai } : k) }
        : row
    ))
  }

  function buildKomponenNilai(row: TabelRow): NilaiKomponenSantri[] {
    return row.komponen.map(k => ({ tipe: k.tipe as NilaiKomponenSantri['tipe'], nilai: k.nilai, bobot: k.bobot }))
  }

  function handleSimpan() {
    const stafId = 'staf-003'
    rowData.forEach(row => {
      const kompNilai = buildKomponenNilai(row)
      if (row.existingId) {
        updateNilaiSantri(row.existingId, { komponenNilai: kompNilai, statusNilai: 'DRAFT' })
      } else {
        addNilaiSantri({
          santriId: row.santriId, kelasId: selectedKelasId,
          mataPelajaranId: selectedMapelId, semesterId: selectedSemId,
          komponenNilai: kompNilai,
          nilaiAkhir: 0, nilaiHuruf: '', predikat: '',
          statusNilai: 'DRAFT', inputBy: stafId,
        })
      }
    })
    handleTampilkan()
  }

  function handleFinalisasi() {
    handleSimpan()
    finalisasiNilaiKelas({ kelasId: selectedKelasId, mataPelajaranId: selectedMapelId, semesterId: selectedSemId })
    handleTampilkan()
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-800">Input Nilai</h1>

      {/* Filter bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Semester</label>
            <select value={selectedSemId} onChange={e => { setSelectedSemId(e.target.value); setTampil(false) }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Pilih Semester --</option>
              {semuaSemester.map(s => (
                <option key={s.id} value={s.id}>{s.nama}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Kelas</label>
            <select value={selectedKelasId} onChange={e => { setSelectedKelasId(e.target.value); setSelectedMapelId(''); setTampil(false) }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Pilih Kelas --</option>
              {semuaKelas.map(k => (
                <option key={k.id} value={k.id}>{k.nama}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Mata Pelajaran</label>
            <select value={selectedMapelId} onChange={e => { setSelectedMapelId(e.target.value); setTampil(false) }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
              disabled={mapelOptions.length === 0}>
              <option value="">-- Pilih Mapel --</option>
              {mapelOptions.map(m => (
                <option key={m.id} value={m.id}>{m.nama} (KKM: {m.kkm})</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleTampilkan}
              disabled={!selectedKelasId || !selectedMapelId}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-40">
              Tampilkan
            </button>
          </div>
        </div>
        {selectedMapelId && (
          <p className="mt-2 text-xs text-gray-400">
            KKM: <strong>{kkm}</strong> — Nilai merah = di bawah KKM, akan otomatis masuk daftar remedial saat difinalisasi.
          </p>
        )}
      </div>

      {/* Tabel */}
      {tampil && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <NilaiTabel
            rows={rowData} kkm={kkm}
            onChange={handleChange}
            onSimpan={handleSimpan}
            onFinalisasi={handleFinalisasi}
          />
        </div>
      )}
    </div>
  )
}
