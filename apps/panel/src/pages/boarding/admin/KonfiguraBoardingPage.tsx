import { useState } from 'react'
import { db } from '@shared/index'
import { persistDb } from '@shared/index'
import { Save, Plus, X } from 'lucide-react'

export function KonfiguraBoardingPage() {
  const initial = db.konfigurasiBoarding[0] ?? {
    id: 'kfg-boarding-001',
    thresholdTeguran: 10,
    thresholdPanggilOrtu: 30,
    thresholdSkorsing: 50,
    maxIzinPerBulan: 2,
    maxDurasiIzin: 3,
    alergiUmum: ['Seafood', 'Kacang', 'Susu', 'Debu', 'Serbuk Sari'],
    updatedAt: new Date().toISOString(),
    updatedBy: 'staf-001',
  }

  const [disiplin, setDisiplin] = useState({
    thresholdTeguran: initial.thresholdTeguran,
    thresholdPanggilOrtu: initial.thresholdPanggilOrtu,
    thresholdSkorsing: initial.thresholdSkorsing,
  })
  const [izin, setIzin] = useState({
    maxIzinPerBulan: initial.maxIzinPerBulan,
    maxDurasiIzin: initial.maxDurasiIzin,
  })
  const [alergi, setAlergi] = useState(initial.alergiUmum)
  const [newAlergi, setNewAlergi] = useState('')
  const [saved, setSaved] = useState<string | null>(null)

  function simpan(section: string) {
    const now = new Date().toISOString()
    if (db.konfigurasiBoarding.length === 0) {
      db.konfigurasiBoarding.push({ ...initial, ...disiplin, ...izin, alergiUmum: alergi, updatedAt: now, updatedBy: 'staf-001' })
    } else {
      Object.assign(db.konfigurasiBoarding[0], { ...disiplin, ...izin, alergiUmum: alergi, updatedAt: now, updatedBy: 'staf-001' })
    }
    persistDb()
    setSaved(section)
    setTimeout(() => setSaved(null), 2000)
  }

  function addAlergi() {
    if (!newAlergi.trim() || alergi.includes(newAlergi.trim())) return
    setAlergi([...alergi, newAlergi.trim()])
    setNewAlergi('')
  }

  function removeAlergi(item: string) {
    setAlergi(alergi.filter(a => a !== item))
  }

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Konfigurasi Boarding</h1>
        <p className="text-sm text-gray-500 mt-0.5">Pengaturan parameter operasional asrama</p>
      </div>

      {/* Section 1: Disiplin */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">Disiplin — Ambang Batas Sanksi</h2>
        <p className="text-xs text-gray-500 mb-4">
          Poin pelanggaran akan memicu tindakan otomatis berdasarkan ambang berikut.
        </p>
        <div className="space-y-4">
          {[
            { key: 'thresholdTeguran', label: 'Ambang Teguran (poin)', desc: 'Santri mendapat teguran lisan' },
            { key: 'thresholdPanggilOrtu', label: 'Ambang Panggil Orang Tua (poin)', desc: 'Musyrif menghubungi orang tua santri' },
            { key: 'thresholdSkorsing', label: 'Ambang Skorsing (poin)', desc: 'Santri diskors sementara dari asrama' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-800">{label}</p>
                <p className="text-xs text-gray-400">{desc}</p>
              </div>
              <input
                type="number" min={1} max={200}
                value={disiplin[key as keyof typeof disiplin]}
                onChange={e => setDisiplin(d => ({ ...d, [key]: Number(e.target.value) }))}
                className="w-24 border border-gray-200 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={() => simpan('disiplin')}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
            <Save className="w-4 h-4" />
            {saved === 'disiplin' ? '✓ Tersimpan' : 'Simpan'}
          </button>
        </div>
      </div>

      {/* Section 2: Izin */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">Izin — Batasan Operasional</h2>
        <div className="space-y-4">
          {[
            { key: 'maxIzinPerBulan', label: 'Maksimal Izin per Bulan', desc: 'Jumlah pengajuan izin per santri per bulan', unit: 'izin' },
            { key: 'maxDurasiIzin', label: 'Durasi Izin Maksimal', desc: 'Batas hari izin dalam satu pengajuan', unit: 'hari' },
          ].map(({ key, label, desc, unit }) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-800">{label}</p>
                <p className="text-xs text-gray-400">{desc}</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number" min={1} max={30}
                  value={izin[key as keyof typeof izin]}
                  onChange={e => setIzin(d => ({ ...d, [key]: Number(e.target.value) }))}
                  className="w-20 border border-gray-200 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-500">{unit}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={() => simpan('izin')}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
            <Save className="w-4 h-4" />
            {saved === 'izin' ? '✓ Tersimpan' : 'Simpan'}
          </button>
        </div>
      </div>

      {/* Section 3: UKS */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">UKS — Daftar Alergi Umum</h2>
        <p className="text-xs text-gray-500 mb-4">
          Daftar ini ditampilkan saat input data kesehatan santri sebagai pilihan cepat.
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {alergi.map(item => (
            <div key={item} className="flex items-center gap-1 bg-gray-100 text-gray-700 text-sm px-3 py-1 rounded-full">
              {item}
              <button onClick={() => removeAlergi(item)} className="text-gray-400 hover:text-gray-600 ml-1">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          {alergi.length === 0 && <p className="text-sm text-gray-400">Belum ada item</p>}
        </div>
        <div className="flex gap-2">
          <input
            value={newAlergi}
            onChange={e => setNewAlergi(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addAlergi()}
            placeholder="Tambah alergi..."
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button onClick={addAlergi}
            className="flex items-center gap-1.5 bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm hover:bg-gray-200">
            <Plus className="w-4 h-4" /> Tambah
          </button>
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={() => simpan('uks')}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
            <Save className="w-4 h-4" />
            {saved === 'uks' ? '✓ Tersimpan' : 'Simpan'}
          </button>
        </div>
      </div>

      <div className="text-xs text-gray-400">
        Terakhir diupdate: {db.konfigurasiBoarding[0]?.updatedAt?.slice(0, 10) ?? '—'}
      </div>
    </div>
  )
}
