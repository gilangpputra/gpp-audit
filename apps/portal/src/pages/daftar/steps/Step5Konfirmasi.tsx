import { Loader2, QrCode, Building2, CreditCard, CheckCircle2 } from 'lucide-react'
import { formatRupiah } from '@shared/index'
import type { UploadedDoc, MetodeBayar } from '../DaftarPage'

const DOKUMEN_WAJIB_COUNT = 4

interface Props {
  namaCalon: string
  lembagaSingkatan: string | undefined
  jalurNama: string | undefined
  uploadedDocs: UploadedDoc[]
  metodeBayar: MetodeBayar
  setMetodeBayar: (m: MetodeBayar) => void
  paymentDone: boolean
  paymentLoading: boolean
  biayaFormulir: number
  simulatePay: () => void
}

export function Step5Konfirmasi({
  namaCalon, lembagaSingkatan, jalurNama,
  uploadedDocs, metodeBayar, setMetodeBayar,
  paymentDone, paymentLoading, biayaFormulir, simulatePay,
}: Props) {
  return (
    <div className="space-y-4">
      <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-gray-500">Nama Calon</span><span className="font-medium">{namaCalon}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Lembaga / Jalur</span><span className="font-medium">{lembagaSingkatan} — {jalurNama}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Dokumen terupload</span><span className="font-medium">{uploadedDocs.length}/{DOKUMEN_WAJIB_COUNT}</span></div>
        <div className="flex justify-between border-t border-gray-200 pt-2">
          <span className="font-semibold text-gray-900">Biaya Formulir</span>
          <span className="font-bold text-gray-900">{biayaFormulir === 0 ? 'GRATIS' : formatRupiah(biayaFormulir)}</span>
        </div>
      </div>

      {biayaFormulir === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          <p className="text-sm text-green-800 font-medium">Jalur beasiswa — tidak ada biaya formulir. Langsung kirim pendaftaran.</p>
        </div>
      ) : !paymentDone ? (
        <>
          <p className="text-sm font-medium text-gray-700">Pilih metode pembayaran:</p>
          <div className="grid grid-cols-3 gap-2">
            {([
              { id: 'QRIS', label: 'QRIS', icon: QrCode },
              { id: 'VA', label: 'Virtual Account', icon: Building2 },
              { id: 'TRANSFER', label: 'Transfer Manual', icon: CreditCard },
            ] as { id: MetodeBayar; label: string; icon: React.ElementType }[]).map(m => (
              <button key={m.id} onClick={() => setMetodeBayar(m.id)}
                className={`border rounded-xl p-3 text-center transition-all ${metodeBayar === m.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <m.icon className={`w-5 h-5 mx-auto mb-1 ${metodeBayar === m.id ? 'text-primary-600' : 'text-gray-400'}`} />
                <p className="text-xs font-medium text-gray-700 leading-tight">{m.label}</p>
              </button>
            ))}
          </div>

          {metodeBayar === 'QRIS' && (
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="w-32 h-32 bg-white border-2 border-gray-300 rounded-xl mx-auto flex items-center justify-center mb-2">
                <QrCode className="w-20 h-20 text-gray-800" />
              </div>
              <p className="text-xs text-gray-500">Scan dengan aplikasi m-banking / e-wallet</p>
              <p className="text-sm font-bold text-gray-900 mt-1">{formatRupiah(biayaFormulir)}</p>
            </div>
          )}
          {metodeBayar === 'VA' && (
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-1">Nomor Virtual Account BCA</p>
              <p className="text-xl font-mono font-bold text-gray-900 tracking-widest">888 0001 2026 0001</p>
              <p className="text-xs text-gray-500 mt-2">Nominal tepat: <strong>{formatRupiah(biayaFormulir)}</strong></p>
              <p className="text-xs text-amber-600 mt-1">⚠ Berlaku 24 jam</p>
            </div>
          )}
          {metodeBayar === 'TRANSFER' && (
            <div className="bg-gray-50 rounded-xl p-4 space-y-1 text-sm">
              <p className="text-xs text-gray-500">Rekening tujuan</p>
              <p className="font-semibold">Bank Mandiri</p>
              <p className="font-mono text-lg font-bold">1230-0012-3456-7</p>
              <p className="text-gray-600 text-xs">a.n. Yayasan Madinatunnajah</p>
              <p className="text-xs text-amber-600 mt-2">⚠ Kode unik: <strong>+026</strong> → Bayar <strong>{formatRupiah(biayaFormulir + 26)}</strong></p>
            </div>
          )}

          <button onClick={simulatePay} disabled={paymentLoading}
            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white font-semibold py-2.5 rounded-xl hover:bg-green-700 disabled:opacity-60 transition-colors">
            {paymentLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Memverifikasi...</> : 'Simulasi Konfirmasi Pembayaran'}
          </button>
        </>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          <div>
            <p className="font-semibold text-green-800">Pembayaran dikonfirmasi!</p>
            <p className="text-xs text-green-600">via {metodeBayar} · {formatRupiah(biayaFormulir)}</p>
          </div>
        </div>
      )}
    </div>
  )
}
