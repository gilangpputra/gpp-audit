import { useState } from 'react'
import { UserCheck, Loader2, Check, AlertCircle } from 'lucide-react'
import { db, formatTanggal, generateId, persistDb } from '@shared/index'
import type { MasterSantri, WalletSantri, AkunOrtu, AkunSantri, RiwayatKelas, AlokasiKamar } from '@shared/types'

type OnboardingForm = {
  nis: string
  kelas: string
  tanggal_masuk: string
  kamar_asrama: string
}

export function PpsbOnboardingPage() {
  const [forms, setForms] = useState<Record<string, OnboardingForm>>({})
  const [committing, setCommitting] = useState<Record<string, boolean>>({})
  const [committed, setCommitted] = useState<Record<string, boolean>>({})
  const [nextNisCounter, setNextNisCounter] = useState(db.masterSantri.length + 1)

  // Pendaftaran siap onboarding: status DAFTAR_ULANG, belum di buku induk
  const antrian = db.pendaftaran
    .filter(p => p.status === 'DAFTAR_ULANG')
    .map(p => {
      const cs = db.calonSantri.find(c => c.id === p.calon_santri_id)
      const lul = db.kelulusan.find(k => k.pendaftaran_id === p.id)
      return { p, cs, lul }
    })

  function getForm(pendId: string): OnboardingForm {
    if (forms[pendId]) return forms[pendId]
    const year = new Date().getFullYear()
    const nis = `${year}${String(nextNisCounter).padStart(3, '0')}`
    return {
      nis,
      kelas: 'VII-A',
      tanggal_masuk: `${year + 1}-07-14`,
      kamar_asrama: '',
    }
  }

  function updateForm(pendId: string, field: keyof OnboardingForm, val: string) {
    setForms(s => ({
      ...s,
      [pendId]: { ...getForm(pendId), [field]: val }
    }))
  }

  async function commitSantri(pendId: string, cs: ReturnType<typeof db.calonSantri.find>) {
    if (!cs) return
    const form = getForm(pendId)
    if (!form.nis || !form.kelas || !form.tanggal_masuk) return

    setCommitting(s => ({ ...s, [pendId]: true }))
    await new Promise(r => setTimeout(r, 1000))

    // ATOMIC: Commit ke master santri + update status pendaftaran
    const newSantri: MasterSantri = {
      id: `santri-${Date.now()}`,
      pendaftaran_id: pendId,
      nis: form.nis,
      nama_lengkap: cs.nama_lengkap,
      nik: cs.nik,
      tempat_lahir: cs.tempat_lahir,
      tanggal_lahir: cs.tanggal_lahir,
      jenis_kelamin: cs.jenis_kelamin,
      lembaga_id: cs.lembaga_id,
      kelas: form.kelas,
      tanggal_masuk: form.tanggal_masuk,
      kamar_asrama: form.kamar_asrama || undefined,
      status: 'AKTIF',
      nama_ayah: cs.nama_ayah,
      nama_ibu: cs.nama_ibu,
      no_hp_ortu: cs.no_hp_ortu,
      email_ortu: cs.email_ortu,
      alamat: cs.alamat,
      created_at: new Date().toISOString(),
    }
    db.masterSantri.push(newSantri)

    // Update status pendaftaran → AKTIF
    const pend = db.pendaftaran.find(p => p.id === pendId)
    if (pend) {
      pend.status = 'AKTIF'
      pend.nis = form.nis
      pend.kelas = form.kelas
      pend.tanggal_masuk = form.tanggal_masuk
      pend.kamar_asrama = form.kamar_asrama || undefined
    }

    // O6: Lookup nominal SPP dari jenisTagihan (bukan hardcode)
    const sppDefault = db.jenisTagihan.find(
      j => j.nama.toLowerCase().includes('spp') && j.status === 'Aktif'
    )?.nominalDefault ?? 750000

    // Auto-create tagihan SPP bulan pertama
    const tagihanSPP = {
      id: `tag-spp-${Date.now()}`,
      santri_id: newSantri.id,
      tipe: 'SPP' as const,
      nama_tagihan: 'SPP Bulan Pertama',
      nominal: sppDefault,
      nominal_dibayar: 0,
      status: 'UNPAID' as const,
      jatuh_tempo: `${form.tanggal_masuk.slice(0, 7)}-10`,
      created_at: new Date().toISOString(),
      created_by: 'SYSTEM',
    }
    db.tagihan.push(tagihanSPP)

    // Buat wallet santri jika belum ada
    if (!db.wallet.find(w => w.santri_id === newSantri.id)) {
      const newWallet: WalletSantri = {
        id: generateId('wallet'),
        santri_id: newSantri.id,
        saldo: 0,
        status: 'AKTIF',
        mutasi: [],
        updated_at: new Date().toISOString(),
      }
      db.wallet.push(newWallet)
    }

    // O1: Auto-create/update AkunOrtu
    const emailOrtu = cs.email_ortu
    if (emailOrtu) {
      const existingAkunOrtu = db.akunOrtu.find(a => a.email === emailOrtu)
      if (existingAkunOrtu) {
        if (!existingAkunOrtu.santriIds.includes(newSantri.id)) {
          existingAkunOrtu.santriIds.push(newSantri.id)
          existingAkunOrtu.updatedAt = new Date().toISOString()
        }
      } else {
        const newAkunOrtu: AkunOrtu = {
          id: generateId('akun-ortu'),
          email: emailOrtu,
          namaLengkap: cs.nama_ayah || 'Orang Tua Santri',
          noHp: cs.no_hp_ortu || '',
          santriIds: [newSantri.id],
          isAktif: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        db.akunOrtu.push(newAkunOrtu)
      }
    }

    // O2: Auto-create AkunSantri untuk Student Portal
    const newAkunSantri: AkunSantri = {
      id: generateId('akun-santri'),
      santriId: newSantri.id,
      nis: form.nis,
      email: `${form.nis}@santri.madinatunnajah.com`,
      password: form.nis,
      isAktif: true,
      createdAt: new Date().toISOString(),
    }
    db.akunSantri.push(newAkunSantri)

    // O3: Push riwayatKelas — entry masuk pertama
    const lembagaId = cs.lembaga_id || (db.kelas.find(k => k.nama === form.kelas)?.lembagaId ?? '')
    const riwayat: RiwayatKelas = {
      id: generateId('rk'),
      santri_id: newSantri.id,
      kelas_lama: form.kelas,
      lembaga_id_lama: lembagaId as import('@shared/types').LembagaId,
      kelas_baru: form.kelas,
      lembaga_id_baru: lembagaId as import('@shared/types').LembagaId,
      tanggal: form.tanggal_masuk || new Date().toISOString().slice(0, 10),
      diubah_oleh: 'SYSTEM',
      alasan: 'Masuk Pesantren — Onboarding',
    }
    db.riwayatKelas.push(riwayat)

    // O4: Link kamar — push AlokasiKamar + increment jumlahIsi
    if (form.kamar_asrama) {
      const kamarTarget = db.kamar.find(k => k.id === form.kamar_asrama)
      if (kamarTarget) {
        const alokasi: AlokasiKamar = {
          id: generateId('alok'),
          santriId: newSantri.id,
          kamarId: kamarTarget.id,
          asramaId: kamarTarget.asramaId,
          tanggalMasuk: form.tanggal_masuk || new Date().toISOString().slice(0, 10),
          status: 'AKTIF',
          createdBy: 'SYSTEM',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        db.alokasiKamar.push(alokasi)
        kamarTarget.jumlahIsi += 1
      }
    }

    persistDb()

    setCommitting(s => ({ ...s, [pendId]: false }))
    setCommitted(s => ({ ...s, [pendId]: true }))
    setNextNisCounter(c => c + 1)
  }

  const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Onboarding ke Buku Induk</h1>
        <p className="text-sm text-gray-500">
          Commit data santri baru yang sudah daftar ulang ke Buku Induk.
        </p>
      </div>

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
        <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800">
          <p className="font-semibold mb-0.5">Proses ini bersifat atomik</p>
          <p className="text-blue-700">Setelah commit: santri masuk Buku Induk, NIS digenerate, tagihan SPP pertama dibuat otomatis, akun wallet + portal santri dibuat, dan akun orang tua dihubungkan otomatis.</p>
        </div>
      </div>

      {antrian.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
          <UserCheck className="w-10 h-10 text-green-400 mx-auto mb-3" />
          <p className="font-semibold text-gray-900">Tidak ada pendaftar yang menunggu onboarding</p>
          <p className="text-sm text-gray-400 mt-1">Semua peserta yang daftar ulang sudah dicommit ke buku induk.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {antrian.map(({ p, cs, lul }) => {
            const isCommitted = committed[p.id]
            const isCommitting = committing[p.id]
            const form = getForm(p.id)

            if (isCommitted) {
              return (
                <div key={p.id} className="bg-green-50 border border-green-200 rounded-2xl p-5 flex items-center gap-3">
                  <Check className="w-6 h-6 text-green-600 shrink-0" />
                  <div>
                    <p className="font-semibold text-green-800">{cs?.nama_lengkap} — Berhasil dicommit</p>
                    <p className="text-sm text-green-600">NIS: {form.nis} · Kelas: {form.kelas} · Tagihan SPP pertama sudah dibuat.</p>
                  </div>
                </div>
              )
            }

            return (
              <div key={p.id} className="bg-white rounded-2xl border border-gray-100 p-5">
                {/* Header */}
                <div className="flex items-start justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                      <span className="text-primary-700 font-bold">{cs?.nama_lengkap.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{cs?.nama_lengkap}</p>
                      <p className="text-xs text-gray-400">{p.nomor_pendaftaran} · {cs?.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</p>
                    </div>
                  </div>
                  {lul && (
                    <span className="text-xs bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded-full">
                      Ranking #{lul.ranking}
                    </span>
                  )}
                </div>

                {/* Data ringkas calon santri */}
                <div className="grid grid-cols-2 gap-2 mb-5 p-3 bg-gray-50 rounded-xl text-sm">
                  <div><span className="text-gray-400">Asal: </span><span className="text-gray-700">{cs?.asal_sekolah}</span></div>
                  <div><span className="text-gray-400">Lahir: </span><span className="text-gray-700">{cs?.tanggal_lahir}</span></div>
                  <div><span className="text-gray-400">Ayah: </span><span className="text-gray-700">{cs?.nama_ayah}</span></div>
                  <div><span className="text-gray-400">HP Ortu: </span><span className="text-gray-700">{cs?.no_hp_ortu}</span></div>
                </div>

                {/* Form onboarding */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">NIS (auto)</label>
                    <input
                      value={form.nis}
                      onChange={e => updateForm(p.id, 'nis', e.target.value)}
                      className={inputCls}
                      placeholder="2026001"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Kelas</label>
                    <select
                      value={form.kelas}
                      onChange={e => updateForm(p.id, 'kelas', e.target.value)}
                      className={inputCls + ' bg-white'}
                    >
                      {['VII-A','VII-B','VII-C','VIII-A','VIII-B','IX-A','X-A','XI-A','XII-A'].map(k => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal Masuk</label>
                    <input
                      type="date"
                      value={form.tanggal_masuk}
                      onChange={e => updateForm(p.id, 'tanggal_masuk', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Kamar Asrama</label>
                    <select
                      value={form.kamar_asrama}
                      onChange={e => updateForm(p.id, 'kamar_asrama', e.target.value)}
                      className={inputCls + ' bg-white'}
                    >
                      <option value="">-- Pilih Kamar (opsional) --</option>
                      {db.kamar.filter(k => k.isAktif && k.jumlahIsi < k.kapasitas).map(k => (
                        <option key={k.id} value={k.id}>
                          {k.namaKamar} ({k.jumlahIsi}/{k.kapasitas})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  onClick={() => commitSantri(p.id, cs)}
                  disabled={isCommitting || !form.nis || !form.kelas}
                  className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white font-semibold py-2.5 rounded-xl hover:bg-primary-700 disabled:opacity-60 transition-colors"
                >
                  {isCommitting
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Memproses...</>
                    : <><UserCheck className="w-4 h-4" /> Commit ke Buku Induk</>
                  }
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
