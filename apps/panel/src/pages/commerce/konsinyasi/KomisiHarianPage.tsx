import { useState } from 'react'
import { CheckCircle, XCircle, ChevronDown, ChevronUp, Clock, Banknote } from 'lucide-react'
import { db, generateId, persistDb, formatRupiah, formatTanggal } from '@shared/index'
import type { RekonsKomisiHarian } from '@shared/types'

type FilterStatus = 'SEMUA' | 'MENUNGGU_APPROVAL' | 'DISETUJUI' | 'DITOLAK' | 'DIBAYAR'

function StatusBadge({ status }: { status: RekonsKomisiHarian['status'] }) {
  if (status === 'MENUNGGU_APPROVAL') return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
      <Clock size={10} /> Menunggu
    </span>
  )
  if (status === 'DISETUJUI') return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
      <CheckCircle size={10} /> Disetujui
    </span>
  )
  if (status === 'DIBAYAR') return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
      <Banknote size={10} /> Dibayar
    </span>
  )
  return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
      <XCircle size={10} /> Ditolak
    </span>
  )
}

function TolakModal({ onConfirm, onClose }: { onConfirm: (alasan: string) => void; onClose: () => void }) {
  const [alasan, setAlasan] = useState('')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <h3 className="font-semibold text-gray-900">Tolak Rekon Komisi</h3>
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">Alasan penolakan</label>
          <textarea
            value={alasan}
            onChange={e => setAlasan(e.target.value)}
            rows={3}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-red-200 outline-none"
            placeholder="Jelaskan alasan penolakan..."
          />
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Batal</button>
          <button
            onClick={() => { if (alasan.trim()) onConfirm(alasan.trim()) }}
            disabled={!alasan.trim()}
            className="flex-1 py-2 bg-red-600 text-white text-sm rounded-xl hover:bg-red-700 disabled:opacity-50"
          >Tolak</button>
        </div>
      </div>
    </div>
  )
}

export default function KomisiHarianPage() {
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('SEMUA')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [tolakTarget, setTolakTarget] = useState<RekonsKomisiHarian | null>(null)
  const [, forceUpdate] = useState(0)

  const session = { user: { id: 'staf-001' } }

  const filteredList = [...db.rekonsKomisiHarian]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .filter(r => filterStatus === 'SEMUA' || r.status === filterStatus)

  function handleSetujui(rekons: RekonsKomisiHarian) {
    rekons.status = 'DISETUJUI'
    rekons.approvedBy = session.user.id
    rekons.approvedAt = new Date().toISOString()

    // Akumulasi komisi ke mitra
    const mitraKomisi: Record<string, number> = {}
    rekons.items.forEach(item => {
      mitraKomisi[item.mitraId] = (mitraKomisi[item.mitraId] ?? 0) + item.komisi
    })
    // Kurangi koreksi (void lintas hari)
    rekons.koreksiItems.forEach(k => {
      // koreksiDikurangi sudah per-mitra di item; kita perlu tahu mitraId-nya
      const produk = db.produk.find(p => p.id === k.produkId)
      if (produk?.mitraId) {
        mitraKomisi[produk.mitraId] = (mitraKomisi[produk.mitraId] ?? 0) - k.komisiDikurangi
      }
    })
    Object.entries(mitraKomisi).forEach(([mitraId, komisi]) => {
      const m = db.mitraKonsinyasi.find(x => x.id === mitraId)
      if (m) m.totalHutangKomisi = Math.max(0, m.totalHutangKomisi + komisi)
    })

    // auto-jurnal: debit 5012 Beban Komisi Konsinyasi → kredit 2102 Hutang Komisi
    if (rekons.totalKomisi > 0) {
      db.jurnalAkuntansi.push({
        id: generateId('jrn'),
        tanggal: rekons.tanggal,
        keterangan: `Komisi konsinyasi harian ${rekons.tanggal} (outlet ${rekons.outletId})`,
        debit: '5012',
        kredit: '2102',
        nominal: rekons.totalKomisi,
        refId: rekons.id,
        refType: 'komisi_harian',
      })
    }

    persistDb()
    forceUpdate(n => n + 1)
  }

  function handleTolak(rekons: RekonsKomisiHarian, alasan: string) {
    rekons.status = 'DITOLAK'
    rekons.rejectedReason = alasan
    persistDb()
    setTolakTarget(null)
    forceUpdate(n => n + 1)
  }

  const totalMenunggu = db.rekonsKomisiHarian.filter(r => r.status === 'MENUNGGU_APPROVAL').length
  const totalKomisiMenunggu = db.rekonsKomisiHarian
    .filter(r => r.status === 'MENUNGGU_APPROVAL')
    .reduce((s, r) => s + r.totalKomisi, 0)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Komisi Harian Konsinyasi</h2>
          <p className="text-xs text-gray-500 mt-0.5">Rekonsiliasi komisi per hari dari tutup shift (Z-Read)</p>
        </div>
        {totalMenunggu > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-2 text-sm text-yellow-800">
            <span className="font-semibold">{totalMenunggu}</span> rekons menunggu approval —{' '}
            <span className="font-semibold">{formatRupiah(totalKomisiMenunggu)}</span>
          </div>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {(['SEMUA', 'MENUNGGU_APPROVAL', 'DISETUJUI', 'DITOLAK', 'DIBAYAR'] as FilterStatus[]).map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              filterStatus === s
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {s === 'SEMUA' ? 'Semua'
              : s === 'MENUNGGU_APPROVAL' ? 'Menunggu Approval'
              : s === 'DISETUJUI' ? 'Disetujui'
              : s === 'DIBAYAR' ? 'Dibayar'
              : 'Ditolak'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {filteredList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
            <Clock className="w-8 h-8 text-gray-300" />
            <p className="text-sm">Belum ada data rekon komisi harian.</p>
            <p className="text-xs text-center text-gray-400 max-w-xs">
              Rekonsiliasi otomatis dibuat saat kasir menutup hari (Z-Read) di halaman Kasir POS.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr className="text-left text-xs text-gray-500">
                <th className="px-4 py-3 font-medium">Tanggal</th>
                <th className="px-4 py-3 font-medium">Outlet</th>
                <th className="px-4 py-3 font-medium text-center">Items</th>
                <th className="px-4 py-3 font-medium text-right">Total Komisi</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredList.map(r => {
                const outlet = db.outlet.find(o => o.id === r.outletId)
                const isExpanded = expandedId === r.id
                return (
                  <>
                    <tr key={r.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-700">{formatTanggal(r.tanggal)}</td>
                      <td className="px-4 py-3 text-gray-600">{outlet?.nama ?? r.outletId}</td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : r.id)}
                          className="flex items-center gap-1 mx-auto text-xs text-primary hover:underline"
                        >
                          {r.items.length} item
                          {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-900">
                        {formatRupiah(r.totalKomisi)}
                        {r.koreksiItems.length > 0 && (
                          <span className="block text-xs text-red-500 font-normal">
                            −{formatRupiah(r.koreksiItems.reduce((s, k) => s + k.komisiDikurangi, 0))} koreksi
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {r.status === 'MENUNGGU_APPROVAL' && (
                            <>
                              <button
                                onClick={() => handleSetujui(r)}
                                className="flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs hover:bg-green-100"
                              >
                                <CheckCircle size={12} /> Setujui
                              </button>
                              <button
                                onClick={() => setTolakTarget(r)}
                                className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs hover:bg-red-100"
                              >
                                <XCircle size={12} /> Tolak
                              </button>
                            </>
                          )}
                          {r.status === 'DITOLAK' && r.rejectedReason && (
                            <span className="text-xs text-gray-400 italic max-w-[160px] truncate">{r.rejectedReason}</span>
                          )}
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr key={`${r.id}-detail`} className="bg-gray-50">
                        <td colSpan={6} className="px-6 py-3">
                          <div className="text-xs text-gray-600 space-y-1">
                            <p className="font-medium text-gray-700 mb-2">Detail Item</p>
                            {r.items.map((item, i) => {
                              const mitra = db.mitraKonsinyasi.find(m => m.id === item.mitraId)
                              return (
                                <div key={i} className="flex justify-between">
                                  <span>{item.namaProduk} — {mitra?.nama ?? item.mitraId} × {item.jumlah}</span>
                                  <span className="font-medium">{formatRupiah(item.komisi)}</span>
                                </div>
                              )
                            })}
                            {r.koreksiItems.length > 0 && (
                              <>
                                <p className="font-medium text-red-600 mt-2">Koreksi Void</p>
                                {r.koreksiItems.map((k, i) => {
                                  const p = db.produk.find(pr => pr.id === k.produkId)
                                  return (
                                    <div key={i} className="flex justify-between text-red-600">
                                      <span>{p?.nama ?? k.produkId} × {k.jumlah} (void {formatTanggal(k.tanggalVoid)})</span>
                                      <span>−{formatRupiah(k.komisiDikurangi)}</span>
                                    </div>
                                  )
                                })}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {tolakTarget && (
        <TolakModal
          onConfirm={(alasan) => handleTolak(tolakTarget, alasan)}
          onClose={() => setTolakTarget(null)}
        />
      )}
    </div>
  )
}
