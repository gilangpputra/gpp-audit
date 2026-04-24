import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { formatRupiah } from '@shared/index'
import { useAsetStore } from '../../store/asetStore'
import { TrendingDown, X, AlertCircle } from 'lucide-react'

export function PenyusutanPage() {
  const { generatePenyusutan } = useAsetStore()
  const [filterAset, setFilterAset] = useState('')
  const [filterPeriode, setFilterPeriode] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showGenModal, setShowGenModal] = useState(false)
  const [genPeriode, setGenPeriode] = useState(new Date().toISOString().slice(0, 7))
  const [genResult, setGenResult] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [, forceUpdate] = useState(0)

  const filtered = useMemo(() => db.penyusutanAset.filter(p => {
    if (filterAset && p.asetId !== filterAset) return false
    if (filterPeriode && p.periode !== filterPeriode) return false
    if (filterStatus && p.status !== filterStatus) return false
    return true
  }).sort((a, b) => b.periode.localeCompare(a.periode)), [filterAset, filterPeriode, filterStatus])

  const summaryCards = useMemo(() => {
    const asetAktif = db.aset.filter(a => a.status === 'AKTIF')
    const totalPerolehan = asetAktif.reduce((s, a) => s + a.nilaiPerolehan, 0)
    const totalAkumulasi = db.penyusutanAset
      .filter(p => p.status === 'DIPOSTING')
      .reduce((sum, p) => {
        // only count latest per aset
        return sum
      }, 0)

    // Get latest penyusutan per aset
    const latestPerAset = new Map<string, number>()
    for (const p of db.penyusutanAset) {
      const cur = latestPerAset.get(p.asetId)
      if (!cur || p.periode > (db.penyusutanAset.find(pp => pp.asetId === p.asetId && pp.akumulasiPenyusutan === cur)?.periode ?? '')) {
        latestPerAset.set(p.asetId, p.akumulasiPenyusutan)
      }
    }
    const totalAkm = Array.from(latestPerAset.values()).reduce((s, v) => s + v, 0)
    const totalNilaiBuku = totalPerolehan - totalAkm

    return { totalPerolehan, totalAkm, totalNilaiBuku }
  }, [])

  // Preview aset yang akan di-generate
  const previewGenerate = useMemo(() => {
    if (!genPeriode) return []
    return db.aset.filter(a => a.status === 'AKTIF').map(a => {
      const sudahAda = db.penyusutanAset.some(p => p.asetId === a.id && p.periode === genPeriode)
      const nilaiSusut = Math.round((a.nilaiPerolehan - a.nilaiSisa) / (a.masaManfaat * 12))
      return { ...a, sudahAda, nilaiSusut }
    })
  }, [genPeriode])

  function handleGenerate() {
    setError('')
    try {
      const count = generatePenyusutan(genPeriode)
      setGenResult(count)
      forceUpdate(n => n + 1)
    } catch (e: any) { setError(e.message) }
  }

  const getAsetNama = (id: string) => db.aset.find(a => a.id === id)?.namaAset ?? id
  const periodes: string[] = Array.from(new Set<string>(db.penyusutanAset.map(p => p.periode))).sort().reverse()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Penyusutan Aset</h1>
          <p className="text-sm text-gray-500">Perhitungan penyusutan garis lurus per periode</p>
        </div>
        <button onClick={() => { setShowGenModal(true); setGenResult(null); setError('') }}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
          <TrendingDown size={16} /> Generate Penyusutan
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Nilai Perolehan', value: formatRupiah(summaryCards.totalPerolehan), color: 'bg-blue-50 text-blue-700' },
          { label: 'Total Akumulasi Penyusutan', value: formatRupiah(summaryCards.totalAkm), color: 'bg-orange-50 text-orange-700' },
          { label: 'Total Nilai Buku', value: formatRupiah(summaryCards.totalNilaiBuku), color: 'bg-green-50 text-green-700' },
        ].map(c => (
          <div key={c.label} className={`rounded-xl p-4 ${c.color.split(' ')[0]}`}>
            <p className={`text-xl font-bold ${c.color.split(' ')[1]}`}>{c.value}</p>
            <p className={`text-xs mt-0.5 ${c.color.split(' ')[1]} opacity-80`}>{c.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-3">
        <select value={filterAset} onChange={e => setFilterAset(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Aset</option>
          {db.aset.map(a => <option key={a.id} value={a.id}>{a.namaAset}</option>)}
        </select>
        <select value={filterPeriode} onChange={e => setFilterPeriode(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Periode</option>
          {periodes.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Status</option>
          <option value="DIHITUNG">Dihitung</option>
          <option value="DIPOSTING">Diposting</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Aset','Periode','Nilai Penyusutan','Akumulasi','Nilai Buku','Status'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{getAsetNama(p.asetId)}</td>
                <td className="px-4 py-3 font-mono text-gray-700">{p.periode}</td>
                <td className="px-4 py-3 text-gray-700">{formatRupiah(p.nilaiPenyusutan)}</td>
                <td className="px-4 py-3 text-gray-700">{formatRupiah(p.akumulasiPenyusutan)}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{formatRupiah(p.nilaiBuku)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.status === 'DIPOSTING' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {p.status === 'DIPOSTING' ? 'Diposting' : 'Dihitung'}
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400 text-sm">Belum ada data penyusutan</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Generate Modal */}
      {showGenModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[520px] max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-900">Generate Penyusutan Aset</h2>
              <button onClick={() => setShowGenModal(false)}><X size={18} className="text-gray-400" /></button>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1">Periode (Bulan-Tahun)</label>
              <input type="month" value={genPeriode} onChange={e => setGenPeriode(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
            </div>

            {genResult !== null ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-700 mb-4">
                Berhasil generate penyusutan untuk <strong>{genResult} aset</strong> periode <strong>{genPeriode}</strong>.
              </div>
            ) : (
              <>
                <p className="text-sm font-medium text-gray-700 mb-2">Preview aset yang akan dihitung:</p>
                <div className="border border-gray-200 rounded-lg overflow-hidden mb-4 max-h-64 overflow-y-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="px-3 py-2 text-left text-gray-500">Aset</th>
                        <th className="px-3 py-2 text-right text-gray-500">Estimasi Penyusutan</th>
                        <th className="px-3 py-2 text-center text-gray-500">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewGenerate.map(a => (
                        <tr key={a.id} className="border-b border-gray-50">
                          <td className="px-3 py-2 text-gray-800">{a.namaAset}</td>
                          <td className="px-3 py-2 text-right text-gray-700">{formatRupiah(a.nilaiSusut)}</td>
                          <td className="px-3 py-2 text-center">
                            {a.sudahAda ? (
                              <span className="text-xs text-gray-400">Sudah ada</span>
                            ) : (
                              <span className="text-xs text-green-600">Akan dibuat</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 flex items-center gap-2 mb-4">
                <AlertCircle size={14} /> {error}
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setShowGenModal(false)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600">
                {genResult !== null ? 'Tutup' : 'Batal'}
              </button>
              {genResult === null && (
                <button onClick={handleGenerate} disabled={!genPeriode}
                  className="flex-1 bg-primary-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
                  Generate Sekarang
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
