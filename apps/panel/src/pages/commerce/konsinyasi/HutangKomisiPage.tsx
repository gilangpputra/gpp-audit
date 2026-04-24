import { useState } from 'react'
import { Handshake, ChevronRight, Clock, Info } from 'lucide-react'
import { db, formatRupiah, formatTanggal } from '@shared/index'

export function HutangKomisiPage() {
  const [selectedMitraId, setSelectedMitraId] = useState<string | null>(null)

  const aktivMitra = db.mitraKonsinyasi.filter(m => m.isActive)
  const selectedMitra = db.mitraKonsinyasi.find(m => m.id === selectedMitraId) ?? null

  const riwayatBayar = selectedMitraId
    ? db.pembayaranKomisi
        .filter(p => p.mitraId === selectedMitraId)
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    : []

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Hutang Komisi</h2>
        <p className="text-xs text-gray-500 mt-0.5">Monitor status hutang komisi ke mitra konsinyasi</p>
      </div>

      {/* Info note */}
      <div className="flex items-start gap-2.5 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
        <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700">
          Pembayaran komisi dikelola oleh bagian <strong>Keuangan</strong>.
          Halaman ini hanya menampilkan status hutang dan riwayat pembayaran.
          Untuk mencatat pembayaran baru, buka <strong>Keuangan → Hutang Komisi Konsinyasi</strong>.
        </p>
      </div>

      <div className="flex gap-4 h-[calc(70vh-120px)] min-h-[360px]">
        {/* Left panel */}
        <div className="w-72 shrink-0 border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
            <p className="text-xs font-medium text-gray-600">{aktivMitra.length} mitra aktif</p>
          </div>
          <div className="overflow-y-auto flex-1">
            {aktivMitra.length === 0 ? (
              <div className="flex items-center justify-center h-24 text-sm text-gray-400">Tidak ada mitra aktif</div>
            ) : aktivMitra.map(m => {
              const isSelected = selectedMitraId === m.id
              const adaHutang = m.totalHutangKomisi > 0
              return (
                <button key={m.id} onClick={() => setSelectedMitraId(m.id)}
                  className={`w-full text-left px-3 py-3 border-b border-gray-100 flex items-center justify-between hover:bg-gray-50 transition-colors ${isSelected ? 'bg-primary-50' : ''}`}>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium truncate ${isSelected ? 'text-primary-700' : 'text-gray-900'}`}>{m.nama}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{m.persentaseBagiHasil}% bagi hasil</p>
                    {adaHutang ? (
                      <p className="text-xs font-semibold text-red-600 mt-0.5">{formatRupiah(m.totalHutangKomisi)}</p>
                    ) : (
                      <span className="inline-block text-xs text-green-600 font-medium mt-0.5">Lunas</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 ml-2 shrink-0">
                    <span className={`inline-block px-1.5 py-0.5 rounded-full text-xs font-medium ${
                      adaHutang ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'
                    }`}>
                      {adaHutang ? 'Ada Hutang' : 'Lunas'}
                    </span>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-primary-500' : 'text-gray-300'}`} />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1 border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          {!selectedMitra ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-400">
              <Handshake className="w-10 h-10 text-gray-300" />
              <p className="text-sm">Pilih mitra untuk melihat riwayat pembayaran komisi</p>
            </div>
          ) : (
            <>
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <p className="text-sm font-semibold text-gray-900">{selectedMitra.nama}</p>
                <p className="text-xs text-gray-500">
                  Total hutang:{' '}
                  <strong className={selectedMitra.totalHutangKomisi > 0 ? 'text-red-600' : 'text-green-600'}>
                    {selectedMitra.totalHutangKomisi > 0 ? formatRupiah(selectedMitra.totalHutangKomisi) : 'Lunas'}
                  </strong>
                </p>
              </div>

              {/* Antrian rekons DISETUJUI */}
              {(() => {
                const antrian = db.rekonsKomisiHarian.filter(r =>
                  r.status === 'DISETUJUI' &&
                  r.items.some(i => i.mitraId === selectedMitraId)
                )
                if (antrian.length === 0) return null
                const totalAntrian = antrian.reduce((s, r) => {
                  const km = r.items.filter(i => i.mitraId === selectedMitraId).reduce((x, i) => x + i.komisi, 0)
                  const koreksi = r.koreksiItems.reduce((x, k) => {
                    const p = db.produk.find(pr => pr.id === k.produkId)
                    return p?.mitraId === selectedMitraId ? x + k.komisiDikurangi : x
                  }, 0)
                  return s + Math.max(0, km - koreksi)
                }, 0)
                return (
                  <div className="border-b border-yellow-200 bg-yellow-50 px-4 py-2.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Clock size={13} className="text-yellow-600" />
                      <p className="text-xs font-semibold text-yellow-700">
                        {antrian.length} rekons menunggu pembayaran — {formatRupiah(totalAntrian)}
                      </p>
                    </div>
                    <p className="text-xs text-yellow-600">Proses pembayaran di Keuangan → Hutang Komisi Konsinyasi</p>
                  </div>
                )
              })()}

              <div className="overflow-y-auto flex-1">
                {riwayatBayar.length === 0 ? (
                  <div className="flex items-center justify-center h-32 text-sm text-gray-400">
                    Belum ada riwayat pembayaran komisi
                  </div>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-white border-b border-gray-100">
                      <tr className="text-left text-xs text-gray-500">
                        <th className="px-4 py-2.5 font-medium">Tanggal</th>
                        <th className="px-4 py-2.5 font-medium text-right">Nominal</th>
                        <th className="px-4 py-2.5 font-medium">Metode</th>
                        <th className="px-4 py-2.5 font-medium">Referensi</th>
                        <th className="px-4 py-2.5 font-medium">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {riwayatBayar.map(p => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">
                            {formatTanggal(p.tanggal)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold text-gray-900">
                            {formatRupiah(p.nominal)}
                          </td>
                          <td className="px-4 py-2.5">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                              p.metode === 'TUNAI' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                              {p.metode}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-xs text-gray-500">
                            {p.nomorReferensi ?? '—'}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-gray-500">{p.keterangan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
