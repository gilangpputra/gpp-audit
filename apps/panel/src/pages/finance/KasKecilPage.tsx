import { useState } from 'react'
import { Plus, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import { db, persistDb, formatRupiah, generateId } from '@shared/index'
import { useAuthPanel } from '../../store/authStore'

type Tab = 'pengisian' | 'pengeluaran'

const KATEGORI_LABELS: Record<string, string> = {
  ATK: 'ATK', KONSUMSI: 'Konsumsi', TRANSPORT: 'Transport',
  KOMUNIKASI: 'Komunikasi', LAINNYA: 'Lainnya',
}
const KATEGORI_COLORS: Record<string, string> = {
  ATK: 'bg-blue-100 text-blue-700',
  KONSUMSI: 'bg-orange-100 text-orange-700',
  TRANSPORT: 'bg-yellow-100 text-yellow-700',
  KOMUNIKASI: 'bg-purple-100 text-purple-700',
  LAINNYA: 'bg-gray-100 text-gray-700',
}
const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  DISETUJUI: 'bg-green-100 text-green-700',
  TERCATAT: 'bg-green-100 text-green-700',
  DIBATALKAN: 'bg-red-100 text-red-700',
}

function hitungSaldo() {
  const totalDiisi = db.pengisianKasKecil.filter(p => p.status === 'DISETUJUI').reduce((s, p) => s + p.jumlah, 0)
  const totalKeluar = db.pengeluaranKasKecil.filter(p => p.status === 'TERCATAT').reduce((s, p) => s + p.jumlah, 0)
  return { saldo: totalDiisi - totalKeluar, totalDiisi, totalKeluar }
}

function SaldoCard() {
  const { saldo, totalDiisi, totalKeluar } = hitungSaldo()
  const color = saldo > 500000 ? 'text-green-700' : saldo >= 100000 ? 'text-yellow-700' : 'text-red-700'
  const bg = saldo > 500000 ? 'bg-green-50 border-green-200' : saldo >= 100000 ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'

  return (
    <div className={`border rounded-xl p-4 ${bg}`}>
      <p className="text-xs font-medium text-gray-500 mb-1">Saldo Kas Kecil</p>
      <p className={`text-2xl font-bold ${color}`}>{formatRupiah(saldo)}</p>
      <p className="text-xs text-gray-500 mt-1">
        Total pengisian: {formatRupiah(totalDiisi)} &nbsp;|&nbsp; Total pengeluaran: {formatRupiah(totalKeluar)}
      </p>
      {saldo < 100000 && (
        <div className="flex items-center gap-1 mt-2 text-xs text-red-700">
          <AlertTriangle className="w-3 h-3" /> Saldo sangat rendah — segera isi kas kecil
        </div>
      )}
    </div>
  )
}

// ─── Tab Pengisian ────────────────────────────────────────────────────────────
function TabPengisian({ refresh }: { refresh: () => void }) {
  const session = useAuthPanel(s => s.session)
  const [showModal, setShowModal] = useState(false)
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().slice(0, 10))
  const [formJumlah, setFormJumlah] = useState('')
  const [formKet, setFormKet] = useState('')

  const list = db.pengisianKasKecil

  function setujui(id: string) {
    const p = list.find(x => x.id === id)!
    p.status = 'DISETUJUI'; p.disetujuiOleh = session?.user.nama ?? 'Admin'
    persistDb(); refresh()
  }
  function batalkan(id: string) {
    const p = list.find(x => x.id === id)!
    p.status = 'DIBATALKAN'; persistDb(); refresh()
  }
  function tambah() {
    list.push({ id: generateId('pks'), tanggal: formTanggal, jumlah: Number(formJumlah), keterangan: formKet, status: 'DRAFT', createdAt: new Date().toISOString() })
    persistDb(); refresh(); setShowModal(false)
    setFormTanggal(new Date().toISOString().slice(0, 10)); setFormJumlah(''); setFormKet('')
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-primary-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Isi Kas Kecil
        </button>
      </div>
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Tanggal</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Jumlah</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Keterangan</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Disetujui Oleh</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {list.length === 0 && (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400 text-sm">Belum ada pengisian</td></tr>
            )}
            {list.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-700">{p.tanggal}</td>
                <td className="px-4 py-3 text-right font-medium text-green-700">{formatRupiah(p.jumlah)}</td>
                <td className="px-4 py-3 text-gray-600 text-xs">{p.keterangan}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[p.status] ?? 'bg-gray-100 text-gray-600'}`}>{p.status}</span>
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs">{p.disetujuiOleh ?? '-'}</td>
                <td className="px-4 py-3">
                  {p.status === 'DRAFT' && (
                    <div className="flex gap-2">
                      <button onClick={() => setujui(p.id)} className="flex items-center gap-1 text-xs text-green-700 hover:underline"><CheckCircle className="w-3 h-3" />Setujui</button>
                      <button onClick={() => batalkan(p.id)} className="flex items-center gap-1 text-xs text-red-600 hover:underline"><XCircle className="w-3 h-3" />Batalkan</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-bold text-gray-900 mb-4">Isi Kas Kecil</h3>
            <div className="space-y-3">
              <div><label className="text-xs font-medium text-gray-700">Tanggal *</label>
                <input type="date" value={formTanggal} onChange={e => setFormTanggal(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              <div><label className="text-xs font-medium text-gray-700">Jumlah (Rp) *</label>
                <input type="number" value={formJumlah} onChange={e => setFormJumlah(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              <div><label className="text-xs font-medium text-gray-700">Keterangan *</label>
                <input value={formKet} onChange={e => setFormKet(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 text-gray-700 text-sm py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={tambah} disabled={!formJumlah || !formKet} className="flex-1 bg-primary-600 text-white text-sm py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Tab Pengeluaran ──────────────────────────────────────────────────────────
function TabPengeluaran({ refresh }: { refresh: () => void }) {
  const session = useAuthPanel(s => s.session)
  const [showModal, setShowModal] = useState(false)
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().slice(0, 10))
  const [formJumlah, setFormJumlah] = useState('')
  const [formKategori, setFormKategori] = useState<'ATK' | 'KONSUMSI' | 'TRANSPORT' | 'KOMUNIKASI' | 'LAINNYA'>('ATK')
  const [formPenerima, setFormPenerima] = useState('')
  const [formKet, setFormKet] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [tableError, setTableError] = useState<string | null>(null)

  const list = db.pengeluaranKasKecil

  function setujui(id: string) {
    const { saldo } = hitungSaldo()
    const p = list.find(x => x.id === id)!
    if (p.jumlah > saldo) { setTableError(`Saldo tidak mencukupi — saldo saat ini ${formatRupiah(saldo)}`); return }
    p.status = 'TERCATAT'; p.disetujuiOleh = session?.user.nama ?? 'Admin'
    persistDb(); refresh()
  }
  function batalkan(id: string) {
    const p = list.find(x => x.id === id)!
    p.status = 'DIBATALKAN'; persistDb(); refresh()
  }
  function catat() {
    const { saldo } = hitungSaldo()
    if (Number(formJumlah) > saldo) { setErrorMsg(`Saldo tidak mencukupi (${formatRupiah(saldo)})`); return }
    list.push({ id: generateId('pkk'), tanggal: formTanggal, jumlah: Number(formJumlah), kategori: formKategori, penerima: formPenerima, keterangan: formKet, status: 'DRAFT', createdAt: new Date().toISOString() })
    persistDb(); refresh(); setShowModal(false)
    setFormTanggal(new Date().toISOString().slice(0, 10)); setFormJumlah(''); setFormPenerima(''); setFormKet(''); setErrorMsg(null)
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button onClick={() => { setShowModal(true); setErrorMsg(null) }} className="flex items-center gap-2 bg-primary-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Catat Pengeluaran
        </button>
      </div>
      {tableError && (
        <div className="flex items-center justify-between bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-lg">
          <span><AlertTriangle className="w-3 h-3 inline mr-1" />{tableError}</span>
          <button onClick={() => setTableError(null)} className="text-red-400 hover:text-red-600 ml-2 font-bold">×</button>
        </div>
      )}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Tanggal</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Kategori</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Penerima</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600">Jumlah</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {list.length === 0 && (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400 text-sm">Belum ada pengeluaran</td></tr>
            )}
            {list.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-700">{p.tanggal}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${KATEGORI_COLORS[p.kategori] ?? 'bg-gray-100 text-gray-600'}`}>{KATEGORI_LABELS[p.kategori]}</span>
                </td>
                <td className="px-4 py-3 text-gray-700">{p.penerima}</td>
                <td className="px-4 py-3 text-right font-medium text-red-700">{formatRupiah(p.jumlah)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[p.status] ?? 'bg-gray-100 text-gray-600'}`}>{p.status}</span>
                </td>
                <td className="px-4 py-3">
                  {p.status === 'DRAFT' && (
                    <div className="flex gap-2">
                      <button onClick={() => setujui(p.id)} className="flex items-center gap-1 text-xs text-green-700 hover:underline"><CheckCircle className="w-3 h-3" />Setujui</button>
                      <button onClick={() => batalkan(p.id)} className="flex items-center gap-1 text-xs text-red-600 hover:underline"><XCircle className="w-3 h-3" />Batalkan</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-bold text-gray-900 mb-4">Catat Pengeluaran</h3>
            <div className="space-y-3">
              <div><label className="text-xs font-medium text-gray-700">Tanggal *</label>
                <input type="date" value={formTanggal} onChange={e => setFormTanggal(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              <div><label className="text-xs font-medium text-gray-700">Jumlah (Rp) *</label>
                <input type="number" value={formJumlah} onChange={e => { setFormJumlah(e.target.value); setErrorMsg(null) }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              <div><label className="text-xs font-medium text-gray-700">Kategori</label>
                <select value={formKategori} onChange={e => setFormKategori(e.target.value as typeof formKategori)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1">
                  {Object.entries(KATEGORI_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select></div>
              <div><label className="text-xs font-medium text-gray-700">Penerima *</label>
                <input value={formPenerima} onChange={e => setFormPenerima(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              <div><label className="text-xs font-medium text-gray-700">Keterangan *</label>
                <input value={formKet} onChange={e => setFormKet(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-200" /></div>
              {errorMsg && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{errorMsg}</p>}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 text-gray-700 text-sm py-2 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={catat} disabled={!formJumlah || !formPenerima || !formKet} className="flex-1 bg-primary-600 text-white text-sm py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50">Catat</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export function KasKecilPage() {
  const [activeTab, setActiveTab] = useState<Tab>('pengisian')
  const [, forceUpdate] = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Kas Kecil</h2>
        <p className="text-xs text-gray-500">Kelola pengisian dan pengeluaran kas kecil operasional</p>
      </div>
      <SaldoCard />
      <div className="flex gap-1 border-b border-gray-200">
        {(['pengisian', 'pengeluaran'] as Tab[]).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${activeTab === t ? 'text-primary-700 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'pengisian' ? 'Pengisian' : 'Pengeluaran'}
          </button>
        ))}
      </div>
      {activeTab === 'pengisian'   && <TabPengisian refresh={refresh} />}
      {activeTab === 'pengeluaran' && <TabPengeluaran refresh={refresh} />}
    </div>
  )
}
