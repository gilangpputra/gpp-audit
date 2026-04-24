import { useState } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import type { JadwalLaporan, FrekuensiLaporan, LogPengirimanLaporan } from '@shared/types'
import { Plus, Send, CheckCircle2, XCircle } from 'lucide-react'

const JENIS_OPTIONS = ['Rekap Arus Kas', 'Rekap Tagihan', 'Rekap Donasi', 'Neraca', 'Laporan Piutang', 'Laporan Beasiswa']

function FrekuensiBadge({ f }: { f: string }) {
  const map: Record<string, string> = { HARIAN: 'bg-blue-100 text-blue-700', MINGGUAN: 'bg-purple-100 text-purple-700', BULANAN: 'bg-amber-100 text-amber-700', TANGGAL_TERTENTU: 'bg-gray-100 text-gray-600' }
  const label: Record<string, string> = { HARIAN: 'Harian', MINGGUAN: 'Mingguan', BULANAN: 'Bulanan', TANGGAL_TERTENTU: 'Tanggal Tertentu' }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${map[f] ?? 'bg-gray-100'}`}>{label[f] ?? f}</span>
}

interface ModalFormProps { item?: JadwalLaporan; onClose: () => void }
function ModalForm({ item, onClose }: ModalFormProps) {
  const [form, setForm] = useState({
    nama: item?.nama ?? '', jenisLaporan: item?.jenisLaporan ?? JENIS_OPTIONS[0],
    frekuensi: item?.frekuensi ?? 'HARIAN' as FrekuensiLaporan,
    waktuKirim: item?.waktuKirim ?? '07:00', tanggalTertentu: item?.tanggalTertentu ? String(item.tanggalTertentu) : '',
    format: item?.format ?? 'PDF' as 'PDF' | 'EXCEL',
    isAktif: item?.isAktif ?? true,
    penerima: item?.penerima.join('\n') ?? '',
  })
  const [formError, setFormError] = useState('')

  function save() {
    if (!form.nama || !form.waktuKirim || !form.penerima.trim()) {
      setFormError('Nama, waktu kirim, dan penerima wajib diisi.')
      return
    }
    setFormError('')
    const penerimaArr = form.penerima.split('\n').map(e => e.trim()).filter(Boolean)
    if (item) {
      const idx = db.jadwalLaporan.findIndex(j => j.id === item.id)
      if (idx >= 0) {
        db.jadwalLaporan[idx] = { ...db.jadwalLaporan[idx], nama: form.nama, jenisLaporan: form.jenisLaporan, frekuensi: form.frekuensi, waktuKirim: form.waktuKirim, tanggalTertentu: form.tanggalTertentu ? Number(form.tanggalTertentu) : undefined, penerima: penerimaArr, format: form.format, isAktif: form.isAktif, updatedAt: new Date().toISOString() }
      }
    } else {
      const newItem: JadwalLaporan = { id: generateId('jdl'), nama: form.nama, jenisLaporan: form.jenisLaporan, frekuensi: form.frekuensi, waktuKirim: form.waktuKirim, tanggalTertentu: form.tanggalTertentu ? Number(form.tanggalTertentu) : undefined, penerima: penerimaArr, format: form.format, isAktif: form.isAktif, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
      db.jadwalLaporan.push(newItem)
    }
    persistDb(); onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4 max-h-[90vh] overflow-y-auto">
        <h3 className="font-bold text-gray-900">{item ? 'Edit Jadwal' : 'Tambah Jadwal Laporan'}</h3>
        <div className="space-y-3">
          <div><label className="text-xs text-gray-500">Nama*</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))} /></div>
          <div><label className="text-xs text-gray-500">Jenis Laporan*</label>
            <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.jenisLaporan} onChange={e => setForm(f => ({ ...f, jenisLaporan: e.target.value }))}>
              {JENIS_OPTIONS.map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500">Frekuensi*</label>
            <div className="flex flex-wrap gap-3 mt-1">
              {(['HARIAN', 'MINGGUAN', 'BULANAN', 'TANGGAL_TERTENTU'] as const).map(f => (
                <label key={f} className="flex items-center gap-1.5 text-sm cursor-pointer">
                  <input type="radio" checked={form.frekuensi === f} onChange={() => setForm(s => ({ ...s, frekuensi: f }))} />
                  {f === 'TANGGAL_TERTENTU' ? 'Tanggal Tertentu' : f.charAt(0) + f.slice(1).toLowerCase()}
                </label>
              ))}
            </div>
          </div>
          {form.frekuensi === 'TANGGAL_TERTENTU' && (
            <div><label className="text-xs text-gray-500">Tanggal (1–28)*</label><input type="number" min={1} max={28} className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.tanggalTertentu} onChange={e => setForm(f => ({ ...f, tanggalTertentu: e.target.value }))} /></div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500">Waktu Kirim*</label><input type="time" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.waktuKirim} onChange={e => setForm(f => ({ ...f, waktuKirim: e.target.value }))} /></div>
            <div>
              <label className="text-xs text-gray-500">Format*</label>
              <div className="flex gap-3 mt-2">
                {(['PDF', 'EXCEL'] as const).map(fmt => (
                  <label key={fmt} className="flex items-center gap-1.5 text-sm cursor-pointer">
                    <input type="radio" checked={form.format === fmt} onChange={() => setForm(f => ({ ...f, format: fmt }))} />{fmt}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500">Penerima* (satu email per baris)</label>
            <textarea className="w-full border rounded-lg px-3 py-2 text-sm mt-1 resize-none" rows={3} value={form.penerima} onChange={e => { setForm(f => ({ ...f, penerima: e.target.value })); setFormError('') }} />
            {formError && <p className="text-xs text-red-500 mt-1">{formError}</p>}
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.isAktif} onChange={e => setForm(f => ({ ...f, isAktif: e.target.checked }))} />
            Aktif
          </label>
        </div>
        <div className="flex gap-2 justify-end pt-2"><button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button><button onClick={save} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Simpan</button></div>
      </div>
    </div>
  )
}

export function JadwalLaporanPage() {
  const [modal, setModal] = useState<null | 'tambah' | { type: 'edit'; item: JadwalLaporan }>(null)
  const [filterJadwal, setFilterJadwal] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [, forceUpdate] = useState(0)
  const [successMsg, setSuccessMsg] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  function kirimSekarang(j: JadwalLaporan) {
    const log: LogPengirimanLaporan = { id: generateId('lpl'), jadwalId: j.id, namaJadwal: j.nama, tglKirim: new Date().toISOString(), status: 'SUKSES', createdAt: new Date().toISOString() }
    db.logPengirimanLaporan.push(log); persistDb(); forceUpdate(n => n + 1)
    setSuccessMsg(`Laporan "${j.nama}" berhasil dikirim (simulasi)`)
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  function toggleAktif(j: JadwalLaporan) {
    const idx = db.jadwalLaporan.findIndex(x => x.id === j.id)
    if (idx >= 0) { db.jadwalLaporan[idx].isAktif = !db.jadwalLaporan[idx].isAktif; db.jadwalLaporan[idx].updatedAt = new Date().toISOString() }
    persistDb(); forceUpdate(n => n + 1)
  }

  function hapus(id: string) {
    const idx = db.jadwalLaporan.findIndex(x => x.id === id)
    if (idx >= 0) db.jadwalLaporan.splice(idx, 1)
    persistDb(); setDeletingId(null); forceUpdate(n => n + 1)
  }

  const logFiltered = db.logPengirimanLaporan
    .filter(l => {
      if (filterJadwal && l.jadwalId !== filterJadwal) return false
      if (filterStatus && l.status !== filterStatus) return false
      return true
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 20)

  return (
    <div className="space-y-6">
      {successMsg && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-4 py-2.5 rounded-lg text-sm shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />{successMsg}
        </div>
      )}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Jadwal Laporan Otomatis</h2>
        <button onClick={() => setModal('tambah')} className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Jadwal
        </button>
      </div>

      {/* Tabel Jadwal */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-200 text-left text-xs text-gray-500">
            <th className="pb-2 pr-3">Nama</th><th className="pb-2 pr-3">Jenis</th><th className="pb-2 pr-3">Frekuensi</th>
            <th className="pb-2 pr-3">Waktu</th><th className="pb-2 pr-3">Penerima</th><th className="pb-2 pr-3">Format</th>
            <th className="pb-2 pr-3">Status</th><th className="pb-2">Aksi</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-100">
            {db.jadwalLaporan.map(j => {
              const penerimaDisplay = j.penerima[0] + (j.penerima.length > 1 ? ` +${j.penerima.length - 1} lainnya` : '')
              return (
                <tr key={j.id} className="hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-medium text-gray-900">{j.nama}</td>
                  <td className="py-2.5 pr-3 text-gray-500 text-xs">{j.jenisLaporan}</td>
                  <td className="py-2.5 pr-3"><FrekuensiBadge f={j.frekuensi} /></td>
                  <td className="py-2.5 pr-3 text-gray-600">{j.waktuKirim}{j.tanggalTertentu ? ` tgl ${j.tanggalTertentu}` : ''}</td>
                  <td className="py-2.5 pr-3 text-gray-500 text-xs max-w-[160px] truncate">{penerimaDisplay}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${j.format === 'PDF' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{j.format}</span>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${j.isAktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{j.isAktif ? 'Aktif' : 'Nonaktif'}</span>
                  </td>
                  <td className="py-2.5">
                    {deletingId === j.id ? (
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-gray-600">Hapus jadwal ini?</span>
                        <button onClick={() => hapus(j.id)} className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700">Ya, Hapus</button>
                        <button onClick={() => setDeletingId(null)} className="px-2 py-1 border border-gray-200 rounded hover:bg-gray-50">Batal</button>
                      </div>
                    ) : (
                      <div className="flex gap-1 flex-wrap">
                        <button onClick={() => setModal({ type: 'edit', item: j })} className="text-xs border px-2 py-1 rounded hover:bg-gray-50">Edit</button>
                        <button onClick={() => toggleAktif(j)} className={`text-xs px-2 py-1 rounded ${j.isAktif ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>{j.isAktif ? 'Nonaktif' : 'Aktifkan'}</button>
                        <button onClick={() => kirimSekarang(j)} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded hover:bg-blue-100 flex items-center gap-1"><Send className="w-3 h-3" />Kirim</button>
                        <button onClick={() => setDeletingId(j.id)} className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded hover:bg-red-100">Hapus</button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {db.jadwalLaporan.length === 0 && <p className="text-center text-sm text-gray-400 py-8">Belum ada jadwal</p>}
      </div>

      {/* Riwayat Pengiriman */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-3">Riwayat Pengiriman (20 terbaru)</h3>
        <div className="flex gap-2 mb-3">
          <select className="border rounded-lg px-3 py-2 text-sm" value={filterJadwal} onChange={e => setFilterJadwal(e.target.value)}>
            <option value="">Semua Jadwal</option>
            {db.jadwalLaporan.map(j => <option key={j.id} value={j.id}>{j.nama}</option>)}
          </select>
          <select className="border rounded-lg px-3 py-2 text-sm" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Semua Status</option><option value="SUKSES">Sukses</option><option value="GAGAL">Gagal</option>
          </select>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-200 text-left text-xs text-gray-500">
            <th className="pb-2 pr-3">Jadwal</th><th className="pb-2 pr-3">Tanggal Kirim</th><th className="pb-2 pr-3">Status</th><th className="pb-2">Error</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-100">
            {logFiltered.map(l => (
              <tr key={l.id} className="hover:bg-gray-50">
                <td className="py-2.5 pr-3 font-medium">{l.namaJadwal}</td>
                <td className="py-2.5 pr-3 text-gray-500">{new Date(l.tglKirim).toLocaleString('id-ID')}</td>
                <td className="py-2.5 pr-3">
                  {l.status === 'SUKSES'
                    ? <span className="flex items-center gap-1 text-xs text-green-700"><CheckCircle2 className="w-3.5 h-3.5" />Sukses</span>
                    : <span className="flex items-center gap-1 text-xs text-red-600"><XCircle className="w-3.5 h-3.5" />Gagal</span>}
                </td>
                <td className="py-2.5 text-xs text-gray-400">{l.pesanError ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {logFiltered.length === 0 && <p className="text-center text-sm text-gray-400 py-6">Tidak ada riwayat pengiriman</p>}
      </div>

      {modal === 'tambah' && <ModalForm onClose={() => { setModal(null); forceUpdate(n => n + 1) }} />}
      {modal !== null && typeof modal === 'object' && modal.type === 'edit' && <ModalForm item={modal.item} onClose={() => { setModal(null); forceUpdate(n => n + 1) }} />}
    </div>
  )
}
