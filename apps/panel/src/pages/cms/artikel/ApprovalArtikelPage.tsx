import { useState } from 'react'
import { CheckCircle, XCircle, Eye, AlertCircle } from 'lucide-react'
import { db } from '@shared/index'
import { generateId, persistDb } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import { useAuthPanel } from '../../../store/authStore'

interface ModalState { type: 'approve' | 'reject'; id: string; judul: string }

export function ApprovalArtikelPage() {
  const { approveArtikel, rejectArtikel } = useCmsStore()
  const session = useAuthPanel(s => s.session)
  const [modal, setModal] = useState<ModalState | null>(null)
  const [catatan, setCatatan] = useState('')
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  const canApprove = session?.user.role.some(r => ['KEPALA_PESANTREN', 'SUPER_ADMIN'].includes(r))

  // Include recently-processed articles so staf can see "sudah diproses" state (skenario 73)
  const allPendingOrRecent = db.artikel
    .filter(a => a.status === 'waiting_approval' || a.status === 'published' || a.status === 'draft')
    .filter(a => {
      if (a.status === 'waiting_approval') return true
      // Show recently-acted items (within current session — logged in logAktivitasCMS)
      return db.logAktivitasCMS.some(l => l.konten_id === a.id && (l.aksi === 'APPROVE' || l.aksi === 'REJECT'))
    })
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  const waiting = allPendingOrRecent

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  function handleConfirm() {
    if (!modal) return
    // Guard: check status hasn't changed concurrently (skenario 73)
    const current = db.artikel.find(a => a.id === modal.id)
    if (!current || current.status !== 'waiting_approval') {
      showToast('Artikel ini sudah diproses oleh pengguna lain')
      setModal(null); setCatatan(''); refresh()
      return
    }
    const aksi = modal.type === 'approve' ? 'APPROVE' as const : 'REJECT' as const
    if (modal.type === 'approve') {
      approveArtikel(modal.id, catatan || undefined)
      showToast('Artikel berhasil disetujui dan dipublikasikan')
    } else {
      if (!catatan.trim()) return
      rejectArtikel(modal.id, catatan)
      showToast('Artikel dikembalikan ke draft dengan catatan')
    }
    // Write log
    const staffId = session?.user.id || 'unknown'
    db.logAktivitasCMS.unshift({
      id: generateId('lac'),
      tipe_konten: 'artikel',
      konten_id: modal.id,
      judul_konten: modal.judul,
      aksi,
      dilakukan_oleh: staffId,
      catatan: catatan || undefined,
      created_at: new Date().toISOString(),
    })
    persistDb()
    setModal(null)
    setCatatan('')
    refresh()
  }

  return (
    <div className="p-6 space-y-5">
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>
      )}

      <div>
        <h1 className="text-xl font-bold text-gray-900">Approval Artikel</h1>
        <p className="text-sm text-gray-500 mt-0.5">{waiting.length} artikel menunggu persetujuan</p>
        {!canApprove && (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
            Hanya Kepala Pesantren atau Super Admin yang dapat menyetujui artikel.
          </p>
        )}
      </div>

      {waiting.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-400">
          <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-400" />
          <p className="font-medium">Tidak ada artikel yang menunggu persetujuan</p>
        </div>
      ) : (
        <div className="space-y-4">
          {waiting.map(art => {
            const penulis = db.staf.find(s => s.id === art.penulis_id)
            const kat = db.kategoriKonten.find(k => k.id === art.kategori_id)
            const sudahDiproses = art.status !== 'waiting_approval'
            return (
              <div key={art.id} className={`bg-white rounded-xl border shadow-sm p-5 ${sudahDiproses ? 'border-gray-100 opacity-70' : 'border-gray-100'}`}>
                {sudahDiproses && (
                  <div className="flex items-center gap-2 mb-3 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                    <AlertCircle className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    Artikel ini sudah diproses — status saat ini:
                    <span className={`font-medium ${art.status === 'published' ? 'text-green-600' : 'text-amber-600'}`}>
                      {art.status === 'published' ? 'Terbit' : 'Draft'}
                    </span>
                  </div>
                )}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">{art.judul}</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Oleh {penulis?.nama || '-'} · {kat?.nama || '-'} · {art.updated_at}
                    </p>
                    {art.excerpt && <p className="text-sm text-gray-600 mt-2 line-clamp-2">{art.excerpt}</p>}
                    {art.catatan_approval && (
                      <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5 mt-2">
                        Catatan penulis: {art.catatan_approval}
                      </p>
                    )}
                  </div>
                  {art.gambar_sampul && (
                    <img src={art.gambar_sampul} alt="" className="w-20 h-14 object-cover rounded-lg shrink-0" />
                  )}
                </div>
                <div className="mt-4 flex items-center gap-3">
                  {canApprove && !sudahDiproses && (
                    <>
                      <button
                        onClick={() => { setModal({ type: 'approve', id: art.id, judul: art.judul }); setCatatan('') }}
                        className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
                      >
                        <CheckCircle className="w-4 h-4" /> Setujui
                      </button>
                      <button
                        onClick={() => { setModal({ type: 'reject', id: art.id, judul: art.judul }); setCatatan('') }}
                        className="flex items-center gap-1.5 border border-red-300 text-red-600 hover:bg-red-50 text-sm font-medium px-4 py-2 rounded-lg"
                      >
                        <XCircle className="w-4 h-4" /> Tolak
                      </button>
                    </>
                  )}
                  <a href={`/cms/artikel/${art.id}/edit`} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600">
                    <Eye className="w-4 h-4" /> Baca selengkapnya
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal Approve/Reject */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-900 mb-1">
              {modal.type === 'approve' ? 'Setujui Artikel' : 'Tolak Artikel'}
            </h3>
            <p className="text-sm text-gray-500 mb-4 line-clamp-2">{modal.judul}</p>
            <textarea
              value={catatan} onChange={e => setCatatan(e.target.value)}
              placeholder={modal.type === 'approve' ? 'Catatan opsional…' : 'Alasan penolakan (wajib diisi)'}
              rows={3}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
            />
            {modal.type === 'reject' && !catatan.trim() && (
              <p className="text-xs text-red-500 mt-1">Catatan penolakan wajib diisi</p>
            )}
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setModal(null); setCatatan('') }}
                className="flex-1 border border-gray-200 text-gray-600 text-sm font-medium py-2 rounded-lg hover:bg-gray-50">
                Batal
              </button>
              <button onClick={handleConfirm}
                disabled={modal.type === 'reject' && !catatan.trim()}
                className={`flex-1 text-white text-sm font-medium py-2 rounded-lg ${
                  modal.type === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                } disabled:opacity-50 disabled:cursor-not-allowed`}>
                {modal.type === 'approve' ? 'Publikasikan' : 'Tolak & Kembalikan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
