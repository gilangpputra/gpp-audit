import { useState } from 'react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { AturanDenda, DendaTagihan, AturanNotifikasiWallet } from '@shared/types'
import { Plus, Play, AlertCircle, Bell } from 'lucide-react'

function StatusAturanBadge({ status }: { status: string }) {
  const map: Record<string, string> = { DRAFT: 'bg-gray-100 text-gray-500', AKTIF: 'bg-green-100 text-green-700', NONAKTIF: 'bg-red-100 text-red-600' }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[status] ?? 'bg-gray-100'}`}>{status}</span>
}

function formatBesaran(a: AturanDenda) {
  if (a.metode === 'PERSEN_PER_HARI') return `${a.besaran}%/hari`
  if (a.metode === 'NOMINAL_PER_HARI') return `${formatRupiah(a.besaran)}/hari`
  return formatRupiah(a.besaran)
}

interface ModalAturanProps { item?: AturanDenda; onClose: () => void }
function ModalAturan({ item, onClose }: ModalAturanProps) {
  const [form, setForm] = useState({
    nama: item?.nama ?? '', metode: item?.metode ?? 'NOMINAL_PER_HARI' as AturanDenda['metode'],
    besaran: item ? String(item.besaran) : '', maksimumDenda: item ? String(item.maksimumDenda ?? '') : '',
    tglMulai: item?.tglMulai ?? '',
  })
  function save() {
    if (!form.nama || !form.besaran || !form.tglMulai) return alert('Isi semua field wajib')
    if (item) {
      const idx = db.aturanDenda.findIndex(d => d.id === item.id)
      if (idx >= 0) {
        db.aturanDenda[idx] = { ...db.aturanDenda[idx], nama: form.nama, metode: form.metode, besaran: Number(form.besaran), maksimumDenda: form.maksimumDenda ? Number(form.maksimumDenda) : undefined, tglMulai: form.tglMulai, updatedAt: new Date().toISOString() }
      }
    } else {
      const newItem: AturanDenda = { id: generateId('dnd'), nama: form.nama, metode: form.metode, besaran: Number(form.besaran), maksimumDenda: form.maksimumDenda ? Number(form.maksimumDenda) : undefined, tglMulai: form.tglMulai, status: 'DRAFT', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
      db.aturanDenda.push(newItem)
    }
    persistDb(); onClose()
  }
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4">
        <h3 className="font-bold text-gray-900">{item ? 'Edit Aturan Denda' : 'Tambah Aturan Denda'}</h3>
        <div className="space-y-3">
          <div><label className="text-xs text-gray-500">Nama Aturan*</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))} /></div>
          <div><label className="text-xs text-gray-500">Metode*</label>
            <div className="flex gap-3 mt-1">
              {(['NOMINAL_PER_HARI', 'PERSEN_PER_HARI', 'NOMINAL_SEKALI'] as const).map(m => (
                <label key={m} className="flex items-center gap-1.5 text-sm cursor-pointer">
                  <input type="radio" checked={form.metode === m} onChange={() => setForm(f => ({ ...f, metode: m }))} />
                  {m === 'NOMINAL_PER_HARI' ? 'Nominal/hari' : m === 'PERSEN_PER_HARI' ? 'Persen/hari' : 'Nominal sekali'}
                </label>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500">Besaran*</label><input type="number" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.besaran} onChange={e => setForm(f => ({ ...f, besaran: e.target.value }))} /></div>
            <div><label className="text-xs text-gray-500">Maks. Denda (Rp)</label><input type="number" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.maksimumDenda} onChange={e => setForm(f => ({ ...f, maksimumDenda: e.target.value }))} /></div>
          </div>
          <div><label className="text-xs text-gray-500">Berlaku Mulai*</label><input type="date" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.tglMulai} onChange={e => setForm(f => ({ ...f, tglMulai: e.target.value }))} /></div>
        </div>
        <div className="flex gap-2 justify-end pt-2"><button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button><button onClick={save} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Simpan</button></div>
      </div>
    </div>
  )
}

interface SimulasiState { tagihanId: string; aturanId: string; preview: string }

export function DendaPage() {
  const [tab, setTab] = useState<'aturan' | 'log' | 'notif'>('aturan')
  const [modal, setModal] = useState<null | 'tambah' | { type: 'edit'; item: AturanDenda }>( null)
  const [simulasi, setSimulasi] = useState<SimulasiState>({ tagihanId: '', aturanId: '', preview: '' })
  const [showSimulasi, setShowSimulasi] = useState(false)
  const [showBatchPreview, setShowBatchPreview] = useState(false)
  const [batchPreview, setBatchPreview] = useState<{ tagihanId: string; namaSantri: string; hari: number; denda: number }[]>([])
  const [filterLogSearch, setFilterLogSearch] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [batalModal, setBatalModal] = useState<{ open: boolean; item: DendaTagihan | null }>({ open: false, item: null })
  const [alasanBatal, setAlasanBatal] = useState('')
  const [, forceUpdate] = useState(0)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 3500) }

  const TODAY = new Date('2026-03-20')

  function toggleStatus(a: AturanDenda) {
    const idx = db.aturanDenda.findIndex(d => d.id === a.id)
    if (idx >= 0) {
      db.aturanDenda[idx].status = db.aturanDenda[idx].status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF'
      db.aturanDenda[idx].updatedAt = new Date().toISOString()
      persistDb(); forceUpdate(n => n + 1)
    }
  }

  function hitungDenda(aturan: AturanDenda, hari: number, nominal: number): number {
    let denda = 0
    if (aturan.metode === 'NOMINAL_PER_HARI') denda = aturan.besaran * hari
    else if (aturan.metode === 'PERSEN_PER_HARI') denda = (aturan.besaran / 100) * nominal * hari
    else denda = aturan.besaran
    if (aturan.maksimumDenda) denda = Math.min(denda, aturan.maksimumDenda)
    return Math.round(denda)
  }

  function hitungSimulasi() {
    const t = db.tagihan.find(x => x.id === simulasi.tagihanId)
    const a = db.aturanDenda.find(x => x.id === simulasi.aturanId)
    if (!t || !a) { setSimulasi(s => ({ ...s, preview: 'Pilih tagihan dan aturan' })); return }
    const jt = new Date(t.jatuh_tempo)
    const hari = Math.max(0, Math.floor((TODAY.getTime() - jt.getTime()) / 86400000))
    const denda = hitungDenda(a, hari, t.nominal)
    setSimulasi(s => ({ ...s, preview: `${hari} hari × ${formatBesaran(a)} = ${formatRupiah(denda)}` }))
  }

  function batchHitungDenda() {
    const aturanAktif = db.aturanDenda.find(a => a.status === 'AKTIF')
    if (!aturanAktif) { showToast('Tidak ada aturan denda aktif'); return }
    const overdue = db.tagihan.filter(t => t.status === 'UNPAID' || t.status === 'OVERDUE')
    const preview = overdue.map(t => {
      const jt = new Date(t.jatuh_tempo)
      const hari = Math.max(0, Math.floor((TODAY.getTime() - jt.getTime()) / 86400000))
      if (hari <= 0) return null
      const santri = db.masterSantri.find(s => s.id === t.santri_id)
      const denda = hitungDenda(aturanAktif, hari, t.nominal)
      return { tagihanId: t.id, namaSantri: santri?.nama_lengkap ?? t.santri_id, hari, denda }
    }).filter(Boolean) as typeof batchPreview
    setBatchPreview(preview); setShowBatchPreview(true)
  }

  function terapkanDenda() {
    const aturanAktif = db.aturanDenda.find(a => a.status === 'AKTIF')
    if (!aturanAktif) return
    const today = new Date().toISOString().slice(0, 10)
    batchPreview.forEach(p => {
      const tagihan = db.tagihan.find(x => x.id === p.tagihanId)
      const santri = db.masterSantri.find(s => s.id === tagihan?.santri_id)
      const item: DendaTagihan = { id: generateId('dnt'), tagihanId: p.tagihanId, santriId: santri?.id ?? '', namaSantri: p.namaSantri, aturanId: aturanAktif.id, jumlahHariTerlambat: p.hari, jumlahDenda: p.denda, tanggalHitung: today, isBatalkan: false, createdAt: new Date().toISOString() }
      db.dendaTagihan.push(item)
      // F2 — jurnal denda: debit Piutang (1101/1102), kredit Pendapatan Denda (4009 atau 4004 as fallback)
      db.jurnalAkuntansi.push({
        id: generateId('jrn'), tanggal: today,
        keterangan: `Denda keterlambatan ${p.hari} hari — ${p.namaSantri}`,
        debit: tagihan?.tipe === 'UANG_PANGKAL' ? '1102' : '1101',
        kredit: '4004',
        nominal: p.denda,
        refId: item.id, refType: 'pembayaran_tagihan',
      })
    })
    persistDb(); setShowBatchPreview(false); forceUpdate(n => n + 1)
    showToast(`${batchPreview.length} denda diterapkan`)
  }

  function batalkanDenda(d: DendaTagihan) {
    setBatalModal({ open: true, item: d })
    setAlasanBatal('')
  }

  function konfirmasiBatalDenda() {
    if (!batalModal.item || !alasanBatal.trim()) return
    const idx = db.dendaTagihan.findIndex(x => x.id === batalModal.item!.id)
    if (idx >= 0) { db.dendaTagihan[idx].isBatalkan = true; db.dendaTagihan[idx].alasanBatal = alasanBatal }
    persistDb(); forceUpdate(n => n + 1)
    setBatalModal({ open: false, item: null }); setAlasanBatal('')
    showToast('Denda dibatalkan')
  }

  function toggleNotif(a: AturanNotifikasiWallet) {
    const idx = db.aturanNotifikasiWallet.findIndex(x => x.id === a.id)
    if (idx >= 0) { db.aturanNotifikasiWallet[idx].isAktif = !db.aturanNotifikasiWallet[idx].isAktif; db.aturanNotifikasiWallet[idx].updatedAt = new Date().toISOString() }
    persistDb(); forceUpdate(n => n + 1)
  }

  const logFiltered = db.dendaTagihan.filter(d => !filterLogSearch || d.namaSantri.toLowerCase().includes(filterLogSearch.toLowerCase()))

  return (
    <div className="space-y-4">
      {toast && <div className="fixed top-4 right-4 z-50 bg-amber-600 text-white px-4 py-2.5 rounded-lg text-sm shadow-lg">{toast}</div>}
      <h2 className="text-lg font-bold text-gray-900">Denda & Notifikasi</h2>
      <div className="flex gap-2 border-b border-gray-200">
        {(['aturan', 'log', 'notif'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === t ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t === 'aturan' ? 'Aturan Denda' : t === 'log' ? 'Log Denda' : 'Notifikasi Wallet'}
          </button>
        ))}
      </div>

      {tab === 'aturan' && (
        <div className="space-y-4">
          <div className="flex justify-between">
            <button onClick={() => setShowSimulasi(true)} className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50">
              <Play className="w-4 h-4" /> Simulasi Hitung Denda
            </button>
            <button onClick={() => setModal('tambah')} className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-700">
              <Plus className="w-4 h-4" /> Tambah Aturan
            </button>
          </div>
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 text-left text-xs text-gray-500">
              <th className="pb-2 pr-3">Nama</th><th className="pb-2 pr-3">Metode</th><th className="pb-2 pr-3">Besaran</th>
              <th className="pb-2 pr-3">Maks</th><th className="pb-2 pr-3">Berlaku</th><th className="pb-2 pr-3">Status</th><th className="pb-2">Aksi</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {db.aturanDenda.map(a => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-medium">{a.nama}</td>
                  <td className="py-2.5 pr-3 text-gray-500 text-xs">{a.metode.replace(/_/g, ' ')}</td>
                  <td className="py-2.5 pr-3 font-mono">{formatBesaran(a)}</td>
                  <td className="py-2.5 pr-3">{a.maksimumDenda ? formatRupiah(a.maksimumDenda) : '—'}</td>
                  <td className="py-2.5 pr-3 text-gray-500">{a.tglMulai}</td>
                  <td className="py-2.5 pr-3"><StatusAturanBadge status={a.status} /></td>
                  <td className="py-2.5">
                    <div className="flex gap-1">
                      <button onClick={() => setModal({ type: 'edit', item: a })} className="text-xs border px-2 py-1 rounded hover:bg-gray-50">Edit</button>
                      <button onClick={() => toggleStatus(a)} className={`text-xs px-2 py-1 rounded hover:opacity-80 ${a.status === 'AKTIF' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
                        {a.status === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'log' && (
        <div className="space-y-4">
          <div className="flex gap-2 justify-between">
            <input placeholder="Cari santri..." className="border rounded-lg px-3 py-2 text-sm w-48" value={filterLogSearch} onChange={e => setFilterLogSearch(e.target.value)} />
            <button onClick={batchHitungDenda} className="flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-amber-700">
              <Play className="w-4 h-4" /> Hitung Denda Sekarang
            </button>
          </div>
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 text-left text-xs text-gray-500">
              <th className="pb-2 pr-3">Tanggal</th><th className="pb-2 pr-3">Santri</th><th className="pb-2 pr-3">Tagihan</th>
              <th className="pb-2 pr-3 text-right">Hari</th><th className="pb-2 pr-3 text-right">Denda</th><th className="pb-2 pr-3">Status</th><th className="pb-2">Aksi</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {logFiltered.map(d => (
                <tr key={d.id} className="hover:bg-gray-50">
                  <td className="py-2.5 pr-3 text-gray-500">{d.tanggalHitung}</td>
                  <td className="py-2.5 pr-3 font-medium">{d.namaSantri}</td>
                  <td className="py-2.5 pr-3 text-gray-500 text-xs">{d.tagihanId}</td>
                  <td className="py-2.5 pr-3 text-right">{d.jumlahHariTerlambat}</td>
                  <td className="py-2.5 pr-3 text-right font-semibold text-red-600">{formatRupiah(d.jumlahDenda)}</td>
                  <td className="py-2.5 pr-3">
                    {d.isBatalkan
                      ? <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Dibatalkan</span>
                      : <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Aktif</span>}
                  </td>
                  <td className="py-2.5">
                    {!d.isBatalkan && <button onClick={() => batalkanDenda(d)} className="text-xs bg-gray-50 border px-2 py-1 rounded hover:bg-gray-100">Batalkan</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {logFiltered.length === 0 && <p className="text-center text-sm text-gray-400 py-8">Tidak ada log denda</p>}
        </div>
      )}

      {tab === 'notif' && (
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 rounded-lg flex items-start gap-2 text-xs text-blue-700">
            <Bell className="w-4 h-4 mt-0.5 shrink-0" />
            <span>Notifikasi dikirim ke portal orang tua <strong>[D9 Portal Ortu sudah selesai]</strong> — integrasi push notification via backend Bobi.</span>
          </div>
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 text-left text-xs text-gray-500">
              <th className="pb-2 pr-3">Nama</th><th className="pb-2 pr-3 text-right">Ambang Batas</th><th className="pb-2 pr-3">Pesan</th><th className="pb-2 pr-3">Status</th><th className="pb-2">Aksi</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {db.aturanNotifikasiWallet.map(a => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-medium">{a.nama}</td>
                  <td className="py-2.5 pr-3 text-right">{formatRupiah(a.ambangBatas)}</td>
                  <td className="py-2.5 pr-3 text-gray-500 text-xs max-w-xs truncate">{a.pesanNotifikasi}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${a.isAktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{a.isAktif ? 'Aktif' : 'Nonaktif'}</span>
                  </td>
                  <td className="py-2.5">
                    <button onClick={() => toggleNotif(a)} className={`text-xs px-2 py-1 rounded ${a.isAktif ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
                      {a.isAktif ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Tambah/Edit Aturan */}
      {modal === 'tambah' && <ModalAturan onClose={() => { setModal(null); forceUpdate(n => n + 1) }} />}
      {modal !== null && typeof modal === 'object' && modal.type === 'edit' && <ModalAturan item={modal.item} onClose={() => { setModal(null); forceUpdate(n => n + 1) }} />}

      {/* Modal Simulasi */}
      {showSimulasi && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2"><AlertCircle className="w-5 h-5 text-amber-500" /> Simulasi Hitung Denda</h3>
            <div>
              <label className="text-xs text-gray-500">Pilih Tagihan</label>
              <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={simulasi.tagihanId} onChange={e => setSimulasi(s => ({ ...s, tagihanId: e.target.value, preview: '' }))}>
                <option value="">— pilih —</option>
                {db.tagihan.filter(t => t.status === 'UNPAID' || t.status === 'OVERDUE').map(t => (
                  <option key={t.id} value={t.id}>{t.nama_tagihan} ({t.id})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500">Pilih Aturan</label>
              <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={simulasi.aturanId} onChange={e => setSimulasi(s => ({ ...s, aturanId: e.target.value, preview: '' }))}>
                <option value="">— pilih —</option>
                {db.aturanDenda.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
              </select>
            </div>
            {simulasi.preview && <div className="bg-amber-50 text-amber-800 text-sm p-3 rounded-lg font-medium">{simulasi.preview}</div>}
            <div className="flex gap-2 justify-end"><button onClick={() => setShowSimulasi(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Tutup</button><button onClick={hitungSimulasi} className="px-4 py-2 text-sm bg-amber-600 text-white rounded-lg">Hitung</button></div>
          </div>
        </div>
      )}

      {/* Modal Batalkan Denda */}
      {batalModal.open && batalModal.item && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
            <h3 className="font-bold text-gray-900">Batalkan Denda</h3>
            <p className="text-sm text-gray-600">Denda: <span className="font-semibold">{batalModal.item.namaSantri}</span> — {formatRupiah(batalModal.item.jumlahDenda)}</p>
            <div>
              <label className="text-xs text-gray-500">Alasan Pembatalan *</label>
              <textarea value={alasanBatal} onChange={e => setAlasanBatal(e.target.value)} rows={3}
                placeholder="Contoh: Santri sudah melunasi tunggakan..."
                className="w-full border rounded-lg px-3 py-2 text-sm mt-1 resize-none focus:outline-none" />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setBatalModal({ open: false, item: null })} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={konfirmasiBatalDenda} disabled={!alasanBatal.trim()} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg disabled:opacity-50">Konfirmasi Batalkan</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Batch Preview */}
      {showBatchPreview && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-bold text-gray-900">{batchPreview.length} tagihan akan dikenakan denda</h3>
            <p className="text-sm text-gray-500">Total: <strong>{formatRupiah(batchPreview.reduce((s, p) => s + p.denda, 0))}</strong></p>
            <div className="overflow-y-auto max-h-48">
              <table className="w-full text-xs">
                <thead><tr className="text-gray-500 border-b"><th className="pb-1 text-left">Santri</th><th className="pb-1 text-right">Hari</th><th className="pb-1 text-right">Denda</th></tr></thead>
                <tbody>{batchPreview.map((p, i) => <tr key={i} className="border-b border-gray-100"><td className="py-1">{p.namaSantri}</td><td className="py-1 text-right">{p.hari}</td><td className="py-1 text-right">{formatRupiah(p.denda)}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="flex gap-2 justify-end"><button onClick={() => setShowBatchPreview(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button><button onClick={terapkanDenda} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">Terapkan</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
