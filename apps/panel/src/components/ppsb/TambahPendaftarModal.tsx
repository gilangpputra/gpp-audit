import { useState, useEffect, useRef, useMemo } from 'react'
import { X, Plus, Trash2, Loader2, FileUp, FileText, Image, CheckCircle2, AlertCircle, Check, ThumbsUp, ThumbsDown } from 'lucide-react'
import {
  listLembaga, listJalur, listGelombang,
  createPendaftaran, updatePendaftaran, getPendaftaran,
  uploadFile, updateDokumenStatus, deleteDokumen, listKomponenUjian,
  submitNilaiBatch, listKelas,
} from '../../lib/ppsbApi'
import type { LembagaItem, JalurItem, GelombangItem, KomponenUjianItem, PendaftaranDetail, KelasItem } from '../../lib/ppsbApi'
import { useAuthPanel } from '../../store/authStore'

type FormTab = 'dataDiri' | 'infoPendaftaran' | 'dokumen' | 'nilai'

interface DokumenRow {
  tipe: string
  url: string          // final URL setelah upload
  file?: File          // file lokal sebelum upload
  uploadState?: 'idle' | 'uploading' | 'done' | 'error'
  uploadError?: string
}

interface Props {
  mode: 'create' | 'edit'
  pendaftaranId?: string
  onClose: () => void
  onSuccess: () => void
}

const TIPE_DOKUMEN = ['FOTO', 'AKTA', 'KK', 'RAPORT', 'SKHUN', 'SERTIFIKAT', 'LAINNYA']

export function TambahPendaftarModal({ mode, pendaftaranId, onClose, onSuccess }: Props) {
  const session = useAuthPanel(s => s.session)
  void session // session available for future use (e.g. role checks)
  // Stable temp ID for this modal session — used as siswa folder identifier on the server.
  // pesantrenKode is prepended server-side from JWT payload; FE only provides the random part.
  const tempId = useMemo(() => Math.random().toString(36).slice(2, 10), [])
  const [tab, setTab] = useState<FormTab>('dataDiri')
  const [saving, setSaving] = useState(false)
  const [loadingInit, setLoadingInit] = useState(true)
  const [error, setError] = useState('')

  // Dropdown data
  const [lembagaList, setLembagaList] = useState<LembagaItem[]>([])
  const [jalurList, setJalurList] = useState<JalurItem[]>([])
  const [gelombangList, setGelombangList] = useState<GelombangItem[]>([])
  const [kelasList, setKelasList] = useState<KelasItem[]>([])

  // Data Diri fields
  const [nama, setNama] = useState('')
  const [nik, setNik] = useState('')
  const [email, setEmail] = useState('')
  const [telepon, setTelepon] = useState('')
  const [tanggalLahir, setTanggalLahir] = useState('')
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P' | ''>('')
  const [asalSekolah, setAsalSekolah] = useState('')
  const [alamat, setAlamat] = useState('')
  const [showOrtu, setShowOrtu] = useState(false)
  const [namaAyah, setNamaAyah] = useState('')
  const [namaIbu, setNamaIbu] = useState('')
  const [hpOrtu, setHpOrtu] = useState('')
  const [pekerjaanOrtu, setPekerjaanOrtu] = useState('')

  // Info Pendaftaran fields
  const [lembagaId, setLembagaId] = useState('')
  const [gelombangId, setGelombangId] = useState('')
  const [jalurId, setJalurId] = useState('')
  const [kelasId, setKelasId] = useState('')

  // Read-only info (edit mode)
  const [currentStatus, setCurrentStatus] = useState('')
  const [currentNomor, setCurrentNomor] = useState('')

  // Dokumen
  const [dokumen, setDokumen] = useState<DokumenRow[]>([])

  // Nilai state (edit mode only)
  const [komponenList, setKomponenList] = useState<KomponenUjianItem[]>([])
  const [nilaiInput, setNilaiInput] = useState<Record<string, string>>({})
  const [nilaiSaving, setNilaiSaving] = useState<Record<string, boolean>>({})
  const [nilaiSaved, setNilaiSaved] = useState<Record<string, boolean>>({})
  // Existing dokumen from DB (edit mode)
  const [existingDokumen, setExistingDokumen] = useState<PendaftaranDetail['dokumen']>([])
  const [dokVerifying, setDokVerifying] = useState<string | null>(null)
  const [dokDeleting, setDokDeleting] = useState<string | null>(null)

  const token = useAuthPanel(s => s.session?.token)

  async function saveNilai(komponenId: string) {
    const val = parseFloat(nilaiInput[komponenId] ?? '')
    if (isNaN(val) || val < 0 || val > 100) return
    setNilaiSaving(s => ({ ...s, [komponenId]: true }))
    try {
      const token2 = localStorage.getItem('panel-auth')
      const jwt = token2 ? (JSON.parse(token2) as any)?.state?.session?.token : null
      await fetch('/api/ppsb/nilai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}) },
        body: JSON.stringify({ pendaftaranId: pendaftaranId!, komponenId, nilai: val }),
      })
      setNilaiSaved(s => ({ ...s, [komponenId]: true }))
    } catch { /* silent */ } finally {
      setNilaiSaving(s => ({ ...s, [komponenId]: false }))
    }
  }

  async function saveAllNilai() {
    const scores = komponenList
      .filter(k => k.isActive)
      .map(k => ({
        komponenId: k.id,
        nilai: parseFloat(nilaiInput[k.id] ?? '0')
      }))
      .filter(s => !isNaN(s.nilai))

    if (scores.length === 0) return

    setSaving(true)
    try {
      await submitNilaiBatch({
        pendaftaranId: pendaftaranId!,
        scores
      })
      // Mark all as saved
      const savedMap: Record<string, boolean> = {}
      scores.forEach(s => { savedMap[s.komponenId] = true })
      setNilaiSaved(savedMap)
      // Re-fetch detail to sync status
      const res = await getPendaftaran(pendaftaranId!)
      setCurrentStatus(res.data.status)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan nilai')
    } finally {
      setSaving(false)
    }
  }

  async function handleDokumenStatus(id: string, status: 'DITERIMA' | 'DITOLAK') {
    setDokVerifying(id)
    try {
      await updateDokumenStatus(id, status)
      setExistingDokumen(prev => prev.map(d => d.id === id ? { ...d, status } : d))
    } catch { /* silent */ } finally {
      setDokVerifying(null)
    }
  }

  async function handleDeleteDokumen(id: string, tipe: string) {
    if (!confirm(`Hapus dokumen "${tipe}"? Tindakan ini tidak bisa dibatalkan.`)) return
    setDokDeleting(id)
    try {
      await deleteDokumen(id)
      setExistingDokumen(prev => prev.filter(d => d.id !== id))
    } catch { /* silent */ } finally {
      setDokDeleting(null)
    }
  }

  const nilaiAkhirHitung = useMemo(() => {
    if (komponenList.length === 0) return 0
    return Math.round(
      komponenList
        .filter(k => k.isActive)
        .reduce((sum, k) => {
          const val = parseFloat(nilaiInput[k.id] ?? '0')
          return sum + (isNaN(val) ? 0 : val * k.bobot / 100)
        }, 0) * 10
    ) / 10
  }, [nilaiInput, komponenList])

  useEffect(() => {
    async function init() {
      setLoadingInit(true)
      try {
        const [lem, jal, gel, kel] = await Promise.all([listLembaga(), listJalur(), listGelombang(), listKelas()])
        setLembagaList(lem.data)
        setJalurList(jal.data)
        setGelombangList(gel.data)
        setKelasList(kel.data)

        if (mode === 'edit' && pendaftaranId) {
          const res = await getPendaftaran(pendaftaranId)
          const d = res.data
          setCurrentStatus(d.status)
          setCurrentNomor(d.nomorPendaftaran ?? '')
          const cs = d.calonSantri
          if (cs) {
            setNama(cs.nama ?? '')
            setNik(cs.nik ?? '')
            setEmail(cs.email ?? '')
            setTelepon(cs.telepon ?? '')
            setTanggalLahir(cs.tanggalLahir ?? '')
            setJenisKelamin((cs.jenisKelamin as 'L' | 'P') ?? '')
            setAsalSekolah(cs.asalSekolah ?? '')
            setAlamat(cs.alamat ?? '')
            const ortu = cs.dataOrtu as Record<string, string> | null
            if (ortu) {
              setNamaAyah(ortu.nama_ayah ?? '')
              setNamaIbu(ortu.nama_ibu ?? '')
              setHpOrtu(ortu.telepon ?? '')
              setPekerjaanOrtu(ortu.pekerjaan ?? '')
              if (ortu.nama_ayah || ortu.nama_ibu) setShowOrtu(true)
            }
          }
          setLembagaId(d.lembagaId ?? '')
          setGelombangId(d.gelombangId ?? '')
          setJalurId(d.jalurId ?? '')
          setKelasId(d.kelasId ?? '')
          if (d.dokumen.length > 0) {
            setExistingDokumen(d.dokumen)
          }
          // Load komponen ujian for gelombang
          if (d.gelombangId) {
            const komp = await listKomponenUjian(d.gelombangId)
            setKomponenList(komp.data)
          }
          // Pre-fill nilai from hasilUjian
          if (d.hasilUjian.length > 0) {
            const nilaiArr = d.hasilUjian[0].nilaiPerKomponen as Array<{ komponenId: string; nilai: number }> | null
            if (Array.isArray(nilaiArr)) {
              const map: Record<string, string> = {}
              nilaiArr.forEach(n => { map[n.komponenId] = String(n.nilai) })
              setNilaiInput(map)
            }
          }
        } else {
          // Initialize default documents for new pendaftaran
          setDokumen([
            { tipe: 'FOTO', url: '', uploadState: 'idle' },
            { tipe: 'RAPORT', url: '', uploadState: 'idle' },
            { tipe: 'KK', url: '', uploadState: 'idle' },
            { tipe: 'SERTIFIKAT', url: '', uploadState: 'idle' },
          ])
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat data')
      } finally {
        setLoadingInit(false)
      }
    }
    void init()
  }, [mode, pendaftaranId])



  function addDokumen() {
    setDokumen(prev => [...prev, { tipe: 'FOTO', url: '', uploadState: 'idle' }])
  }

  function removeDokumen(idx: number) {
    setDokumen(prev => prev.filter((_, i) => i !== idx))
  }

  function updateDokumenTipe(idx: number, tipe: string) {
    setDokumen(prev => prev.map((d, i) => i === idx ? { ...d, tipe } : d))
  }

  async function handleFileSelected(idx: number, file: File) {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowed.includes(file.type)) {
      setDokumen(prev => prev.map((d, i) => i === idx
        ? { ...d, file, uploadState: 'error', uploadError: 'Format tidak didukung (PDF/JPG/PNG/WEBP)' }
        : d))
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setDokumen(prev => prev.map((d, i) => i === idx
        ? { ...d, file, uploadState: 'error', uploadError: 'Ukuran maks. 10 MB' }
        : d))
      return
    }
    // Read tipe before state mutation
    const currentTipe = dokumen[idx]?.tipe ?? 'LAINNYA'
    // start uploading
    setDokumen(prev => prev.map((d, i) => i === idx
      ? { ...d, file, uploadState: 'uploading', uploadError: undefined, url: '' }
      : d))
    try {
      const res = await uploadFile(file, {
        modul:       'ppsb',
        namaSiswa:   nama || 'siswa',
        tempId,
        tipeDokumen: currentTipe,
      })
      setDokumen(prev => prev.map((d, i) => i === idx
        ? { ...d, url: res.url, uploadState: 'done', uploadError: undefined }
        : d))
    } catch (e) {
      setDokumen(prev => prev.map((d, i) => i === idx
        ? { ...d, uploadState: 'error', uploadError: e instanceof Error ? e.message : 'Gagal upload' }
        : d))
    }
  }

  async function handleSubmit() {
    if (!nama.trim()) { setTab('dataDiri'); setError('Nama lengkap wajib diisi'); return }
    if (!lembagaId || !gelombangId || !jalurId) { setTab('infoPendaftaran'); setError('Lembaga, Gelombang, dan Jalur wajib dipilih'); return }
    setError('')
    setSaving(true)

    const dataOrtu = (namaAyah || namaIbu || hpOrtu || pekerjaanOrtu)
      ? { nama_ayah: namaAyah, nama_ibu: namaIbu, telepon: hpOrtu, pekerjaan: pekerjaanOrtu }
      : undefined

    const body = {
      nama: nama.trim(),
      nik: nik || undefined,
      email: email || undefined,
      telepon: telepon || undefined,
      tanggalLahir: tanggalLahir || undefined,
      jenisKelamin: (jenisKelamin as 'L' | 'P') || undefined,
      asalSekolah: asalSekolah || undefined,
      alamat: alamat || undefined,
      dataOrtu,
      gelombangId,
      jalurId,
      lembagaId,
      kelasId: kelasId || undefined,
      dokumen: dokumen.filter(d => d.url.trim()),
    }

    try {
      if (mode === 'create') {
        await createPendaftaran(body)
      } else {
        await updatePendaftaran(pendaftaranId!, body)
      }
      onSuccess()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  const tabs: { key: FormTab; label: string }[] = [
    { key: 'dataDiri', label: 'Data Diri' },
    { key: 'infoPendaftaran', label: 'Info Pendaftaran' },
    { key: 'dokumen', label: 'Dokumen' },
    ...(mode === 'edit' ? [{ key: 'nilai' as FormTab, label: 'Nilai' }] : []),
  ]

  const statusBadgeMap: Record<string, string> = {
    DRAFT: 'bg-gray-100 text-gray-500',
    VERIFIKASI_DOKUMEN: 'bg-amber-50 text-amber-600',
    LULUS_ADMINISTRASI: 'bg-teal-50 text-teal-600',
    TERJADWAL_UJIAN: 'bg-purple-50 text-purple-600',
    SELESAI_UJIAN: 'bg-blue-50 text-blue-700',
    LULUS: 'bg-green-100 text-green-700',
    TIDAK_LULUS: 'bg-red-50 text-red-600',
    DAFTAR_ULANG: 'bg-green-50 text-green-600',
    AKTIF: 'bg-primary-100 text-primary-700',
  }
  const statusLabelMap: Record<string, string> = {
    DRAFT: 'Draft',
    VERIFIKASI_DOKUMEN: 'Verifikasi Dok.',
    LULUS_ADMINISTRASI: 'Lulus Administrasi',
    TERJADWAL_UJIAN: 'Ujian Dijadwal',
    SELESAI_UJIAN: 'Ujian Selesai',
    LULUS: 'Lulus',
    TIDAK_LULUS: 'Tidak Lulus',
    DAFTAR_ULANG: 'Daftar Ulang',
    AKTIF: 'Aktif',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="bg-white rounded-2xl w-full max-w-2xl flex flex-col shadow-xl overflow-hidden" style={{ maxHeight: '90vh' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="font-bold text-gray-900 text-lg leading-tight">
              {mode === 'create' ? 'Tambah Pendaftar' : 'Kelola Pendaftar'}
            </h2>
            {mode === 'edit' && (
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="text-sm font-semibold text-gray-700">{nama}</span>
                <span className="text-gray-300 text-xs">·</span>
                <span className="font-mono text-[11px] font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded border border-primary-100">
                  {currentNomor || 'NO-ID'}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadgeMap[currentStatus] ?? 'bg-gray-50 text-gray-400 border-gray-100'}`}>
                  {statusLabelMap[currentStatus] ?? currentStatus}
                </span>
              </div>
            )}
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-6 shrink-0">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`text-sm font-medium px-1 py-3 mr-6 border-b-2 transition-colors ${
                tab === t.key ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loadingInit ? (
            <div className="flex items-center justify-center py-16 gap-2 text-gray-400 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> Memuat...
            </div>
          ) : (
            <>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2 mb-4">
                  {error}
                </div>
              )}

              {/* TAB: Data Diri */}
              {tab === 'dataDiri' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <Label>Nama Lengkap *</Label>
                      <Input value={nama} onChange={e => setNama(e.target.value)} placeholder="Nama lengkap calon santri" />
                    </div>
                    <div>
                      <Label>NIK</Label>
                      <Input value={nik} onChange={e => setNik(e.target.value)} placeholder="16 digit NIK" maxLength={16} />
                    </div>
                    <div>
                      <Label>Tanggal Lahir</Label>
                      <Input type="date" value={tanggalLahir} onChange={e => setTanggalLahir(e.target.value)} />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@contoh.com" />
                    </div>
                    <div>
                      <Label>No. HP</Label>
                      <Input value={telepon} onChange={e => setTelepon(e.target.value)} placeholder="08xxxxxxxxxx" />
                    </div>
                    <div>
                      <Label>Jenis Kelamin</Label>
                      <div className="flex gap-4 mt-1">
                        {[{ v: 'L', l: 'Laki-laki' }, { v: 'P', l: 'Perempuan' }].map(({ v, l }) => (
                          <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                            <input type="radio" name="jk" value={v} checked={jenisKelamin === v}
                              onChange={() => setJenisKelamin(v as 'L' | 'P')}
                              className="accent-primary-600" />
                            {l}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label>Asal Sekolah</Label>
                      <Input value={asalSekolah} onChange={e => setAsalSekolah(e.target.value)} placeholder="SD/MI asal" />
                    </div>
                    <div className="col-span-2">
                      <Label>Alamat</Label>
                      <textarea value={alamat} onChange={e => setAlamat(e.target.value)}
                        placeholder="Alamat lengkap" rows={2}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
                    </div>
                  </div>

                  {/* Data Ortu toggle */}
                  <div>
                    <button type="button" onClick={() => setShowOrtu(v => !v)}
                      className="text-sm text-primary-600 font-medium hover:underline">
                      {showOrtu ? '− Sembunyikan Data Orang Tua' : '+ Tambah Data Orang Tua'}
                    </button>
                    {showOrtu && (
                      <div className="grid grid-cols-2 gap-3 mt-3 p-3 bg-gray-50 rounded-xl">
                        <div>
                          <Label>Nama Ayah</Label>
                          <Input value={namaAyah} onChange={e => setNamaAyah(e.target.value)} placeholder="Nama ayah" />
                        </div>
                        <div>
                          <Label>Nama Ibu</Label>
                          <Input value={namaIbu} onChange={e => setNamaIbu(e.target.value)} placeholder="Nama ibu" />
                        </div>
                        <div>
                          <Label>No. HP Orang Tua</Label>
                          <Input value={hpOrtu} onChange={e => setHpOrtu(e.target.value)} placeholder="08xxxxxxxxxx" />
                        </div>
                        <div>
                          <Label>Pekerjaan Orang Tua</Label>
                          <Input value={pekerjaanOrtu} onChange={e => setPekerjaanOrtu(e.target.value)} placeholder="Petani / Wiraswasta / dll" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: Info Pendaftaran */}
              {tab === 'infoPendaftaran' && (
                <div className="space-y-4">
                  <div>
                    <Label>Lembaga *</Label>
                    <select value={lembagaId} onChange={e => setLembagaId(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                      <option value="">Pilih lembaga...</option>
                      {lembagaList.map(l => (
                        <option key={l.id} value={l.id}>{l.nama} ({l.jenjang})</option>
                      ))}
                    </select>
                    {lembagaList.length === 0 && (
                      <p className="text-xs text-orange-500 mt-1">Belum ada lembaga — tambahkan di Admin Config</p>
                    )}
                  </div>
                  <div>
                    <Label>Gelombang *</Label>
                    <select value={gelombangId} onChange={e => setGelombangId(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                      <option value="">Pilih gelombang...</option>
                      {gelombangList.map(g => (
                        <option key={g.id} value={g.id}>{g.nama} ({g.status})</option>
                      ))}
                    </select>
                    {gelombangList.length === 0 && (
                      <p className="text-xs text-orange-500 mt-1">Belum ada gelombang aktif</p>
                    )}
                  </div>
                  <div>
                    <Label>Jalur *</Label>
                    <select value={jalurId} onChange={e => setJalurId(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                      <option value="">Pilih jalur...</option>
                      {jalurList.map(j => (
                        <option key={j.id} value={j.id}>{j.nama} ({j.kode})</option>
                      ))}
                    </select>
                    {jalurList.length === 0 && (
                      <p className="text-xs text-orange-500 mt-1">Belum ada jalur — tambahkan di konfigurasi PPSB</p>
                    )}
                  </div>
                  <div>
                    <Label>Kelas yang Dituju</Label>
                    <select value={kelasId} onChange={e => setKelasId(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                      <option value="">Pilih kelas...</option>
                      {kelasList.filter(k => k.isActive).map(k => (
                        <option key={k.id} value={k.id}>{k.nama} - {k.lembaga}</option>
                      ))}
                    </select>
                    {kelasList.length === 0 && (
                      <p className="text-xs text-blue-500 mt-1">Belum ada data kelas — bisa dikosongkan dahulu</p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: Dokumen */}
              {tab === 'dokumen' && (
                <div className="space-y-4">
                  {existingDokumen.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-gray-600">Dokumen Tersimpan</p>
                      {existingDokumen.map(d => {
                        const statusColor = {
                          MENUNGGU: 'bg-amber-50 text-amber-600 border-amber-200',
                          DITERIMA: 'bg-green-50 text-green-600 border-green-200',
                          DITOLAK: 'bg-red-50 text-red-600 border-red-200',
                          DISKUALIFIKASI: 'bg-gray-50 text-gray-500 border-gray-200',
                        }[d.status] ?? 'bg-gray-50 text-gray-500 border-gray-200'
                        const isBusy = dokVerifying === d.id || dokDeleting === d.id
                        return (
                          <div key={d.id} className="flex items-center gap-2.5 p-2.5 border border-gray-200 rounded-xl bg-white">
                            <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-gray-800">{d.tipe}</p>
                              {d.url ? (
                                <a href={d.url} target="_blank" rel="noreferrer"
                                  className="text-[10px] text-primary-500 hover:underline font-medium"
                                  onClick={e => e.stopPropagation()}>
                                  Lihat Dokumen ↗
                                </a>
                              ) : (
                                <span className="text-[10px] text-gray-400">Belum ada file</span>
                              )}
                            </div>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusColor}`}>{d.status}</span>
                            <div className="flex gap-1 shrink-0">
                              {d.status === 'MENUNGGU' && (
                                <>
                                  <button disabled={isBusy} onClick={() => handleDokumenStatus(d.id, 'DITERIMA')}
                                    className="p-1 rounded-lg bg-green-50 hover:bg-green-100 text-green-600 disabled:opacity-50 transition-colors" title="Terima">
                                    {dokVerifying === d.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <ThumbsUp className="w-3 h-3" />}
                                  </button>
                                  <button disabled={isBusy} onClick={() => handleDokumenStatus(d.id, 'DITOLAK')}
                                    className="p-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 disabled:opacity-50 transition-colors" title="Tolak">
                                    <ThumbsDown className="w-3 h-3" />
                                  </button>
                                </>
                              )}
                              <button disabled={isBusy} onClick={() => handleDeleteDokumen(d.id, d.tipe)}
                                className="p-1 rounded-lg bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 disabled:opacity-50 transition-colors" title="Hapus dokumen">
                                {dokDeleting === d.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                              </button>
                            </div>
                          </div>
                        )
                      })}

                    </div>
                  )}
                  <div>
                    {existingDokumen.length > 0 && <p className="text-xs font-medium text-gray-600 mb-2">Upload Dokumen Baru</p>}
                    <DokumenTabContent
                      dokumen={dokumen}
                      onAdd={addDokumen}
                      onRemove={removeDokumen}
                      onTipeChange={updateDokumenTipe}
                      onFileSelected={handleFileSelected}
                    />
                  </div>
                </div>
              )}

              {/* TAB: Nilai — edit mode only */}
              {tab === 'nilai' && (
                <div className="space-y-4">
                  {komponenList.filter(k => k.isActive).length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-sm">
                      <p>Belum ada komponen ujian aktif untuk gelombang ini.</p>
                      <p className="text-xs mt-1">Atur komponen di <span className="text-primary-500">Data Pendukung → Gelombang</span></p>
                    </div>
                  ) : (
                    <>
                      <div className="bg-gradient-to-r from-primary-50 to-blue-50 border border-primary-100 rounded-xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-6">
                          <div>
                            <p className="text-xs text-gray-500">Nilai Akhir (Tertimbang)</p>
                            <p className={`text-3xl font-bold mt-0.5 ${nilaiAkhirHitung >= 75 ? 'text-green-600' : nilaiAkhirHitung >= 60 ? 'text-amber-500' : 'text-red-500'}`}>
                              {nilaiAkhirHitung || '-'}
                            </p>
                          </div>
                          <div className="h-10 w-px bg-primary-200/50 hidden sm:block"></div>
                          <div className="hidden sm:block">
                            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Statistik</p>
                            <p className="text-xs text-gray-600 mt-0.5 font-medium">{komponenList.filter(k => k.isActive).length} Komponen Aktif</p>
                            <p className="text-xs text-gray-500">Total Bobot {komponenList.filter(k => k.isActive).reduce((s, k) => s + k.bobot, 0)}%</p>
                          </div>
                        </div>
                        <button
                          onClick={saveAllNilai}
                          disabled={saving || komponenList.filter(k => k.isActive).length === 0}
                          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm shadow-primary-200 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                        >
                          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ThumbsUp className="w-4 h-4" />}
                          SIMPAN SEMUA
                        </button>
                      </div>
                      <div className="space-y-2">
                        {komponenList.filter(k => k.isActive).map(k => {
                          const isSaved = nilaiSaved[k.id]
                          const isSaving = nilaiSaving[k.id]
                          const val = nilaiInput[k.id] ?? ''
                          const num = parseFloat(val)
                          return (
                            <div key={k.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">{k.nama}</p>
                                <p className="text-xs text-gray-400">Bobot {k.bobot}%{!isNaN(num) ? ` → ${Math.round(num * k.bobot / 100 * 10) / 10}` : ''}</p>
                              </div>
                              <input type="number" min={0} max={100} value={val}
                                onChange={e => { setNilaiInput(s => ({ ...s, [k.id]: e.target.value })); setNilaiSaved(s => ({ ...s, [k.id]: false })) }}
                                placeholder="0-100"
                                className="w-20 border border-gray-300 rounded-lg px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500"
                              />
                              <button onClick={() => saveNilai(k.id)} disabled={isSaving || !val}
                                className={`flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${isSaved ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50'}`}>
                                {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : isSaved ? <><Check className="w-3.5 h-3.5" />Tersimpan</> : 'Simpan'}
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100 shrink-0">
          <button onClick={onClose} disabled={saving}
            className="text-sm px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50">
            {tab === 'nilai' ? 'Tutup' : 'Batal'}
          </button>
          {tab !== 'nilai' && (
            <button onClick={handleSubmit} disabled={saving || loadingInit}
              className="flex items-center gap-2 text-sm px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}


function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-gray-500 mb-1 font-medium">{children}</p>
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input {...props}
      className={`w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${props.className ?? ''}`} />
  )
}

// ─── Dokumen Tab Component ────────────────────────────────────────────────────

interface DokumenTabContentProps {
  dokumen: Array<{
    tipe: string; url: string; file?: File
    uploadState?: 'idle' | 'uploading' | 'done' | 'error'
    uploadError?: string
  }>
  onAdd: () => void
  onRemove: (idx: number) => void
  onTipeChange: (idx: number, tipe: string) => void
  onFileSelected: (idx: number, file: File) => void
}

function DokumenTabContent({ dokumen, onAdd, onRemove, onTipeChange, onFileSelected }: DokumenTabContentProps) {
  const fileRefs = useRef<(HTMLInputElement | null)[]>([])
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)

  function formatBytes(bytes: number) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  function isImage(file: File) {
    return file.type.startsWith('image/')
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-400">
        Upload dokumen berformat <span className="font-medium text-gray-600">PDF, JPG, PNG, WEBP</span> — maks. 10 MB per file.
      </p>

      {dokumen.map((d, idx) => (
        <div key={idx} className="border border-gray-200 rounded-xl p-3 space-y-2 bg-gray-50/50">
          {/* Header row: tipe + hapus */}
          <div className="flex items-center gap-2">
            <select
              value={d.tipe}
              onChange={e => onTipeChange(idx, e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {TIPE_DOKUMEN.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <button
              onClick={() => onRemove(idx)}
              className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
              title="Hapus dokumen"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Upload zone */}
          <input
            ref={el => { fileRefs.current[idx] = el }}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,.gif"
            className="hidden"
            onChange={e => { if (e.target.files?.[0]) onFileSelected(idx, e.target.files[0]) }}
          />

          {d.uploadState === 'done' && d.file ? (
            // Uploaded state
            <div className="flex items-center gap-2.5 p-2.5 bg-green-50 border border-green-200 rounded-lg">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                isImage(d.file) ? 'bg-blue-100 text-blue-500' : 'bg-red-100 text-red-500'
              }`}>
                {isImage(d.file) ? <Image className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">{d.file.name}</p>
                <p className="text-[10px] text-gray-400">{formatBytes(d.file.size)}</p>
              </div>
              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
              <button
                onClick={() => fileRefs.current[idx]?.click()}
                className="text-[10px] text-primary-600 hover:text-primary-700 shrink-0 font-medium"
              >
                Ganti
              </button>
            </div>
          ) : d.uploadState === 'uploading' ? (
            // Uploading state
            <div className="flex items-center gap-2.5 p-2.5 bg-blue-50 border border-blue-200 rounded-lg">
              <Loader2 className="w-4 h-4 animate-spin text-blue-500 shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-medium text-blue-700">Mengunggah...</p>
                <p className="text-[10px] text-blue-400">{d.file?.name}</p>
              </div>
            </div>
          ) : d.uploadState === 'error' ? (
            // Error state
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 p-2.5 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <p className="text-xs text-red-600 flex-1">{d.uploadError}</p>
                <button
                  onClick={() => fileRefs.current[idx]?.click()}
                  className="text-[10px] text-primary-600 hover:underline font-medium shrink-0"
                >
                  Coba lagi
                </button>
              </div>
            </div>
          ) : (
            // Idle / drop zone
            <div
              onDragOver={e => { e.preventDefault(); setDragOverIdx(idx) }}
              onDragLeave={() => setDragOverIdx(null)}
              onDrop={e => {
                e.preventDefault()
                setDragOverIdx(null)
                const file = e.dataTransfer.files[0]
                if (file) onFileSelected(idx, file)
              }}
              onClick={() => fileRefs.current[idx]?.click()}
              className={`flex flex-col items-center justify-center gap-1.5 p-4 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                dragOverIdx === idx
                  ? 'border-primary-400 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
              }`}
            >
              <FileUp className="w-5 h-5 text-gray-300" />
              <p className="text-xs text-gray-400">
                Seret file atau <span className="text-primary-600 font-medium">pilih file</span>
              </p>
            </div>
          )}
        </div>
      ))}

      <button
        onClick={onAdd}
        className="flex items-center gap-1.5 text-sm text-primary-600 font-medium hover:text-primary-700 transition-colors"
      >
        <Plus className="w-4 h-4" /> Tambah Dokumen
      </button>
    </div>
  )
}

