import { useState, useEffect } from 'react'
import { AlertTriangle } from 'lucide-react'
import { db, formatTanggalPendek, persistDb } from '@shared/index'
import type { KomponenUjian } from '@shared/types'

interface Props {
  pendId: string
  mode: 'penguji' | 'panitia'
  komponenUser: KomponenUjian[]
  onTick: () => void
}

export function PenilaianFormPanel({ pendId, mode, komponenUser, onTick }: Props) {
  const pend = db.pendaftaran.find(p => p.id === pendId)
  const cs = pend ? db.calonSantri.find(c => c.id === pend.calon_santri_id) : null
  const lembaga = pend ? db.lembaga.find(l => l.id === pend.lembaga_id) : null
  const gelombang = pend ? db.gelombang.find(g => g.id === pend.gelombang_id) : null
  const hasil = db.hasilUjian.find(h => h.pendaftaran_id === pendId)
  const isFinalized = hasil?.status === 'FINAL'

  // All komponen for this gelombang (panitia mode)
  const allKomponen = pend
    ? db.komponenUjian.filter(k => k.gelombangId === pend.gelombang_id)
    : []
  const displayKomponen = mode === 'penguji' ? komponenUser.filter(k => pend && k.gelombangId === pend.gelombang_id) : allKomponen

  // Input state (penguji mode)
  const [inputs, setInputs] = useState<Record<string, string>>({})
  const [savedAt, setSavedAt] = useState<Record<string, string>>({})

  // Reset inputs when peserta changes
  useEffect(() => {
    const init: Record<string, string> = {}
    const saved: Record<string, string> = {}
    displayKomponen.forEach(k => {
      const existing = hasil?.nilaiPerKomponen?.[k.id]
      init[k.id] = existing ? String(existing.nilai) : ''
      saved[k.id] = existing?.savedAt ?? ''
    })
    setInputs(init)
    setSavedAt(saved)
  }, [pendId])

  function simpanNilai(komponenId: string) {
    const raw = parseFloat(inputs[komponenId] ?? '')
    if (isNaN(raw) || raw < 0 || raw > 100) return

    if (!hasil) {
      db.hasilUjian.push({
        id: `ujian-${Date.now()}`,
        pendaftaran_id: pendId,
        tanggal_ujian: new Date().toISOString().slice(0, 10),
        status: 'DRAFT',
        nilaiPerKomponen: { [komponenId]: { nilai: raw, savedAt: new Date().toISOString(), editLog: [] } },
      })
      if (pend && pend.status === 'UJIAN_DIJADWALKAN') pend.status = 'UJIAN_SELESAI'
    } else {
      if (!hasil.nilaiPerKomponen) hasil.nilaiPerKomponen = {}
      const existing = hasil.nilaiPerKomponen[komponenId]
      if (existing) {
        existing.editLog.push({ nilaiLama: existing.nilai, nilaiBaru: raw, editedAt: new Date().toISOString() })
        existing.nilai = raw
        existing.savedAt = new Date().toISOString()
      } else {
        hasil.nilaiPerKomponen[komponenId] = { nilai: raw, savedAt: new Date().toISOString(), editLog: [] }
      }
      if (hasil.status !== 'FINAL') hasil.status = 'DRAFT'
      if (pend && pend.status === 'UJIAN_DIJADWALKAN') pend.status = 'UJIAN_SELESAI'
    }
    setSavedAt(s => ({ ...s, [komponenId]: new Date().toISOString() }))
    persistDb()
    onTick()
  }

  const missingKomponen = allKomponen.filter(k => !hasil?.nilaiPerKomponen?.[k.id])

  if (!pend || !cs) return (
    <div className="flex items-center justify-center h-full text-sm text-gray-400">
      Pilih peserta dari daftar
    </div>
  )

  return (
    <div className="flex flex-col h-full px-6 py-4 gap-4 overflow-y-auto">
      {/* Header */}
      <div>
        <h2 className="font-bold text-gray-900 text-base">{cs.nama_lengkap}</h2>
        <p className="text-xs text-gray-400">{pend.nomor_pendaftaran} · {lembaga?.singkatan} · {gelombang?.nama}</p>
      </div>

      {/* Warning panitia mode */}
      {mode === 'panitia' && missingKomponen.length > 0 && (
        <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-xl px-3 py-2">
          <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
          <p className="text-xs text-yellow-700">
            Komponen belum dinilai: {missingKomponen.map(k => k.nama).join(', ')}
          </p>
        </div>
      )}

      {/* Finalized badge */}
      {isFinalized && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 font-semibold">
          Sudah Difinalisasi Panitia — nilai terkunci
        </div>
      )}

      {/* Komponen list */}
      <div className="space-y-4">
        {displayKomponen.map(komp => {
          const existing = hasil?.nilaiPerKomponen?.[komp.id]
          const inputVal = inputs[komp.id] ?? ''
          const savedTs = savedAt[komp.id]
          const numVal = parseFloat(inputVal)
          const isValid = !isNaN(numVal) && numVal >= 0 && numVal <= 100
          const unchanged = existing && String(existing.nilai) === inputVal

          return (
            <div key={komp.id} className="bg-gray-50 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-900">{komp.nama} <span className="font-normal text-gray-400">({komp.bobot}%)</span></p>
                {existing && (
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isFinalized ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {isFinalized ? 'Final' : 'Draft'}
                  </span>
                )}
              </div>

              {mode === 'penguji' && !isFinalized ? (
                <div className="space-y-2">
                  <input
                    type="number" min="0" max="100"
                    value={inputVal}
                    onChange={e => setInputs(s => ({ ...s, [komp.id]: e.target.value }))}
                    className="w-24 border border-gray-200 rounded-lg px-2.5 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="0–100"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => simpanNilai(komp.id)}
                      disabled={!isValid || unchanged}
                      className="text-xs bg-primary-600 text-white font-medium px-3 py-1.5 rounded-lg hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Simpan Nilai
                    </button>
                    {savedTs && (
                      <p className="text-xs text-gray-400">Disimpan {formatTanggalPendek(savedTs)}</p>
                    )}
                  </div>
                  {existing?.editLog && existing.editLog.length > 0 && (
                    <div className="mt-1 space-y-0.5">
                      <p className="text-xs text-gray-400 font-medium">Riwayat edit:</p>
                      {existing.editLog.map((log, i) => (
                        <p key={i} className="text-xs text-gray-400">
                          {log.nilaiLama} → {log.nilaiBaru} · {formatTanggalPendek(log.editedAt)}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className={`text-3xl font-bold ${existing ? 'text-gray-900' : 'text-gray-300'}`}>
                    {existing?.nilai ?? '—'}
                  </span>
                  {existing && savedTs && (
                    <p className="text-xs text-gray-400">Disimpan {formatTanggalPendek(savedTs)}</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
