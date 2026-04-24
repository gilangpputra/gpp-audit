import { useState, useMemo } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import type { SupportTicket, StatusTiket, KategoriTiket } from '@shared/types'
import { MessageCircle, Search, Plus, Send } from 'lucide-react'

const STATUS_COLORS: Record<StatusTiket, string> = {
  BARU: 'bg-blue-100 text-blue-700',
  DIBACA: 'bg-gray-100 text-gray-600',
  DIPROSES: 'bg-yellow-100 text-yellow-700',
  MENUNGGU_KONFIRMASI: 'bg-purple-100 text-purple-700',
  DIESKALASI: 'bg-red-100 text-red-700',
  SELESAI: 'bg-green-100 text-green-700',
  DITUTUP: 'bg-gray-100 text-gray-500',
}

const KATEGORI_LABELS: Record<KategoriTiket, string> = {
  TEKNIS_PENDAFTARAN: 'Teknis Pendaftaran',
  PEMBAYARAN: 'Pembayaran',
  DOKUMEN: 'Dokumen',
  LAINNYA: 'Lainnya',
}

export function HelpdeskPage() {
  const [filterStatus, setFilterStatus] = useState('')
  const [filterKategori, setFilterKategori] = useState('')
  const [search, setSearch] = useState('')
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null)
  const [balasan, setBalasan] = useState('')
  const [showBuatTiket, setShowBuatTiket] = useState(false)
  const [newTiket, setNewTiket] = useState({ namaPengaju: '', subjek: '', kategori: 'LAINNYA' as KategoriTiket, pesan: '' })
  const [refresh, setRefresh] = useState(0)

  const tiketList = useMemo(() => {
    let items = [...db.supportTicket]
    if (filterStatus) items = items.filter(t => t.status === filterStatus)
    if (filterKategori) items = items.filter(t => t.kategori === filterKategori)
    if (search) items = items.filter(t =>
      t.subjek.toLowerCase().includes(search.toLowerCase()) ||
      t.namaPengaju.toLowerCase().includes(search.toLowerCase()) ||
      t.noTiket.toLowerCase().includes(search.toLowerCase())
    )
    return items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [filterStatus, filterKategori, search, refresh])

  const percakapan = useMemo(() =>
    activeTicket ? db.ticketPercakapan.filter(p => p.tiketId === activeTicket.id)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    : [], [activeTicket, refresh])

  const stats = useMemo(() => ({
    baru: db.supportTicket.filter(t => t.status === 'BARU').length,
    diproses: db.supportTicket.filter(t => t.status === 'DIPROSES').length,
    menunggu: db.supportTicket.filter(t => t.status === 'MENUNGGU_KONFIRMASI').length,
  }), [refresh])

  const isClosed = activeTicket?.status === 'SELESAI' || activeTicket?.status === 'DITUTUP'

  function kirimBalasan(aksi: 'BALAS' | 'BUTUH_INFO' | 'SELESAI' | 'ESKALASI') {
    if (!activeTicket || (!balasan.trim() && aksi === 'BALAS')) return
    const now = new Date().toISOString()
    if (balasan.trim()) {
      db.ticketPercakapan.push({
        id: generateId('tcp'), tiketId: activeTicket.id,
        pengirimType: 'PANITIA', pengirimNama: 'Staf Panel',
        pesan: balasan, createdAt: now,
      })
    }
    const statusMap: Record<string, StatusTiket> = {
      BALAS: 'DIPROSES', BUTUH_INFO: 'MENUNGGU_KONFIRMASI',
      SELESAI: 'SELESAI', ESKALASI: 'DIESKALASI',
    }
    const idx = db.supportTicket.findIndex(t => t.id === activeTicket.id)
    db.supportTicket[idx].status = statusMap[aksi]
    db.supportTicket[idx].updatedAt = now
    if (aksi === 'SELESAI') db.supportTicket[idx].closedAt = now
    persistDb()
    setBalasan('')
    setActiveTicket({ ...db.supportTicket[idx] })
    setRefresh(r => r + 1)
  }

  function buatTiketBaru() {
    const now = new Date().toISOString()
    const noTiket = `TKT/2026/03/${String(db.supportTicket.length + 1).padStart(3, '0')}`
    const tiket: SupportTicket = {
      id: generateId('tkt'), noTiket, calonSantriId: 'manual',
      namaPengaju: newTiket.namaPengaju, kategori: newTiket.kategori,
      subjek: newTiket.subjek, status: 'BARU',
      createdAt: now, updatedAt: now,
    }
    db.supportTicket.push(tiket)
    if (newTiket.pesan) {
      db.ticketPercakapan.push({
        id: generateId('tcp'), tiketId: tiket.id,
        pengirimType: 'PANITIA', pengirimNama: 'Staf Panel',
        pesan: newTiket.pesan, createdAt: now,
      })
    }
    persistDb()
    setShowBuatTiket(false)
    setNewTiket({ namaPengaju: '', subjek: '', kategori: 'LAINNYA', pesan: '' })
    setRefresh(r => r + 1)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Helpdesk PPSB</h1>
          <p className="text-gray-500 text-sm mt-1">Tangani pertanyaan dan kendala dari calon santri</p>
        </div>
        <button onClick={() => setShowBuatTiket(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Buat Tiket
        </button>
      </div>

      {/* Stats mini */}
      <div className="flex gap-4 text-sm">
        <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full font-medium">{stats.baru} Baru</span>
        <span className="px-3 py-1 bg-yellow-50 text-yellow-700 rounded-full font-medium">{stats.diproses} Diproses</span>
        <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full font-medium">{stats.menunggu} Menunggu Konfirmasi</span>
      </div>

      <div className="flex gap-4 h-[calc(100vh-280px)]">
        {/* Sidebar tiket */}
        <div className="w-80 shrink-0 flex flex-col gap-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari tiket..."
                className="pl-8 pr-2 py-2 border border-gray-300 rounded-lg text-xs w-full focus:outline-none" />
            </div>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-2 py-2 text-xs focus:outline-none">
              <option value="">Status</option>
              {(['BARU', 'DIBACA', 'DIPROSES', 'MENUNGGU_KONFIRMASI', 'DIESKALASI', 'SELESAI'] as const).map(s =>
                <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1.5">
            {tiketList.map(t => (
              <div key={t.id} onClick={() => setActiveTicket(t)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${activeTicket?.id === t.id ? 'border-primary-300 bg-primary-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-gray-400">{t.noTiket}</span>
                  <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[t.status]}`}>{t.status}</span>
                </div>
                <p className="text-sm font-medium text-gray-900 truncate">{t.subjek}</p>
                <p className="text-xs text-gray-500 mt-0.5">{t.namaPengaju}</p>
              </div>
            ))}
            {tiketList.length === 0 && <p className="text-sm text-gray-400 text-center py-8">Tidak ada tiket</p>}
          </div>
        </div>

        {/* Panel detail */}
        <div className="flex-1 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden">
          {!activeTicket ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center"><MessageCircle className="w-10 h-10 mx-auto mb-2 opacity-30" /><p>Pilih tiket untuk melihat percakapan</p></div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="px-4 py-3 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{activeTicket.subjek}</p>
                    <p className="text-xs text-gray-500">{activeTicket.namaPengaju} · {KATEGORI_LABELS[activeTicket.kategori]} · {activeTicket.noTiket}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[activeTicket.status]}`}>{activeTicket.status}</span>
                </div>
              </div>
              {/* Percakapan */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {percakapan.map(p => (
                  <div key={p.id} className={`flex ${p.pengirimType === 'PANITIA' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-lg px-3 py-2 text-sm ${p.pengirimType === 'PANITIA' ? 'bg-primary-50 text-primary-900' : 'bg-gray-100 text-gray-800'}`}>
                      <p className="text-xs font-medium mb-1 opacity-70">{p.pengirimNama}</p>
                      <p>{p.pesan}</p>
                      <p className="text-xs opacity-50 mt-1">{p.createdAt.slice(0, 16).replace('T', ' ')}</p>
                    </div>
                  </div>
                ))}
                {percakapan.length === 0 && <p className="text-center text-sm text-gray-400">Belum ada percakapan</p>}
              </div>
              {/* Reply form */}
              {!isClosed && (
                <div className="border-t border-gray-100 p-3">
                  <textarea value={balasan} onChange={e => setBalasan(e.target.value)} rows={2} placeholder="Tulis balasan..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none mb-2" />
                  <div className="flex gap-2">
                    <button onClick={() => kirimBalasan('BALAS')} disabled={!balasan.trim()}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700 disabled:opacity-50">
                      <Send className="w-3.5 h-3.5" /> Balas
                    </button>
                    <button onClick={() => kirimBalasan('BUTUH_INFO')}
                      className="px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg text-xs font-medium hover:bg-purple-100">Butuh Info</button>
                    <button onClick={() => kirimBalasan('SELESAI')}
                      className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium hover:bg-green-100">Tandai Selesai</button>
                    <button onClick={() => kirimBalasan('ESKALASI')}
                      className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-medium hover:bg-red-100">Eskalasi</button>
                  </div>
                </div>
              )}
              {isClosed && <div className="p-3 text-center text-sm text-gray-400 border-t border-gray-100">Tiket ini sudah ditutup</div>}
            </>
          )}
        </div>
      </div>

      {/* Modal buat tiket */}
      {showBuatTiket && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-semibold">Buat Tiket Manual</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-700">Nama Pengaju</label>
                <input value={newTiket.namaPengaju} onChange={e => setNewTiket(f => ({ ...f, namaPengaju: e.target.value }))}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Kategori</label>
                <select value={newTiket.kategori} onChange={e => setNewTiket(f => ({ ...f, kategori: e.target.value as KategoriTiket }))}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  {Object.entries(KATEGORI_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Subjek</label>
                <input value={newTiket.subjek} onChange={e => setNewTiket(f => ({ ...f, subjek: e.target.value }))}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Pesan Awal</label>
                <textarea value={newTiket.pesan} onChange={e => setNewTiket(f => ({ ...f, pesan: e.target.value }))} rows={3}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowBuatTiket(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={buatTiketBaru} disabled={!newTiket.namaPengaju || !newTiket.subjek}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">Buat Tiket</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
