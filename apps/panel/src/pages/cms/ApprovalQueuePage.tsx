import { useState } from 'react'
import { CheckCircle, XCircle, FileText, Megaphone } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../store/cmsStore'
import { useAuthPanel } from '../../store/authStore'

interface ModalState { type: 'approve' | 'reject'; kind: 'artikel' | 'pengumuman'; id: string; judul: string }

export function ApprovalQueuePage() {
  const { approveArtikel, rejectArtikel, approvePengumuman, rejectPengumuman } = useCmsStore()
  const session = useAuthPanel(s => s.session)
  const [modal, setModal] = useState<ModalState | null>(null)
  const [catatan, setCatatan] = useState('')
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  const canApprove = session?.user.role.some(r => ['KEPALA_PESANTREN', 'SUPER_ADMIN'].includes(r))

  const waitingArtikel = db.artikel.filter(a => a.status === 'waiting_approval')
  const waitingPengumuman = db.pengumumanCMS.filter(p => p.status === 'waiting_approval')
  const total = waitingArtikel.length + waitingPengumuman.length

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function handleConfirm() {
    if (!modal) return
    if (modal.type === 'reject' && !catatan.trim()) return
    if (modal.kind === 'artikel') {
      if (modal.type === 'approve') { approveArtikel(modal.id, catatan || undefined); showToast('Artikel dipublikasikan') }
      else { rejectArtikel(modal.id, catatan); showToast('Artikel dikembalikan ke draft') }
    } else {
      if (modal.type === 'approve') { approvePengumuman(modal.id, catatan || undefined); showToast('Pengumuman dipublikasikan') }
      else { rejectPengumuman(modal.id, catatan); showToast('Pengumuman dikembalikan ke draft') }
    }
    setModal(null); setCatatan(''); refresh()
  }

  const ActionButtons = ({ kind, id, judul }: { kind: 'artikel' | 'pengumuman'; id: string; judul: string }) => (
    canApprove ? (
      <div className="flex gap-2">
        <button onClick={() => { setModal({ type: 'approve', kind, id, judul }); setCatatan('') }}
          className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg">
          <CheckCircle className="w-3.5 h-3.5" /> Setujui
        </button>
        <button onClick={() => { setModal({ type: 'reject', kind, id, judul }); setCatatan('') }}
          className="flex items-center gap-1.5 border border-red-300 text-red-600 hover:bg-red-50 text-xs font-medium px-3 py-1.5 rounded-lg">
          <XCircle className="w-3.5 h-3.5" /> Tolak
        </button>
      </div>
    ) : null
  )

  return (
    <div className="p-6 space-y-5">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      <div>
        <h1 className="text-xl font-bold text-gray-900">Approval Queue</h1>
        <p className="text-sm text-gray-500 mt-0.5">{total} konten menunggu persetujuan</p>
        {!canApprove && (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
            Hanya Kepala Pesantren atau Super Admin yang dapat menyetujui konten.
          </p>
        )}
      </div>

      {total === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-400">
          <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-400" />
          <p className="font-medium">Semua konten sudah diproses</p>
        </div>
      ) : (
        <div className="space-y-4">
          {waitingArtikel.map(art => {
            const penulis = db.staf.find(s => s.id === art.penulis_id)
            return (
              <div key={art.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <FileText className="w-3 h-3" /> Artikel
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900">{art.judul}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Oleh {penulis?.nama || '-'} · {art.updated_at}</p>
                    {art.catatan_approval && (
                      <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5 mt-2">
                        {art.catatan_approval}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-3"><ActionButtons kind="artikel" id={art.id} judul={art.judul} /></div>
              </div>
            )
          })}

          {waitingPengumuman.map(p => {
            const creator = db.staf.find(s => s.id === p.created_by)
            return (
              <div key={p.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Megaphone className="w-3 h-3" /> Pengumuman
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{p.target_audiens}</span>
                    </div>
                    <h3 className="font-semibold text-gray-900">{p.judul}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Oleh {creator?.nama || '-'} · {p.updated_at}</p>
                    {p.catatan_approval && (
                      <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5 mt-2">
                        {p.catatan_approval}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-3"><ActionButtons kind="pengumuman" id={p.id} judul={p.judul} /></div>
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-900 mb-1">
              {modal.type === 'approve' ? 'Setujui & Publikasikan' : 'Tolak Konten'}
            </h3>
            <p className="text-sm text-gray-500 mb-4 line-clamp-1">{modal.judul}</p>
            <textarea value={catatan} onChange={e => setCatatan(e.target.value)}
              placeholder={modal.type === 'approve' ? 'Catatan opsional…' : 'Alasan penolakan (wajib)'}
              rows={3}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" />
            {modal.type === 'reject' && !catatan.trim() && (
              <p className="text-xs text-red-500 mt-1">Catatan penolakan wajib diisi</p>
            )}
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setModal(null); setCatatan('') }}
                className="flex-1 border border-gray-200 text-gray-600 text-sm font-medium py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={handleConfirm}
                disabled={modal.type === 'reject' && !catatan.trim()}
                className={`flex-1 text-white text-sm font-medium py-2 rounded-lg ${
                  modal.type === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                } disabled:opacity-50`}>
                {modal.type === 'approve' ? 'Publikasikan' : 'Tolak'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
