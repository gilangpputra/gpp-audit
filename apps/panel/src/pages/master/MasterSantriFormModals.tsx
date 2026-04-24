import { useState } from 'react'
import { X } from 'lucide-react'
import { db, persistDb, generateId } from '@shared/index'
import type { MasterSantri, LembagaId, GolonganDarah } from '@shared/types'
import { ModalShell } from './MasterSantriEditModals'
import { useAuthPanel } from '../../store/authStore'

const inputCls = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500'
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      {children}
    </div>
  )
}

// ─── EDIT DATA LENGKAP + AUDIT TRAIL (Flow G) ─────────────────────────────────

export function EditDataLengkapModal({ santri, onClose, onSaved }: { santri: MasterSantri; onClose: () => void; onSaved: (s: MasterSantri) => void }) {
  const { session } = useAuthPanel()
  const [f, setF] = useState({
    nama_lengkap: santri.nama_lengkap,
    nama_panggilan: santri.nama_panggilan ?? '',
    nik: santri.nik,
    nisn: santri.nisn ?? '',
    tempat_lahir: santri.tempat_lahir,
    tanggal_lahir: santri.tanggal_lahir,
    jenis_kelamin: santri.jenis_kelamin as 'L' | 'P',
    golongan_darah: santri.golongan_darah ?? '' as GolonganDarah | '',
    alergi: santri.alergi ?? '',
    riwayat_penyakit: santri.riwayat_penyakit ?? '',
    kontak_darurat: santri.kontak_darurat ?? '',
    ukuran_seragam: santri.ukuran_seragam ?? '',
  })
  const [alasan, setAlasan] = useState('')
  const [err, setErr] = useState('')

  const up = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF(p => ({ ...p, [key]: e.target.value }))

  const save = () => {
    if (!alasan.trim()) { setErr('Alasan koreksi wajib diisi'); return }
    const dup = db.masterSantri.find(x => x.nik === f.nik && x.id !== santri.id)
    if (dup) { setErr('NIK sudah terdaftar di santri lain'); return }

    const s = db.masterSantri.find(x => x.id === santri.id)!
    const before = { nama_lengkap: s.nama_lengkap, nik: s.nik, nisn: s.nisn, tempat_lahir: s.tempat_lahir, tanggal_lahir: s.tanggal_lahir, jenis_kelamin: s.jenis_kelamin, golongan_darah: s.golongan_darah, alergi: s.alergi, riwayat_penyakit: s.riwayat_penyakit, kontak_darurat: s.kontak_darurat, ukuran_seragam: s.ukuran_seragam }
    Object.assign(s, { ...f, golongan_darah: f.golongan_darah || undefined, nisn: f.nisn || undefined, nama_panggilan: f.nama_panggilan || undefined, alergi: f.alergi || undefined, riwayat_penyakit: f.riwayat_penyakit || undefined, kontak_darurat: f.kontak_darurat || undefined, ukuran_seragam: f.ukuran_seragam || undefined })
    db.auditLog.push({ id: generateId('log'), aktor_id: session?.user.id ?? 'system', aktor_tipe: 'STAF', aksi: 'KOREKSI_DATA', target_id: santri.id, target_tipe: 'MasterSantri', detail: { before, after: { ...f }, alasan }, created_at: new Date().toISOString() })
    persistDb()
    onSaved({ ...santri, ...s })
  }

  const DARAH: GolonganDarah[] = ['A', 'B', 'AB', 'O', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <h3 className="font-bold text-gray-900">Edit Data Lengkap</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="overflow-y-auto px-6 py-4 space-y-4 flex-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Biodata</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nama Lengkap" required><input className={inputCls} value={f.nama_lengkap} onChange={up('nama_lengkap')} /></Field>
            <Field label="Nama Panggilan"><input className={inputCls} value={f.nama_panggilan} onChange={up('nama_panggilan')} /></Field>
            <Field label="NIK" required><input className={inputCls} value={f.nik} onChange={up('nik')} maxLength={16} /></Field>
            <Field label="NISN"><input className={inputCls} value={f.nisn} onChange={up('nisn')} maxLength={10} /></Field>
            <Field label="Tempat Lahir" required><input className={inputCls} value={f.tempat_lahir} onChange={up('tempat_lahir')} /></Field>
            <Field label="Tanggal Lahir" required><input className={inputCls} type="date" value={f.tanggal_lahir} onChange={up('tanggal_lahir')} /></Field>
            <Field label="Jenis Kelamin" required>
              <select className={inputCls} value={f.jenis_kelamin} onChange={up('jenis_kelamin')}>
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </Field>
            <Field label="Gol. Darah">
              <select className={inputCls} value={f.golongan_darah} onChange={up('golongan_darah')}>
                <option value="">— tidak diketahui —</option>
                {DARAH.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>
          </div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider pt-1">Kesehatan</p>
          <div className="space-y-3">
            <Field label="Alergi"><input className={inputCls} value={f.alergi} onChange={up('alergi')} placeholder="Contoh: Udang, debu" /></Field>
            <Field label="Riwayat Penyakit"><textarea className={inputCls} rows={2} value={f.riwayat_penyakit} onChange={up('riwayat_penyakit')} /></Field>
            <Field label="Kontak Darurat"><input className={inputCls} value={f.kontak_darurat} onChange={up('kontak_darurat')} placeholder="Nama (Hubungan) — No HP" /></Field>
            <Field label="Ukuran Seragam"><input className={inputCls} value={f.ukuran_seragam} onChange={up('ukuran_seragam')} placeholder="Contoh: Baju M, Celana 30" /></Field>
          </div>
          <Field label="Alasan Koreksi" required>
            <textarea
              className={`${inputCls} ${err ? 'border-red-400 focus:ring-red-400' : ''}`}
              rows={2} value={alasan}
              onChange={e => { setAlasan(e.target.value); if (e.target.value.trim()) setErr('') }}
              placeholder="Jelaskan alasan perubahan data ini..." />
          </Field>
        </div>
        <div className="px-6 py-4 border-t border-gray-100 shrink-0">
          {err && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">
              <span className="text-red-500 text-sm">⚠</span>
              <p className="text-xs text-red-600 font-medium">{err}</p>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
            <button onClick={save} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Simpan & Catat Audit</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── EDIT KELAS + RIWAYAT KELAS (Flow I) ─────────────────────────────────────

export function EditKelasModal({ santri, onClose, onSaved }: { santri: MasterSantri; onClose: () => void; onSaved: (s: MasterSantri) => void }) {
  const { session } = useAuthPanel()
  const [lembagaId, setLembagaId] = useState<LembagaId>(santri.lembaga_id)
  const [kelasNama, setKelasNama] = useState('')
  const [alasan, setAlasan] = useState('')
  const [err, setErr] = useState('')

  const kelasList = db.kelas.filter(k => k.lembagaId === lembagaId && k.isActive)

  const save = () => {
    if (!kelasNama) { setErr('Pilih kelas terlebih dahulu'); return }
    if (kelasNama === santri.kelas && lembagaId === santri.lembaga_id) { setErr('Kelas tidak berubah'); return }

    db.riwayatKelas.push({ id: generateId('rk'), santri_id: santri.id, kelas_lama: santri.kelas, lembaga_id_lama: santri.lembaga_id, kelas_baru: kelasNama, lembaga_id_baru: lembagaId, tanggal: new Date().toISOString().split('T')[0], diubah_oleh: session?.user.id ?? 'system', alasan: alasan || undefined })
    const s = db.masterSantri.find(x => x.id === santri.id)!
    s.kelas = kelasNama
    s.lembaga_id = lembagaId
    persistDb()
    onSaved({ ...santri, kelas: kelasNama, lembaga_id: lembagaId })
  }

  return (
    <ModalShell title="Ubah Kelas Santri" onClose={onClose}>
      <div className="space-y-3">
        <Field label="Lembaga" required>
          <select className={inputCls} value={lembagaId} onChange={e => { setLembagaId(e.target.value as LembagaId); setKelasNama(''); setErr('') }}>
            {db.lembaga.filter(l => l.aktif).map(l => <option key={l.id} value={l.id}>{l.nama}</option>)}
          </select>
        </Field>
        <Field label="Kelas Baru" required>
          <select className={inputCls} value={kelasNama} onChange={e => { setKelasNama(e.target.value); setErr('') }}>
            <option value="">— pilih kelas —</option>
            {kelasList.length === 0 && <option disabled>Belum ada kelas dikonfigurasi</option>}
            {kelasList.map(k => <option key={k.id} value={k.nama}>{k.nama}</option>)}
          </select>
        </Field>
        <Field label="Alasan (opsional)">
          <input className={inputCls} value={alasan} onChange={e => setAlasan(e.target.value)} placeholder="Contoh: Kenaikan Kelas TA 2026/2027" />
        </Field>
        <p className="text-xs text-gray-400">Kelas saat ini: <strong>{santri.lembaga_id} {santri.kelas}</strong></p>
        {err && <p className="text-xs text-red-500">{err}</p>}
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
        <button onClick={save} disabled={!kelasNama} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">Simpan</button>
      </div>
    </ModalShell>
  )
}

// ─── TAMBAH SANTRI MANUAL (Flow J) ────────────────────────────────────────────

export function TambahSantriModal({ onClose, onSaved }: { onClose: () => void; onSaved: (s: MasterSantri) => void }) {
  const [tabIdx, setTabIdx] = useState(0)
  const [bio, setBio] = useState({ nama_lengkap: '', nama_panggilan: '', nik: '', tempat_lahir: '', tanggal_lahir: '', jenis_kelamin: 'L' as 'L' | 'P', lembaga_id: 'MTs' as LembagaId, kelas: '', tanggal_masuk: new Date().toISOString().split('T')[0], alasan_masuk: 'Transfer dari pesantren lain' })
  const [ortu, setOrtu] = useState({ nama_ayah: '', nama_ibu: '', no_hp_ortu: '', email_ortu: '', alamat: '' })
  const [err, setErr] = useState('')

  const upBio = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setBio(p => ({ ...p, [k]: e.target.value }))
  const upOrtu = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setOrtu(p => ({ ...p, [k]: e.target.value }))

  const validateBio = () => {
    if (!bio.nama_lengkap.trim()) { setErr('Nama lengkap wajib diisi'); return false }
    if (!bio.nik.trim()) { setErr('NIK wajib diisi'); return false }
    if (!bio.kelas.trim()) { setErr('Kelas wajib diisi'); return false }
    if (!bio.tanggal_masuk) { setErr('Tanggal masuk wajib diisi'); return false }
    const dup = db.masterSantri.find(s => s.nik === bio.nik)
    if (dup) { setErr('NIK sudah terdaftar santri lain'); return false }
    setErr('')
    return true
  }

  const save = () => {
    if (!validateBio()) { setTabIdx(0); return }
    // Generate NIS: max NIS numerik + 1, format 7 digit
    const maxNis = db.masterSantri.reduce((m, s) => Math.max(m, parseInt(s.nis) || 0), 0)
    const nis = String(maxNis + 1).padStart(7, '0')
    const now = new Date().toISOString()
    const newSantri: MasterSantri = {
      id: generateId('santri'), pendaftaran_id: `MANUAL-${generateId('m').slice(0, 8)}`,
      nis, status: 'AKTIF', created_at: now,
      nama_lengkap: bio.nama_lengkap, nama_panggilan: bio.nama_panggilan || undefined,
      nik: bio.nik, tempat_lahir: bio.tempat_lahir, tanggal_lahir: bio.tanggal_lahir,
      jenis_kelamin: bio.jenis_kelamin, lembaga_id: bio.lembaga_id, kelas: bio.kelas,
      tanggal_masuk: bio.tanggal_masuk,
      nama_ayah: ortu.nama_ayah, nama_ibu: ortu.nama_ibu,
      no_hp_ortu: ortu.no_hp_ortu, email_ortu: ortu.email_ortu, alamat: ortu.alamat,
    }
    db.masterSantri.push(newSantri)
    persistDb()
    onSaved(newSantri)
  }

  const ALASAN = ['Transfer dari pesantren lain', 'Masuk langsung tanpa PPSB', 'Lainnya']
  const kelasList = db.kelas.filter(k => k.lembagaId === bio.lembaga_id && k.isActive)

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <h3 className="font-bold text-gray-900">Tambah Santri Manual</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        {/* Tabs */}
        <div className="flex px-6 border-b border-gray-100 shrink-0">
          {['Biodata', 'Orang Tua'].map((t, i) => (
            <button key={t} onClick={() => { if (i === 1 && !validateBio()) return; setTabIdx(i) }}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tabIdx === i ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500'}`}>
              {t}
            </button>
          ))}
        </div>
        <div className="overflow-y-auto px-6 py-4 space-y-3 flex-1">
          {tabIdx === 0 && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Nama Lengkap" required><input className={inputCls} value={bio.nama_lengkap} onChange={upBio('nama_lengkap')} /></Field>
                <Field label="Nama Panggilan"><input className={inputCls} value={bio.nama_panggilan} onChange={upBio('nama_panggilan')} /></Field>
                <Field label="NIK" required><input className={inputCls} value={bio.nik} onChange={upBio('nik')} maxLength={16} /></Field>
                <Field label="Jenis Kelamin" required>
                  <select className={inputCls} value={bio.jenis_kelamin} onChange={upBio('jenis_kelamin')}>
                    <option value="L">Laki-laki</option><option value="P">Perempuan</option>
                  </select>
                </Field>
                <Field label="Tempat Lahir"><input className={inputCls} value={bio.tempat_lahir} onChange={upBio('tempat_lahir')} /></Field>
                <Field label="Tanggal Lahir"><input className={inputCls} type="date" value={bio.tanggal_lahir} onChange={upBio('tanggal_lahir')} /></Field>
                <Field label="Lembaga" required>
                  <select className={inputCls} value={bio.lembaga_id} onChange={upBio('lembaga_id')}>
                    {db.lembaga.filter(l => l.aktif).map(l => <option key={l.id} value={l.id}>{l.nama}</option>)}
                  </select>
                </Field>
                <Field label="Kelas" required>
                  {kelasList.length > 0 ? (
                    <select className={inputCls} value={bio.kelas} onChange={upBio('kelas')}>
                      <option value="">— pilih kelas —</option>
                      {kelasList.map(k => <option key={k.id} value={k.nama}>{k.nama}</option>)}
                    </select>
                  ) : (
                    <input className={inputCls} value={bio.kelas} onChange={upBio('kelas')} placeholder="Ketik nama kelas (contoh: VII-A)" />
                  )}
                </Field>
                <Field label="Tanggal Masuk" required><input className={inputCls} type="date" value={bio.tanggal_masuk} onChange={upBio('tanggal_masuk')} /></Field>
                <Field label="Alasan Masuk" required>
                  <select className={inputCls} value={bio.alasan_masuk} onChange={upBio('alasan_masuk')}>
                    {ALASAN.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </Field>
              </div>
            </>
          )}
          {tabIdx === 1 && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Nama Ayah"><input className={inputCls} value={ortu.nama_ayah} onChange={upOrtu('nama_ayah')} /></Field>
                <Field label="Nama Ibu"><input className={inputCls} value={ortu.nama_ibu} onChange={upOrtu('nama_ibu')} /></Field>
              </div>
              <Field label="No. HP Ortu"><input className={inputCls} value={ortu.no_hp_ortu} onChange={upOrtu('no_hp_ortu')} /></Field>
              <Field label="Email Ortu"><input className={inputCls} type="email" value={ortu.email_ortu} onChange={upOrtu('email_ortu')} /></Field>
              <Field label="Alamat"><textarea className={inputCls} rows={2} value={ortu.alamat} onChange={upOrtu('alamat')} /></Field>
            </>
          )}
          {err && <p className="text-xs text-red-500">{err}</p>}
        </div>
        <div className="flex justify-between px-6 py-4 border-t border-gray-100 shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
          <div className="flex gap-2">
            {tabIdx === 0 && <button onClick={() => { if (validateBio()) setTabIdx(1) }} className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Lanjut →</button>}
            {tabIdx === 1 && (
              <>
                <button onClick={() => setTabIdx(0)} className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">← Kembali</button>
                <button onClick={save} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Simpan & Daftarkan</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── RE-ENTRY (Flow D) ────────────────────────────────────────────────────────

export function ReentryModal({ santri, onClose, onSaved }: { santri: MasterSantri; onClose: () => void; onSaved: (updated: MasterSantri) => void }) {
  const activeTa = db.tahunAjaran.find(t => t.status === 'AKTIF')
  const [selectedLembaga, setSelectedLembaga] = useState<LembagaId>(santri.lembaga_id)
  const [selectedKelasId, setSelectedKelasId] = useState('')
  const [tanggalMasuk, setTanggalMasuk] = useState(new Date().toISOString().slice(0, 10))
  const [alasan, setAlasan] = useState('')

  const kelasList = db.kelas.filter(
    k => k.isActive && k.tahunAjaranId === activeTa?.id && k.lembagaId === selectedLembaga
  )

  const handleSave = () => {
    const kelasBaru = kelasList.find(k => k.id === selectedKelasId)
    const kelasNama = kelasBaru?.nama ?? selectedKelasId

    db.riwayatKelas.push({
      id: generateId('rk'),
      santri_id: santri.id,
      kelas_lama: santri.kelas,
      lembaga_id_lama: santri.lembaga_id,
      kelas_baru: kelasNama,
      lembaga_id_baru: selectedLembaga,
      tanggal: tanggalMasuk,
      diubah_oleh: 'Admin',
      alasan: alasan || `Re-entry dari status ${santri.status}`,
    })

    const idx = db.masterSantri.findIndex(s => s.id === santri.id)
    const updated: MasterSantri = {
      ...db.masterSantri[idx],
      status: 'AKTIF',
      kelas: kelasNama,
      lembaga_id: selectedLembaga,
      tanggal_masuk: tanggalMasuk,
      tanggal_keluar: undefined,
    }
    db.masterSantri[idx] = updated
    persistDb()
    onSaved(updated)
  }

  const canSave = !!(tanggalMasuk && (kelasList.length === 0 || selectedKelasId))

  return (
    <ModalShell title="Daftarkan Ulang Santri" onClose={onClose}>
      <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-sm text-amber-800">
        <span className="font-medium">{santri.nama_lengkap}</span> akan diaktifkan kembali dari status{' '}
        <span className="font-semibold">{santri.status}</span>.
      </div>

      <Field label="Lembaga Tujuan" required>
        <select className={inputCls} value={selectedLembaga}
          onChange={e => { setSelectedLembaga(e.target.value as LembagaId); setSelectedKelasId('') }}>
          {db.lembaga.filter(l => l.aktif).map(l => <option key={l.id} value={l.id}>{l.nama}</option>)}
        </select>
      </Field>

      <Field label="Kelas" required>
        {kelasList.length > 0 ? (
          <select className={inputCls} value={selectedKelasId} onChange={e => setSelectedKelasId(e.target.value)}>
            <option value="">— Pilih Kelas —</option>
            {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </select>
        ) : (
          <input className={inputCls} type="text" value={selectedKelasId}
            onChange={e => setSelectedKelasId(e.target.value)}
            placeholder="Ketik nama kelas (contoh: X-A)" />
        )}
        {!activeTa && <p className="text-xs text-amber-600 mt-1">Tidak ada tahun ajaran aktif — masukkan kelas manual.</p>}
      </Field>

      <Field label="Tanggal Masuk Kembali" required>
        <input className={inputCls} type="date" value={tanggalMasuk} onChange={e => setTanggalMasuk(e.target.value)} />
      </Field>

      <Field label="Alasan (opsional)">
        <textarea className={inputCls} rows={2} value={alasan} onChange={e => setAlasan(e.target.value)}
          placeholder="Pindah kembali / Lanjut jenjang MA / ..." />
      </Field>

      <div className="flex gap-2 pt-1">
        <button onClick={onClose} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Batal</button>
        <button onClick={handleSave} disabled={!canSave}
          className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
          Aktifkan Kembali
        </button>
      </div>
    </ModalShell>
  )
}
