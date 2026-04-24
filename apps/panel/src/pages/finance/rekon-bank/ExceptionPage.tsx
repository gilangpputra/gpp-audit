import { useState } from 'react'
import { AlertCircle, CheckCircle, Eye, Clock } from 'lucide-react'
import { db, persistDb, formatRupiah } from '@shared/index'
import type { RekonException } from '@shared/types'

const TIPE_CONFIG: Record<string, { label: string; color: string }> = {
  NominalBeda:    { label: 'Nominal Beda',      color: 'bg-amber-100 text-amber-700' },
  TidakDitemukan: { label: 'Tidak Ditemukan',   color: 'bg-red-100 text-red-600' },
  Duplikat:       { label: 'Duplikat',           color: 'bg-purple-100 text-purple-700' },
  TidakRelevan:   { label: 'Tidak Relevan',      color: 'bg-gray-100 text-gray-500' },
}

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  Open:      { label: 'Open',       icon: AlertCircle,  color: 'text-red-500' },
  InReview:  { label: 'In Review',  icon: Eye,          color: 'text-amber-500' },
  Resolved:  { label: 'Resolved',   icon: CheckCircle,  color: 'text-green-500' },
  Diabaikan: { label: 'Diabaikan',  icon: Clock,        color: 'text-gray-400' },
}

function DetailModal({ exc, onClose, onUpdate }: { exc: RekonException; onClose: () => void; onUpdate: () => void }) {
  const [catatan, setCatatan] = useState(exc.catatan ?? '')
  const mutasi = db.mutasiBankDummy.find(m => m.id === exc.mutasiBankId)

  function handleResolve() {
    exc.status = 'Resolved'
    exc.catatan = catatan
    exc.resolvedAt = new Date().toISOString()
    exc.ditanganiOleh = 'staf-003'
    persistDb()
    onUpdate()
    onClose()
  }

  function handleReview() {
    exc.status = 'InReview'
    exc.catatan = catatan
    exc.ditanganiOleh = 'staf-003'
    persistDb()
    onUpdate()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-gray-900">Detail Exception</p>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex gap-2">
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TIPE_CONFIG[exc.tipe]?.color}`}>
              {TIPE_CONFIG[exc.tipe]?.label}
            </span>
            <span className="text-gray-400">·</span>
            <span className="text-gray-500">{exc.createdAt.slice(0,10)}</span>
          </div>

          {mutasi && (
            <div className="bg-gray-50 rounded-xl px-3 py-2">
              <p className="text-xs text-gray-500 mb-1">Mutasi Bank</p>
              <p className="font-medium text-gray-800">{mutasi.deskripsi}</p>
              <p className="text-xs text-gray-500 mt-0.5">{mutasi.tanggal} · {mutasi.bankKode} ·{' '}
                <span className={mutasi.tipe === 'Kredit' ? 'text-green-700 font-medium' : 'text-red-600 font-medium'}>
                  {mutasi.tipe === 'Kredit' ? '+' : '-'}{formatRupiah(mutasi.nominal)}
                </span>
              </p>
            </div>
          )}

          <div>
            <p className="text-xs text-gray-500 mb-1">Penyebab</p>
            <p className="text-gray-700">{exc.penyebab}</p>
          </div>

          <div>
            <label className="text-xs text-gray-500 mb-1 block">Catatan Penanganan</label>
            <textarea value={catatan} onChange={e => setCatatan(e.target.value)} rows={3}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-300"
              placeholder="Tulis catatan penanganan..." />
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Tutup</button>
          {exc.status !== 'Resolved' && (
            <>
              <button onClick={handleReview}
                className="px-4 py-2 text-sm border border-amber-200 text-amber-700 rounded-xl hover:bg-amber-50">
                Tandai In Review
              </button>
              <button onClick={handleResolve}
                className="px-4 py-2 text-sm bg-green-600 text-white rounded-xl hover:bg-green-700">
                Tandai Resolved
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export function ExceptionPage() {
  const [, forceUpdate]  = useState(0)
  const [selected, setSelected] = useState<RekonException | null>(null)

  const exceptions = db.rekonException
  const openCount     = exceptions.filter(e => e.status === 'Open').length
  const inReviewCount = exceptions.filter(e => e.status === 'InReview').length
  const resolvedCount = exceptions.filter(e => e.status === 'Resolved').length

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Exception Handling</h2>
        <p className="text-xs text-gray-500 mt-0.5">Workflow penanganan transaksi pengecualian rekonsiliasi bank</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Open',      count: openCount,     bg: 'bg-red-50',    text: 'text-red-700',   border: 'border-red-100' },
          { label: 'In Review', count: inReviewCount, bg: 'bg-amber-50',  text: 'text-amber-700', border: 'border-amber-100' },
          { label: 'Resolved',  count: resolvedCount, bg: 'bg-green-50',  text: 'text-green-700', border: 'border-green-100' },
        ].map(c => (
          <div key={c.label} className={`${c.bg} border ${c.border} rounded-2xl p-4`}>
            <p className={`text-xs ${c.text} mb-1`}>{c.label}</p>
            <p className={`text-2xl font-bold ${c.text}`}>{c.count}</p>
          </div>
        ))}
      </div>

      {/* Exception list */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Tipe</th>
              <th className="px-4 py-3 text-left">Penyebab</th>
              <th className="px-4 py-3 text-left">Mutasi</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {exceptions.map(exc => {
              const mutasi = db.mutasiBankDummy.find(m => m.id === exc.mutasiBankId)
              const StatusIcon = STATUS_CONFIG[exc.status]?.icon ?? AlertCircle
              return (
                <tr key={exc.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TIPE_CONFIG[exc.tipe]?.color}`}>
                      {TIPE_CONFIG[exc.tipe]?.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 max-w-xs">
                    <p className="line-clamp-2">{exc.penyebab}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {mutasi ? (
                      <>
                        <p className="font-medium text-gray-700 truncate max-w-[180px]">{mutasi.deskripsi}</p>
                        <p className="text-gray-400">{mutasi.tanggal} · {formatRupiah(mutasi.nominal)}</p>
                      </>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`flex items-center justify-center gap-1 ${STATUS_CONFIG[exc.status]?.color}`}>
                      <StatusIcon className="w-4 h-4" />
                      <span className="text-xs font-medium">{STATUS_CONFIG[exc.status]?.label}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => setSelected(exc)}
                      className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50">
                      Detail
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {selected && (
        <DetailModal exc={selected} onClose={() => setSelected(null)} onUpdate={() => forceUpdate(n => n + 1)} />
      )}
    </div>
  )
}
