import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { QrCode, Scan, CheckCircle, XCircle } from 'lucide-react'

export function GatePassPage() {
  const { generateGatePass, scanGatePass, getScanLog } = useBoardingStore()
  const [selectedIzin, setSelectedIzin] = useState<string>('')
  const [scanInput, setScanInput] = useState<string>('')
  const [scanResult, setScanResult] = useState<{ ok: boolean; message: string } | null>(null)
  const [generatedQR, setGeneratedQR] = useState<{ keluar: string; masuk: string } | null>(null)
  const [, forceUpdate] = useState(0)

  const izinDisetujui = db.izinSantri.filter(i => i.status === 'DISETUJUI')
  const scanLogs = getScanLog().slice(-10).reverse()

  function handleGenerate() {
    if (!selectedIzin) return
    const izin = db.izinSantri.find(i => i.id === selectedIzin)
    if (!izin) return
    const { keluar, masuk } = generateGatePass(selectedIzin, izin.santriId)
    setGeneratedQR({ keluar: keluar.kode, masuk: masuk.kode })
    forceUpdate(n => n + 1)
  }

  function handleScan() {
    if (!scanInput.trim()) return
    const result = scanGatePass(scanInput.trim(), 'staf-016')
    setScanResult(result)
    setScanInput('')
    setTimeout(() => setScanResult(null), 3000)
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">QR Gate Pass</h1>
        <p className="text-sm text-gray-500">Generate dan scan QR pass keluar/masuk santri</p>
        <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded mt-1 inline-block">Simulasi — QR berbasis teks</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Generate QR */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-primary-600" />
            <h2 className="text-sm font-semibold text-gray-800">Generate QR Pass</h2>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Pilih Izin yang Disetujui</label>
            <select value={selectedIzin} onChange={e => { setSelectedIzin(e.target.value); setGeneratedQR(null) }}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Pilih Izin --</option>
              {izinDisetujui.map(izin => {
                const santri = db.masterSantri.find(s => s.id === izin.santriId)
                return <option key={izin.id} value={izin.id}>{santri?.nama_lengkap} — {izin.tujuan} ({izin.tanggalKeluar})</option>
              })}
            </select>
          </div>
          <button onClick={handleGenerate} disabled={!selectedIzin}
            className="w-full py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
            Generate QR Pass
          </button>
          {generatedQR && (
            <div className="space-y-3 mt-3">
              {[
                { label: 'QR Keluar', kode: generatedQR.keluar, cls: 'border-orange-200 bg-orange-50' },
                { label: 'QR Masuk', kode: generatedQR.masuk, cls: 'border-green-200 bg-green-50' },
              ].map(({ label, kode, cls }) => (
                <div key={label} className={`border rounded-lg p-3 ${cls}`}>
                  <p className="text-xs font-semibold text-gray-700 mb-1">{label}</p>
                  <div className="flex items-center justify-center bg-white border border-gray-200 rounded p-4 mb-2">
                    <div className="grid grid-cols-5 gap-1">
                      {Array.from({ length: 25 }).map((_, i) => (
                        <div key={i} className={`w-4 h-4 rounded-sm ${Math.random() > 0.5 ? 'bg-gray-900' : 'bg-white border border-gray-200'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-center font-mono text-gray-600 select-all">{kode}</p>
                  <p className="text-xs text-center text-gray-400 mt-1">Salin kode di atas untuk simulasi scan</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scan QR */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Scan className="w-5 h-5 text-primary-600" />
            <h2 className="text-sm font-semibold text-gray-800">Scan QR Pass</h2>
          </div>
          <p className="text-xs text-gray-500">Masukkan kode QR untuk simulasi scan di pintu gerbang</p>
          <div className="flex gap-2">
            <input value={scanInput} onChange={e => setScanInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleScan()}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono"
              placeholder="Paste kode QR di sini..." />
            <button onClick={handleScan} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
              Scan
            </button>
          </div>

          {scanResult && (
            <div className={`flex items-center gap-2 p-3 rounded-lg ${scanResult.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
              {scanResult.ok ? <CheckCircle className="w-5 h-5 text-green-600 shrink-0" /> : <XCircle className="w-5 h-5 text-red-500 shrink-0" />}
              <span className="text-sm font-medium">{scanResult.message}</span>
            </div>
          )}

          {/* Riwayat Scan */}
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-2">Riwayat Scan Terbaru</p>
            <div className="space-y-1.5">
              {scanLogs.length === 0 && <p className="text-xs text-gray-400">Belum ada scan</p>}
              {scanLogs.map(log => {
                const santri = db.masterSantri.find(s => s.id === log.santriId)
                return (
                  <div key={log.id} className="flex items-center justify-between py-1.5 px-2 rounded bg-gray-50">
                    <div>
                      <p className="text-xs font-medium text-gray-700">{santri?.nama_lengkap ?? log.santriId}</p>
                      <p className="text-xs text-gray-400">{new Date(log.waktu).toLocaleString('id-ID')}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${log.tipe === 'KELUAR' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                      {log.tipe}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
