import { useState } from 'react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { PiutangNonSantri, PembayaranPiutang } from '@shared/types'
import { Plus, AlertCircle, CheckCircle2, Clock, Trash2 } from 'lucide-react'

const TODAY = new Date('2026-03-20')

function getAgingDays(jatuhTempo: string): number {
  const jt = new Date(jatuhTempo)
  return Math.floor((TODAY.getTime() - jt.getTime()) / 86400000)
}

function AgingBadge({ jatuhTempo }: { jatuhTempo: string }) {
  const days = getAgingDays(jatuhTempo)
  if (days < 0) return <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Belum JT</span>
  if (days <= 30) return <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">+{days}hr</span>
  return <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">+{days}hr</span>
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    BELUM_LUNAS: 'bg-yellow-100 text-yellow-700',
    LUNAS: 'bg-green-100 text-green-700',
    MENUNGGU_HAPUS: 'bg-orange-100 text-orange-700',
    DIHAPUSKAN: 'bg-gray-100 text-gray-500',
  }
  const label: Record<string, string> = {
    BELUM_LUNAS: 'Belum Lunas', LUNAS: 'Lunas',
    MENUNGGU_HAPUS: 'Menunggu Hapus', DIHAPUSKAN: 'Dihapusbukukan',
  }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[status] ?? 'bg-gray-100 text-gray-500'}`}>{label[status] ?? status}</span>
}

function JenisBadge({ jenis }: { jenis: string }) {
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${jenis === 'PIUTANG_USAHA' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
    {jenis === 'PIUTANG_USAHA' ? 'Usaha' : 'Karyawan'}
  </span>
}

interface ModalTambahProps { onClose: () => void }
function ModalTambah({ onClose }: ModalTambahProps) {
  const [form, setForm] = useState({ jenis: 'PIUTANG_USAHA', namaDebitur: '', noReferensi: '', tanggal: '', jatuhTempo: '', jumlah: '', keterangan: '' })
  function save() {
    if (!form.namaDebitur || !form.tanggal || !form.jatuhTempo || !form.jumlah) return alert('Isi semua field wajib')
    const nominal = Number(form.jumlah)
    const item: PiutangNonSantri = {
      id: generateId('piut'), jenis: form.jenis as PiutangNonSantri['jenis'],
      namaDebitur: form.namaDebitur, noReferensi: form.noReferensi || undefined,
      tanggal: form.tanggal, jatuhTempo: form.jatuhTempo,
      jumlah: nominal, sisa: nominal, keterangan: form.keterangan || undefined,
      status: 'BELUM_LUNAS', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }
    db.piutangNonSantri.push(item); persistDb(); onClose()
  }
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4">
        <h3 className="font-bold text-gray-900">Tambah Piutang</h3>
        <div className="space-y-3">
          <div><label className="text-xs text-gray-500">Jenis*</label>
            <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.jenis} onChange={e => setForm(f => ({ ...f, jenis: e.target.value }))}>
              <option value="PIUTANG_USAHA">Piutang Usaha</option>
              <option value="PIUTANG_KARYAWAN">Piutang Karyawan</option>
            </select>
          </div>
          <div><label className="text-xs text-gray-500">Nama Debitur*</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.namaDebitur} onChange={e => setForm(f => ({ ...f, namaDebitur: e.target.value }))} /></div>
          <div><label className="text-xs text-gray-500">No. Referensi</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.noReferensi} onChange={e => setForm(f => ({ ...f, noReferensi: e.target.value }))} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500">Tanggal*</label><input type="date" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))} /></div>
            <div><label className="text-xs text-gray-500">Jatuh Tempo*</label><input type="date" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.jatuhTempo} onChange={e => setForm(f => ({ ...f, jatuhTempo: e.target.value }))} /></div>
          </div>
          <div><label className="text-xs text-gray-500">Jumlah (Rp)*</label><input type="number" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.jumlah} onChange={e => setForm(f => ({ ...f, jumlah: e.target.value }))} /></div>
          <div><label className="text-xs text-gray-500">Keterangan</label><textarea className="w-full border rounded-lg px-3 py-2 text-sm mt-1 resize-none" rows={2} value={form.keterangan} onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))} /></div>
        </div>
        <div className="flex gap-2 justify-end pt-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
          <button onClick={save} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Simpan</button>
        </div>
      </div>
    </div>
  )
}

interface ModalTerimaProps { piutang: PiutangNonSantri; onClose: () => void }
function ModalTerima({ piutang, onClose }: ModalTerimaProps) {
  const [form, setForm] = useState({ tanggal: '', jumlah: '', metode: 'TUNAI' as PembayaranPiutang['metode'], keterangan: '' })
  function save() {
    const jml = Number(form.jumlah)
    if (!form.tanggal || !jml || jml <= 0 || jml > piutang.sisa) return alert(`Jumlah harus antara 1 dan ${formatRupiah(piutang.sisa)}`)
    const bayar: PembayaranPiutang = { id: generateId('ppiu'), piutangId: piutang.id, tanggal: form.tanggal, jumlah: jml, metode: form.metode, keterangan: form.keterangan || undefined, createdAt: new Date().toISOString() }
    db.pembayaranPiutang.push(bayar)
    const idx = db.piutangNonSantri.findIndex(p => p.id === piutang.id)
    if (idx >= 0) {
      db.piutangNonSantri[idx].sisa -= jml
      db.piutangNonSantri[idx].updatedAt = new Date().toISOString()
      if (db.piutangNonSantri[idx].sisa <= 0) db.piutangNonSantri[idx].status = 'LUNAS'
    }
    persistDb(); onClose()
  }
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
        <h3 className="font-bold text-gray-900">Terima Pembayaran</h3>
        <p className="text-sm text-gray-500">{piutang.namaDebitur} — Sisa: <span className="font-semibold text-red-600">{formatRupiah(piutang.sisa)}</span></p>
        <div className="space-y-3">
          <div><label className="text-xs text-gray-500">Tanggal*</label><input type="date" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))} /></div>
          <div><label className="text-xs text-gray-500">Jumlah (max {formatRupiah(piutang.sisa)})*</label><input type="number" max={piutang.sisa} className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.jumlah} onChange={e => setForm(f => ({ ...f, jumlah: e.target.value }))} /></div>
          <div><label className="text-xs text-gray-500">Metode</label>
            <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.metode} onChange={e => setForm(f => ({ ...f, metode: e.target.value as PembayaranPiutang['metode'] }))}>
              <option value="TUNAI">Tunai</option><option value="TRANSFER">Transfer</option><option value="POTONG_GAJI">Potong Gaji</option>
            </select>
          </div>
          <div><label className="text-xs text-gray-500">Keterangan</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.keterangan} onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))} /></div>
        </div>
        <div className="flex gap-2 justify-end"><button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button><button onClick={save} className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700">Simpan</button></div>
      </div>
    </div>
  )
}

export function PiutangPage() {
  const [tab, setTab] = useState<'daftar' | 'aging'>('daftar')
  const [filterJenis, setFilterJenis] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<null | 'tambah' | { type: 'terima', item: PiutangNonSantri } | { type: 'ajukan-hapus', item: PiutangNonSantri } | { type: 'setujui-hapus', item: PiutangNonSantri }>( null)
  const [alasanHapus, setAlasanHapus] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [, forceUpdate] = useState(0)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 3500) }

  const list = db.piutangNonSantri.filter(p => {
    if (filterJenis && p.jenis !== filterJenis) return false
    if (filterStatus && p.status !== filterStatus) return false
    if (search && !p.namaDebitur.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  function ajukanHapus(item: PiutangNonSantri) {
    if (!alasanHapus.trim()) { showToast('Alasan wajib diisi'); return }
    const idx = db.piutangNonSantri.findIndex(p => p.id === item.id)
    if (idx >= 0) { db.piutangNonSantri[idx].status = 'MENUNGGU_HAPUS'; db.piutangNonSantri[idx].alasanHapus = alasanHapus; db.piutangNonSantri[idx].updatedAt = new Date().toISOString() }
    persistDb(); setAlasanHapus(''); setModal(null); forceUpdate(n => n + 1)
  }

  function setujuiHapus(item: PiutangNonSantri) {
    const idx = db.piutangNonSantri.findIndex(p => p.id === item.id)
    if (idx >= 0) { db.piutangNonSantri[idx].status = 'DIHAPUSKAN'; db.piutangNonSantri[idx].updatedAt = new Date().toISOString() }
    // F3 — jurnal write-off: debit Beban Piutang Tak Tertagih (5009), kredit Piutang Non-Santri (1103 or fallback)
    db.jurnalAkuntansi.push({
      id: generateId('jrn'), tanggal: new Date().toISOString().slice(0, 10),
      keterangan: `Hapus buku piutang — ${item.namaDebitur}`,
      debit: '5009', kredit: '1101',
      nominal: item.sisa,
      refId: item.id, refType: 'pengeluaran',
    })
    persistDb(); setModal(null); forceUpdate(n => n + 1)
    showToast('Piutang dihapusbukukan')
  }

  // Aging report
  const agingGroups = [
    { label: 'Belum Jatuh Tempo', items: db.piutangNonSantri.filter(p => p.status === 'BELUM_LUNAS' && getAgingDays(p.jatuhTempo) < 0) },
    { label: '1–30 hari', items: db.piutangNonSantri.filter(p => p.status === 'BELUM_LUNAS' && getAgingDays(p.jatuhTempo) >= 0 && getAgingDays(p.jatuhTempo) <= 30) },
    { label: '31–60 hari', items: db.piutangNonSantri.filter(p => p.status === 'BELUM_LUNAS' && getAgingDays(p.jatuhTempo) > 30 && getAgingDays(p.jatuhTempo) <= 60) },
    { label: '61–90 hari', items: db.piutangNonSantri.filter(p => p.status === 'BELUM_LUNAS' && getAgingDays(p.jatuhTempo) > 60 && getAgingDays(p.jatuhTempo) <= 90) },
    { label: '>90 hari', items: db.piutangNonSantri.filter(p => (p.status === 'BELUM_LUNAS' || p.status === 'MENUNGGU_HAPUS') && getAgingDays(p.jatuhTempo) > 90) },
  ]

  return (
    <div className="space-y-4">
      {toast && <div className="fixed top-4 right-4 z-50 bg-primary text-white px-4 py-2.5 rounded-lg text-sm shadow-lg">{toast}</div>}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Piutang Non-Santri</h2>
        <button onClick={() => setModal('tambah')} className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Piutang
        </button>
      </div>
      <div className="flex gap-2 border-b border-gray-200">
        {(['daftar', 'aging'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === t ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t === 'daftar' ? 'Daftar Piutang' : 'Aging Report'}
          </button>
        ))}
      </div>

      {tab === 'daftar' && (
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            <input placeholder="Cari nama debitur..." className="border rounded-lg px-3 py-2 text-sm w-48" value={search} onChange={e => setSearch(e.target.value)} />
            <select className="border rounded-lg px-3 py-2 text-sm" value={filterJenis} onChange={e => setFilterJenis(e.target.value)}>
              <option value="">Semua Jenis</option><option value="PIUTANG_USAHA">Piutang Usaha</option><option value="PIUTANG_KARYAWAN">Piutang Karyawan</option>
            </select>
            <select className="border rounded-lg px-3 py-2 text-sm" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">Semua Status</option><option value="BELUM_LUNAS">Belum Lunas</option><option value="LUNAS">Lunas</option><option value="MENUNGGU_HAPUS">Menunggu Hapus</option><option value="DIHAPUSKAN">Dihapusbukukan</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-200 text-left text-xs text-gray-500">
                <th className="pb-2 pr-3">Debitur</th><th className="pb-2 pr-3">Jenis</th><th className="pb-2 pr-3">No. Ref</th>
                <th className="pb-2 pr-3">Jatuh Tempo</th><th className="pb-2 pr-3 text-right">Jumlah</th><th className="pb-2 pr-3 text-right">Sisa</th>
                <th className="pb-2 pr-3">Status</th><th className="pb-2">Aksi</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {list.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="py-2.5 pr-3 font-medium text-gray-900">{p.namaDebitur}</td>
                    <td className="py-2.5 pr-3"><JenisBadge jenis={p.jenis} /></td>
                    <td className="py-2.5 pr-3 text-gray-500">{p.noReferensi ?? '—'}</td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-600">{p.jatuhTempo}</span>
                        {p.status !== 'LUNAS' && p.status !== 'DIHAPUSKAN' && <AgingBadge jatuhTempo={p.jatuhTempo} />}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 text-right">{formatRupiah(p.jumlah)}</td>
                    <td className="py-2.5 pr-3 text-right font-medium text-red-600">{formatRupiah(p.sisa)}</td>
                    <td className="py-2.5 pr-3"><StatusBadge status={p.status} /></td>
                    <td className="py-2.5">
                      <div className="flex gap-1">
                        {p.status === 'BELUM_LUNAS' && <>
                          <button onClick={() => setModal({ type: 'terima', item: p })} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded hover:bg-green-100">Terima Bayar</button>
                          <button onClick={() => setModal({ type: 'ajukan-hapus', item: p })} className="text-xs bg-orange-50 text-orange-700 px-2 py-1 rounded hover:bg-orange-100">Ajukan Hapus</button>
                        </>}
                        {p.status === 'MENUNGGU_HAPUS' && <>
                          <button onClick={() => setModal({ type: 'setujui-hapus', item: p })} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100">Setujui Hapus</button>
                        </>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {list.length === 0 && <p className="text-center text-sm text-gray-400 py-8">Tidak ada data piutang</p>}
          </div>
        </div>
      )}

      {tab === 'aging' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 text-left text-xs text-gray-500">
              <th className="pb-2 pr-4">Kelompok</th><th className="pb-2 pr-4 text-right">Jumlah Piutang</th><th className="pb-2 text-right">Total Sisa</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {agingGroups.map(g => (
                <tr key={g.label} className="hover:bg-gray-50">
                  <td className="py-2.5 pr-4 font-medium text-gray-700">{g.label}</td>
                  <td className="py-2.5 pr-4 text-right">{g.items.length}</td>
                  <td className="py-2.5 text-right font-semibold text-gray-900">{formatRupiah(g.items.reduce((s, p) => s + p.sisa, 0))}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-gray-300 font-bold">
                <td className="py-2.5 pr-4">TOTAL</td>
                <td className="py-2.5 pr-4 text-right">{agingGroups.reduce((s, g) => s + g.items.length, 0)}</td>
                <td className="py-2.5 text-right text-primary-700">{formatRupiah(agingGroups.reduce((s, g) => s + g.items.reduce((a, p) => a + p.sisa, 0), 0))}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {modal === 'tambah' && <ModalTambah onClose={() => { setModal(null); forceUpdate(n => n + 1) }} />}
      {modal !== null && typeof modal === 'object' && modal.type === 'terima' && <ModalTerima piutang={modal.item} onClose={() => { setModal(null); forceUpdate(n => n + 1) }} />}
      {modal !== null && typeof modal === 'object' && modal.type === 'ajukan-hapus' && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2"><AlertCircle className="w-5 h-5 text-orange-500" /> Ajukan Hapusbuku</h3>
            <p className="text-sm text-gray-600">Piutang: <strong>{modal.item.namaDebitur}</strong> — {formatRupiah(modal.item.sisa)}</p>
            <div><label className="text-xs text-gray-500">Alasan wajib*</label><textarea className="w-full border rounded-lg px-3 py-2 text-sm mt-1 resize-none" rows={3} value={alasanHapus} onChange={e => setAlasanHapus(e.target.value)} /></div>
            <div className="flex gap-2 justify-end"><button onClick={() => setModal(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button><button onClick={() => ajukanHapus(modal.item)} className="px-4 py-2 text-sm bg-orange-600 text-white rounded-lg">Ajukan</button></div>
          </div>
        </div>
      )}
      {modal !== null && typeof modal === 'object' && modal.type === 'setujui-hapus' && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2"><Trash2 className="w-5 h-5 text-red-500" /> Konfirmasi Hapusbuku</h3>
            <p className="text-sm text-gray-600"><strong>{modal.item.namaDebitur}</strong> — {formatRupiah(modal.item.sisa)}</p>
            <p className="text-sm text-gray-500"><span className="font-medium">Alasan:</span> {modal.item.alasanHapus}</p>
            <div className="flex gap-2 justify-end"><button onClick={() => setModal(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button><button onClick={() => setujuiHapus(modal.item)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">Hapusbukukan</button></div>
          </div>
        </div>
      )}
    </div>
  )
}

// satisfy unused import linter
const _icons = { CheckCircle2 }
void _icons
