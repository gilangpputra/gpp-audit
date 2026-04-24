import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, ChevronLeft, Check, Loader2 } from 'lucide-react'
import { useAuthPortal } from '../../store/authStore'
import { db, generateId, generateNomorPendaftaran, persistDb } from '@shared/index'
import type { CalonSantri, Pendaftaran, DokumenPendaftaran, LembagaId } from '@shared/types'
import { Step1Identitas }   from './steps/Step1Identitas'
import { Step2OrangTua }    from './steps/Step2OrangTua'
import { Step3Pendaftaran } from './steps/Step3Pendaftaran'
import { Step4Dokumen }     from './steps/Step4Dokumen'
import { Step5Konfirmasi }  from './steps/Step5Konfirmasi'

const STEPS = ['Data Calon Santri', 'Data Orang Tua', 'Pilihan Lembaga', 'Upload Dokumen', 'Bayar & Kirim']

export type UploadedDoc = { nama: string; file_name: string; size_kb: number }
export type MetodeBayar = 'QRIS' | 'VA' | 'TRANSFER'
export type DaftarFormData = {
  nama_lengkap: string; nik: string; tempat_lahir: string; tanggal_lahir: string
  jenis_kelamin: 'L' | 'P'; asal_sekolah: string; kelas_asal: string
  nama_ayah: string; nama_ibu: string; no_hp_ortu: string; email_ortu: string
  alamat: string; lembaga_id: LembagaId; jalur_id: string; gelombang_id: string
}

const inputCls = 'w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent'

export function DaftarPage() {
  const navigate = useNavigate()
  const { session } = useAuthPortal()
  const [step, setStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([])
  const [uploadingFor, setUploadingFor] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [metodeBayar, setMetodeBayar] = useState<MetodeBayar>('QRIS')
  const [paymentDone, setPaymentDone] = useState(false)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [form, setForm] = useState<DaftarFormData>({
    nama_lengkap: '', nik: '', tempat_lahir: '', tanggal_lahir: '',
    jenis_kelamin: 'L', asal_sekolah: '', kelas_asal: '',
    nama_ayah: '', nama_ibu: '',
    no_hp_ortu: session?.akun.no_hp ?? '',
    email_ortu: session?.akun.email ?? '',
    alamat: '', lembaga_id: 'MTs', jalur_id: 'j-001', gelombang_id: 'gel-002',
  })

  const update = (field: string, val: string) => setForm(f => ({ ...f, [field]: val }))
  const jalurDipilih  = db.jalur.find(j => j.id === form.jalur_id)
  const lembagaDipilih = db.lembaga.find(l => l.id === form.lembaga_id)
  const biayaFormulir = jalurDipilih?.biaya_formulir ?? 0

  function canNext() {
    if (step === 0) return !!(form.nama_lengkap && form.nik && form.tempat_lahir && form.tanggal_lahir && form.asal_sekolah && form.kelas_asal)
    if (step === 1) return !!(form.nama_ayah && form.nama_ibu && form.no_hp_ortu && form.email_ortu && form.alamat)
    if (step === 2) return !!(form.lembaga_id && form.jalur_id && form.gelombang_id)
    if (step === 3) return uploadedDocs.length >= 2
    if (step === 4) return paymentDone || biayaFormulir === 0
    return true
  }

  function triggerUpload(namaDoc: string) { setUploadingFor(namaDoc); fileInputRef.current?.click() }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !uploadingFor) return
    const newDoc: UploadedDoc = { nama: uploadingFor, file_name: file.name, size_kb: Math.round(file.size / 1024) }
    setUploadedDocs(docs => {
      const existing = docs.find(d => d.nama === uploadingFor)
      return existing ? docs.map(d => d.nama === uploadingFor ? newDoc : d) : [...docs, newDoc]
    })
    setUploadingFor(null)
    e.target.value = ''
  }

  async function simulatePay() {
    setPaymentLoading(true)
    await new Promise(r => setTimeout(r, 1800))
    setPaymentLoading(false)
    setPaymentDone(true)
  }

  async function handleSubmit() {
    if (!session) return
    setIsSubmitting(true)
    await new Promise(r => setTimeout(r, 1000))
    const prevCalonLen   = db.calonSantri.length
    const prevPendLen    = db.pendaftaran.length
    const prevDokLen     = db.dokumenPendaftaran.length
    const prevTagihanLen = db.tagihan.length
    const prevBayarLen   = db.pembayaran.length
    const prevJurnalLen  = db.jurnalAkuntansi.length
    try {
      const calonId = generateId('cs')
      db.calonSantri.push({ id: calonId, akun_id: session.akun.id, ...form } as CalonSantri)
      const pendId = generateId('pend')
      db.pendaftaran.push({
        id: pendId, calon_santri_id: calonId,
        gelombang_id: form.gelombang_id, lembaga_id: form.lembaga_id, jalur_id: form.jalur_id,
        status: 'SUBMITTED',
        nomor_pendaftaran: generateNomorPendaftaran(db.pendaftaran.length + 1),
        tanggal_daftar: new Date().toISOString(),
      } as Pendaftaran)
      uploadedDocs.forEach(doc => {
        db.dokumenPendaftaran.push({ id: generateId('dok'), pendaftaran_id: pendId, nama_dokumen: doc.nama, file_url: doc.file_name, status: 'PENDING' } as DokumenPendaftaran)
      })
      if (biayaFormulir > 0 && paymentDone) {
        const tagihanId = generateId('tgh')
        db.tagihan.push({
          id: tagihanId, santri_id: calonId,
          nama_tagihan: 'Biaya Formulir PPSB',
          tipe: 'FORMULIR' as never,
          nominal: biayaFormulir, nominal_dibayar: biayaFormulir,
          status: 'PAID',
          jatuh_tempo: new Date().toISOString().slice(0, 10),
          created_at: new Date().toISOString(),
        } as never)
        db.pembayaran.push({
          id: generateId('pay'), tagihan_id: tagihanId,
          nominal: biayaFormulir,
          metode: metodeBayar === 'QRIS' ? 'QRIS' : 'TRANSFER_MANUAL',
          referensi: `formulir_${pendId}`,
          created_at: new Date().toISOString(),
        } as never)
        db.jurnalAkuntansi.push({
          id: generateId('jrn'),
          tanggal: new Date().toISOString().slice(0, 10),
          keterangan: `Biaya formulir PPSB - ${form.nama_lengkap}`,
          debit: '1001', kredit: '4004',
          nominal: biayaFormulir,
          refId: tagihanId, refType: 'biaya_formulir_ppsb',
        })
      }
      persistDb()
      setIsSubmitting(false)
      navigate('/status')
    } catch (_err) {
      db.calonSantri.length         = prevCalonLen
      db.pendaftaran.length         = prevPendLen
      db.dokumenPendaftaran.length  = prevDokLen
      db.tagihan.length             = prevTagihanLen
      db.pembayaran.length          = prevBayarLen
      db.jurnalAkuntansi.length     = prevJurnalLen
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-sand-50">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">M</span>
          </div>
          <span className="font-semibold text-gray-900 text-sm">Formulir Pendaftaran</span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-start mb-6 gap-1 overflow-x-auto pb-1">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-start shrink-0">
              <div className="flex flex-col items-center">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  i < step ? 'bg-primary-600 text-white' :
                  i === step ? 'bg-primary-600 text-white ring-4 ring-primary-100' :
                  'bg-gray-200 text-gray-500'
                }`}>
                  {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
                </div>
                <span className={`text-[9px] mt-1 text-center max-w-[52px] leading-tight ${i === step ? 'text-primary-700 font-semibold' : 'text-gray-400'}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`h-0.5 w-6 mx-0.5 mt-3.5 rounded ${i < step ? 'bg-primary-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-bold text-gray-900 mb-5">{STEPS[step]}</h2>
          {step === 0 && <Step1Identitas   form={form} update={update} inputCls={inputCls} />}
          {step === 1 && <Step2OrangTua    form={form} update={update} inputCls={inputCls} />}
          {step === 2 && <Step3Pendaftaran form={form} update={update} inputCls={inputCls} />}
          {step === 3 && <Step4Dokumen     uploadedDocs={uploadedDocs} setUploadedDocs={setUploadedDocs}
                           uploadingFor={uploadingFor} fileInputRef={fileInputRef}
                           triggerUpload={triggerUpload} handleFileChange={handleFileChange} />}
          {step === 4 && <Step5Konfirmasi  namaCalon={form.nama_lengkap}
                           lembagaSingkatan={lembagaDipilih?.singkatan} jalurNama={jalurDipilih?.nama}
                           uploadedDocs={uploadedDocs} metodeBayar={metodeBayar} setMetodeBayar={setMetodeBayar}
                           paymentDone={paymentDone} paymentLoading={paymentLoading}
                           biayaFormulir={biayaFormulir} simulatePay={simulatePay} />}
        </div>

        <div className="flex gap-3 mt-4">
          {step > 0 && (
            <button onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-1 border border-gray-300 text-gray-700 font-medium px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
              <ChevronLeft className="w-4 h-4" /> Kembali
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button onClick={() => setStep(s => s + 1)} disabled={!canNext()}
              className="flex-1 flex items-center justify-center gap-1 bg-primary-600 text-white font-semibold px-4 py-2.5 rounded-xl hover:bg-primary-700 disabled:opacity-50 transition-colors">
              Lanjut <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={isSubmitting || !canNext()}
              className="flex-1 flex items-center justify-center gap-2 bg-primary-600 text-white font-semibold px-4 py-2.5 rounded-xl hover:bg-primary-700 disabled:opacity-60 transition-colors">
              {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Mengirim...</> : <><Check className="w-4 h-4" /> Kirim Pendaftaran</>}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
