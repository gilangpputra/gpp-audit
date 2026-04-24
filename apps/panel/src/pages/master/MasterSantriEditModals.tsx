import { useState } from 'react'
import { X, AlertTriangle, Upload } from 'lucide-react'
import { db, persistDb, generateId } from '@shared/index'
import type { MasterSantri } from '@shared/types'
import { useAuthPanel } from '../../store/authStore'

// ─── SHARED SHELL ─────────────────────────────────────────────────────────────

export function ModalShell({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-900">{title}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400 hover:text-gray-600" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      {children}
    </div>
  )
}

const inputCls = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500'

// ─── EDIT KONTAK ORTU (Flow E) ────────────────────────────────────────────────

export function EditKontakModal({ santri, onClose, onSaved }: { santri: MasterSantri; onClose: () => void; onSaved: (s: MasterSantri) => void }) {
  const { session } = useAuthPanel()
  const [f, setF] = useState({ nama_ayah: santri.nama_ayah, nama_ibu: santri.nama_ibu, no_hp_ortu: santri.no_hp_ortu, email_ortu: santri.email_ortu, alamat: santri.alamat })
  const [alasan, setAlasan] = useState('')
  const [err, setErr] = useState('')

  const save = () => {
    if (!alasan.trim()) { setErr('Alasan perubahan wajib diisi'); return }
    if (!f.email_ortu.includes('@')) { setErr('Format email tidak valid'); return }
    const dup = db.akunOrtu.find(a => a.email === f.email_ortu && a.email !== santri.email_ortu)
    if (dup) { setErr('Email sudah digunakan akun lain'); return }
    const s = db.masterSantri.find(x => x.id === santri.id)!
    const before = { nama_ayah: s.nama_ayah, nama_ibu: s.nama_ibu, no_hp_ortu: s.no_hp_ortu, email_ortu: s.email_ortu, alamat: s.alamat }
    Object.assign(s, f)
    if (f.email_ortu !== santri.email_ortu) {
      const ao = db.akunOrtu.find(a => a.email === santri.email_ortu)
      if (ao) ao.email = f.email_ortu
    }
    db.auditLog.push({ id: generateId('log'), aktor_id: session?.user.id ?? 'system', aktor_tipe: 'STAF', aksi: 'EDIT_KONTAK_ORTU', target_id: santri.id, target_tipe: 'MasterSantri', detail: { before, after: { ...f }, alasan }, created_at: new Date().toISOString() })
    persistDb()
    onSaved({ ...santri, ...f })
  }

  return (
    <ModalShell title="Edit Kontak Orang Tua" onClose={onClose}>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Nama Ayah" required><input className={inputCls} value={f.nama_ayah} onChange={e => setF(p => ({ ...p, nama_ayah: e.target.value }))} /></Field>
          <Field label="Nama Ibu" required><input className={inputCls} value={f.nama_ibu} onChange={e => setF(p => ({ ...p, nama_ibu: e.target.value }))} /></Field>
        </div>
        <Field label="No. HP Ortu" required><input className={inputCls} value={f.no_hp_ortu} onChange={e => setF(p => ({ ...p, no_hp_ortu: e.target.value }))} /></Field>
        <Field label="Email Ortu" required><input className={inputCls} type="email" value={f.email_ortu} onChange={e => setF(p => ({ ...p, email_ortu: e.target.value }))} /></Field>
        <Field label="Alamat"><textarea className={inputCls} rows={2} value={f.alamat} onChange={e => setF(p => ({ ...p, alamat: e.target.value }))} /></Field>
        <Field label="Alasan Perubahan" required>
          <textarea className={`${inputCls} ${err && !alasan.trim() ? 'border-red-400 focus:ring-red-400' : ''}`}
            rows={2} value={alasan} placeholder="Jelaskan alasan perubahan kontak..."
            onChange={e => { setAlasan(e.target.value); if (e.target.value.trim()) setErr('') }} />
        </Field>
      </div>
      {err && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <span className="text-red-500 text-sm">⚠</span>
          <p className="text-xs text-red-600 font-medium">{err}</p>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
        <button onClick={save} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Simpan</button>
      </div>
    </ModalShell>
  )
}

// ─── EDIT WALI (Flow M) ───────────────────────────────────────────────────────

const HUBUNGAN_OPTS = ['Paman', 'Bibi', 'Kakek', 'Nenek', 'Kakak', 'Abang', 'Saudara', 'Tetangga', 'Lainnya']

function parseDataWali(raw?: string) {
  if (!raw) return { nama: '', hubungan: '', noHp: '' }
  // Format: "Nama (Hubungan) — NoHP"
  const match = raw.match(/^(.+?)\s*\((.+?)\)\s*[—\-]+\s*(.+)$/)
  if (match) return { nama: match[1].trim(), hubungan: match[2].trim(), noHp: match[3].trim() }
  return { nama: raw, hubungan: '', noHp: '' }
}

export function EditWaliModal({ santri, onClose, onSaved }: { santri: MasterSantri; onClose: () => void; onSaved: (s: MasterSantri) => void }) {
  const { session } = useAuthPanel()
  const parsed = parseDataWali(santri.data_wali)
  const [nama,     setNama]     = useState(parsed.nama)
  const [hubungan, setHubungan] = useState(parsed.hubungan)
  const [noHp,     setNoHp]     = useState(parsed.noHp)
  const [alasan,   setAlasan]   = useState('')
  const [err,      setErr]      = useState('')

  const formatted = nama.trim()
    ? `${nama.trim()}${hubungan ? ` (${hubungan})` : ''} — ${noHp.trim()}`
    : ''

  const save = () => {
    if (!alasan.trim()) { setErr('Alasan perubahan wajib diisi'); return }
    const s = db.masterSantri.find(x => x.id === santri.id)!
    const before = s.data_wali
    s.data_wali = formatted || undefined
    db.auditLog.push({ id: generateId('log'), aktor_id: session?.user.id ?? 'system', aktor_tipe: 'STAF', aksi: 'EDIT_DATA_WALI', target_id: santri.id, target_tipe: 'MasterSantri', detail: { before, after: formatted || undefined, alasan }, created_at: new Date().toISOString() })
    persistDb()
    onSaved({ ...santri, data_wali: formatted || undefined })
  }

  return (
    <ModalShell title="Edit Data Wali" onClose={onClose}>
      <div className="space-y-3">
        <Field label="Nama Wali">
          <input className={inputCls} value={nama} placeholder="Contoh: Ustaz Hasan"
            onChange={e => setNama(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Hubungan">
            <select className={inputCls} value={hubungan} onChange={e => setHubungan(e.target.value)}>
              <option value="">— pilih —</option>
              {HUBUNGAN_OPTS.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
          </Field>
          <Field label="No. HP Wali">
            <input className={inputCls} value={noHp} placeholder="0812xxxxx"
              onChange={e => setNoHp(e.target.value)} />
          </Field>
        </div>
        {formatted && (
          <p className="text-xs text-gray-400 bg-gray-50 rounded px-2 py-1">
            Akan disimpan sebagai: <span className="font-medium text-gray-600">{formatted}</span>
          </p>
        )}
        <Field label="Alasan Perubahan" required>
          <textarea className={`${inputCls} ${err && !alasan.trim() ? 'border-red-400 focus:ring-red-400' : ''}`}
            rows={2} value={alasan} placeholder="Jelaskan alasan perubahan data wali..."
            onChange={e => { setAlasan(e.target.value); if (e.target.value.trim()) setErr('') }} />
        </Field>
      </div>
      {err && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <span className="text-red-500 text-sm">⚠</span>
          <p className="text-xs text-red-600 font-medium">{err}</p>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
        <button onClick={save} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Simpan</button>
      </div>
    </ModalShell>
  )
}

// ─── UPDATE FOTO (Flow F) ─────────────────────────────────────────────────────

export function EditFotoModal({ santri, onClose, onSaved }: { santri: MasterSantri; onClose: () => void; onSaved: (s: MasterSantri) => void }) {
  const isImageData = (v?: string) => !!(v && (v.startsWith('data:image') || v.startsWith('http')))
  const [foto, setFoto] = useState(santri.foto ?? '')
  const [preview, setPreview] = useState<string | null>(isImageData(santri.foto) ? santri.foto! : null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      const result = ev.target?.result as string
      setFoto(result)
      setPreview(result)
    }
    reader.readAsDataURL(file)
  }

  const handleUrl = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    setFoto(v)
    setPreview(v.startsWith('http') ? v : null)
  }

  const save = () => {
    if (!foto.trim()) return
    const s = db.masterSantri.find(x => x.id === santri.id)!
    s.foto = foto.trim()
    persistDb()
    onSaved({ ...santri, foto: foto.trim() })
  }

  return (
    <ModalShell title="Update Foto Formal" onClose={onClose}>
      {/* Preview */}
      {preview ? (
        <div className="h-44 rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
          <img src={preview} alt="preview" className="w-full h-full object-cover"
            onError={() => setPreview(null)} />
        </div>
      ) : (
        <div className="h-44 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 flex flex-col items-center justify-center gap-2">
          <Upload className="w-8 h-8 text-gray-300" />
          <p className="text-sm text-gray-400">Belum ada foto</p>
        </div>
      )}

      {/* File picker */}
      <label className="flex items-center justify-center gap-2 w-full py-2 border border-primary-300 text-primary-600 rounded-lg text-sm font-medium cursor-pointer hover:bg-primary-50 transition-colors">
        <Upload className="w-4 h-4" />
        {preview ? 'Ganti Foto' : 'Pilih Foto dari Perangkat'}
        <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </label>

      {/* URL fallback */}
      <div>
        <p className="text-xs text-gray-400 mb-1">atau masukkan URL langsung</p>
        <input className={inputCls} placeholder="https://..." value={foto.startsWith('data:') ? '' : foto} onChange={handleUrl} />
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
        <button onClick={save} disabled={!foto.trim()} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">Simpan</button>
      </div>
    </ModalShell>
  )
}

// ─── UBAH STATUS (Flow UbahStatus) ────────────────────────────────────────────

const STATUS_OPTS: Record<string, { label: string; opts: Array<{ value: string; label: string; color?: string }> }> = {
  AKTIF:        { label: 'Aktif', opts: [{ value: 'CUTI', label: 'Cuti' }, { value: 'DISKORSING', label: 'Diskorsing' }, { value: 'DITANGGUHKAN', label: 'Ditangguhkan' }, { value: 'PINDAH', label: 'Pindah' }, { value: 'DIKELUARKAN', label: 'Keluarkan', color: 'text-red-600' }] },
  CUTI:         { label: 'Cuti',         opts: [{ value: 'AKTIF', label: 'Aktifkan Kembali' }] },
  DISKORSING:   { label: 'Diskorsing',   opts: [{ value: 'AKTIF', label: 'Aktifkan Kembali' }] },
  DITANGGUHKAN: { label: 'Ditangguhkan', opts: [{ value: 'AKTIF', label: 'Aktifkan Kembali' }] },
}

const NEEDS_ALASAN = ['CUTI', 'DISKORSING', 'DITANGGUHKAN', 'PINDAH', 'DIKELUARKAN']

export function UbahStatusModal({ santri, onClose, onSaved, preTarget = '' }: { santri: MasterSantri; onClose: () => void; onSaved: (s: MasterSantri) => void; preTarget?: string }) {
  const { session } = useAuthPanel()
  const [target, setTarget] = useState(preTarget)
  const [alasan, setAlasan] = useState('')
  const [konfirmasi, setKonfirmasi] = useState('')
  const [warning, setWarning] = useState('')
  const opts = STATUS_OPTS[santri.status]?.opts ?? []
  const hasUnpaidBills = db.tagihan.some(t => t.santri_id === santri.id && (t.status === 'UNPAID' || t.status === 'OVERDUE'))

  const save = () => {
    if (!target) { setWarning('Pilih aksi terlebih dahulu'); return }
    if (NEEDS_ALASAN.includes(target) && !alasan.trim()) { setWarning('Alasan wajib diisi'); return }
    if (target === 'DIKELUARKAN' && konfirmasi !== 'KELUARKAN') { setWarning('Ketik KELUARKAN untuk konfirmasi'); return }

    const s = db.masterSantri.find(x => x.id === santri.id)!
    const prevStatus = s.status
    s.status = target as MasterSantri['status']

    if (target === 'PINDAH' || target === 'DIKELUARKAN') {
      s.tanggal_keluar = new Date().toISOString().split('T')[0]
      if (s.kamar_id) {
        const k = db.kamar.find(k => k.id === s.kamar_id)
        if (k) k.jumlahIsi = Math.max(0, k.jumlahIsi - 1)
      }
      s.asrama_id = undefined; s.kamar_id = undefined; s.kamar_asrama = undefined
    }

    // Wallet logic
    const wallet = db.wallet.find(w => w.santri_id === santri.id)
    if (wallet) {
      if (['CUTI', 'DISKORSING', 'DITANGGUHKAN'].includes(target)) {
        wallet.status = 'SUSPENDED'
        wallet.alasan_blokir = target === 'DISKORSING' ? 'PELANGGARAN' : 'CUTI'
      } else if (target === 'AKTIF' && ['CUTI', 'DISKORSING', 'DITANGGUHKAN'].includes(prevStatus)) {
        if (wallet.alasan_blokir === 'TUNGGAKAN') {
          setWarning('Wallet masih diblokir karena tunggakan — hubungi Bendahara. Status santri tetap diaktifkan.')
        } else {
          wallet.status = 'AKTIF'
          wallet.alasan_blokir = undefined
        }
      }
    }

    db.auditLog.push({ id: generateId('log'), aktor_id: session?.user.id ?? 'system', aktor_tipe: 'STAF', aksi: 'UBAH_STATUS_SANTRI', target_id: santri.id, target_tipe: 'MasterSantri', detail: { dari: prevStatus, ke: target, alasan }, created_at: new Date().toISOString() })
    persistDb()
    onSaved({ ...santri, ...s })
  }

  return (
    <ModalShell title="Ubah Status Santri" onClose={onClose}>
      {opts.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-4">Status <strong>{santri.status}</strong> adalah status final — tidak dapat diubah.</p>
      ) : (
        <div className="space-y-3">
          <Field label="Pilih Aksi" required>
            <select className={inputCls} value={target} onChange={e => { setTarget(e.target.value); setWarning('') }}>
              <option value="">— pilih —</option>
              {opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </Field>
          {target && NEEDS_ALASAN.includes(target) && (
            <Field label="Alasan" required>
              <textarea className={inputCls} rows={2} value={alasan} onChange={e => setAlasan(e.target.value)} placeholder="Jelaskan alasan perubahan status..." />
            </Field>
          )}
          {target === 'DIKELUARKAN' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 space-y-2">
              {hasUnpaidBills && (
                <p className="text-xs font-medium text-amber-700">⚠ Santri masih memiliki tagihan belum lunas.</p>
              )}
              <div className="flex gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-700">Tindakan ini tidak dapat dibatalkan. Ketik <strong>KELUARKAN</strong> untuk konfirmasi.</p>
              </div>
              <input className={inputCls} placeholder="Ketik KELUARKAN" value={konfirmasi} onChange={e => setKonfirmasi(e.target.value)} />
            </div>
          )}
          {warning && <p className="text-xs text-red-500">{warning}</p>}
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
        {opts.length > 0 && <button onClick={save} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Konfirmasi</button>}
      </div>
    </ModalShell>
  )
}

// ─── UBAH KAMAR (Flow H) ──────────────────────────────────────────────────────

export function UbahKamarModal({ santri, onClose, onSaved }: { santri: MasterSantri; onClose: () => void; onSaved: (s: MasterSantri) => void }) {
  const { session } = useAuthPanel()
  const [asramaId, setAsramaId] = useState(santri.asrama_id ?? '')
  const [kamarId, setKamarId]   = useState('')
  const [alasan, setAlasan]     = useState('')
  const [err, setErr] = useState('')

  const kamarList = db.kamar.filter(k => k.asramaId === asramaId && k.isAktif)
  const selected = db.kamar.find(k => k.id === kamarId)
  const isFull = selected ? selected.jumlahIsi >= selected.kapasitas : false

  const save = () => {
    if (!kamarId) { setErr('Pilih kamar terlebih dahulu'); return }
    if (isFull) { setErr('Kamar sudah penuh'); return }
    if (!alasan.trim()) { setErr('Alasan pemindahan wajib diisi'); return }
    const asrama = db.asrama.find(a => a.id === asramaId)!
    const kamarBaru = db.kamar.find(k => k.id === kamarId)!

    if (santri.kamar_id) {
      const lama = db.kamar.find(k => k.id === santri.kamar_id)
      if (lama) lama.jumlahIsi = Math.max(0, lama.jumlahIsi - 1)
    }
    kamarBaru.jumlahIsi += 1

    const s = db.masterSantri.find(x => x.id === santri.id)!
    const before = { asrama_id: s.asrama_id, kamar_id: s.kamar_id, kamar_asrama: s.kamar_asrama }
    s.asrama_id = asramaId
    s.kamar_id  = kamarId
    s.kamar_asrama = `${kamarBaru.namaKamar} - ${asrama.nama}`
    db.auditLog.push({ id: generateId('log'), aktor_id: session?.user.id ?? 'system', aktor_tipe: 'STAF', aksi: 'UBAH_KAMAR', target_id: santri.id, target_tipe: 'MasterSantri', detail: { before, after: { asrama_id: asramaId, kamar_id: kamarId, kamar_asrama: s.kamar_asrama }, alasan }, created_at: new Date().toISOString() })
    persistDb()
    onSaved({ ...santri, asrama_id: asramaId, kamar_id: kamarId, kamar_asrama: s.kamar_asrama })
  }

  return (
    <ModalShell title="Ubah Kamar Asrama" onClose={onClose}>
      <div className="space-y-3">
        <Field label="Asrama" required>
          <select className={inputCls} value={asramaId} onChange={e => { setAsramaId(e.target.value); setKamarId(''); setErr('') }}>
            <option value="">— pilih asrama —</option>
            {db.asrama.filter(a => a.isAktif).map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
          </select>
        </Field>
        <Field label="Kamar" required>
          <select className={inputCls} value={kamarId} onChange={e => { setKamarId(e.target.value); setErr('') }} disabled={!asramaId}>
            <option value="">— pilih kamar —</option>
            {kamarList.length === 0 && asramaId && <option disabled>Semua kamar penuh</option>}
            {kamarList.map(k => (
              <option key={k.id} value={k.id} disabled={k.jumlahIsi >= k.kapasitas}>
                {k.namaKamar} ({k.jumlahIsi}/{k.kapasitas}){k.jumlahIsi >= k.kapasitas ? ' — penuh' : ''}
              </option>
            ))}
          </select>
        </Field>
        {isFull && <p className="text-xs text-amber-600">Kamar sudah penuh</p>}
        <Field label="Alasan Pemindahan" required>
          <textarea className={`${inputCls} ${err && !alasan.trim() ? 'border-red-400 focus:ring-red-400' : ''}`}
            rows={2} value={alasan} placeholder="Jelaskan alasan pemindahan kamar..."
            onChange={e => { setAlasan(e.target.value); if (e.target.value.trim()) setErr('') }} />
        </Field>
      </div>
      {err && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <span className="text-red-500 text-sm">⚠</span>
          <p className="text-xs text-red-600 font-medium">{err}</p>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
        <button onClick={save} disabled={!kamarId || isFull} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">Simpan</button>
      </div>
    </ModalShell>
  )
}
