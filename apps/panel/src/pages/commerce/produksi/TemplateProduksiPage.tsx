import { useState } from 'react'
import { Plus, Play, Trash2, ToggleLeft, ToggleRight, ChevronDown, ChevronUp, ClipboardList } from 'lucide-react'
import { db, generateId, persistDb, formatTanggal } from '@shared/index'
import type { TemplateProduksiHarian, TemplateProduksiItem } from '@shared/types'

function validateStok(resepId: string, quantity: number): string | null {
  const resep = db.resepProduksi.find(r => r.id === resepId)
  if (!resep) return 'Resep tidak ditemukan'
  for (const k of resep.komponenBahan) {
    const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)
    if (!bahan) continue
    const needed = k.jumlah * quantity
    if (bahan.stok < needed) {
      return `Stok ${bahan.nama} tidak cukup (butuh ${needed} ${bahan.satuan}, tersedia ${bahan.stok})`
    }
  }
  return null
}

function jalankanTemplate(tpl: TemplateProduksiHarian): { ok: boolean; error?: string; batchIds: string[] } {
  const today = new Date().toISOString().slice(0, 10)
  const batchIds: string[] = []

  for (const item of tpl.items) {
    const err = validateStok(item.resepId, item.quantity)
    if (err) return { ok: false, error: err, batchIds: [] }
  }

  for (const item of tpl.items) {
    const resep = db.resepProduksi.find(r => r.id === item.resepId)!
    const jumlahProdukJadi = resep.hasilPerBatch * item.quantity
    const bahanTerpakai = resep.komponenBahan.map(k => {
      const b = db.bahanBaku.find(b => b.id === k.bahanBakuId)!
      const used = k.jumlah * item.quantity
      b.stok -= used
      return { bahanBakuId: k.bahanBakuId, namaBahan: b.nama, jumlah: used, satuan: k.satuan }
    })
    const produk = db.produk.find(p => p.id === resep.produkId)
    if (produk) produk.stok += jumlahProdukJadi

    const batchId = generateId('bp')
    db.batchProduksi.push({
      id: batchId,
      resepId: item.resepId,
      namaProduk: item.namaResep,
      jumlahBatch: item.quantity,
      jumlahProdukJadi,
      bahanTerpakai,
      hppBatch: resep.hppPerUnit * jumlahProdukJadi,
      hppPerUnit: resep.hppPerUnit,
      status: 'SELESAI',
      outletTujuanId: tpl.outletId,
      createdBy: 'staf-001',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    batchIds.push(batchId)
  }

  db.logEksekusiTemplate.push({
    id: generateId('let'),
    templateId: tpl.id,
    tanggal: today,
    batchIdsCreated: batchIds,
    executedBy: 'staf-001',
    executedAt: new Date().toISOString(),
  })

  persistDb()
  return { ok: true, batchIds }
}

function TemplateFormModal({ existing, onClose }: { existing?: TemplateProduksiHarian; onClose: () => void }) {
  const [nama, setNama] = useState(existing?.nama ?? '')
  const [outletId, setOutletId] = useState(existing?.outletId ?? (db.outlet[0]?.id ?? ''))
  const [items, setItems] = useState<(TemplateProduksiItem & { _key: string })[]>(
    existing?.items.map(i => ({ ...i, _key: generateId('row') })) ?? []
  )
  const [error, setError] = useState('')

  function addItem() {
    const resep = db.resepProduksi.find(r => r.isAktif)
    if (!resep) return
    setItems(prev => [...prev, { _key: generateId('row'), resepId: resep.id, namaResep: resep.namaProduk, quantity: 1 }])
  }

  function updateItem(key: string, field: string, val: string | number) {
    setItems(prev => prev.map(r => {
      if (r._key !== key) return r
      if (field === 'resepId') {
        const resep = db.resepProduksi.find(re => re.id === val)
        return { ...r, resepId: String(val), namaResep: resep?.namaProduk ?? '' }
      }
      return { ...r, [field]: val }
    }))
  }

  function handleSimpan() {
    if (!nama.trim()) { setError('Nama template wajib diisi.'); return }
    if (items.length === 0) { setError('Minimal 1 item resep.'); return }
    if (items.some(i => i.quantity <= 0)) { setError('Jumlah batch harus > 0.'); return }

    if (existing) {
      const idx = db.templateProduksiHarian.findIndex(t => t.id === existing.id)
      if (idx !== -1) {
        db.templateProduksiHarian[idx] = {
          ...db.templateProduksiHarian[idx],
          nama: nama.trim(),
          outletId,
          items: items.map(({ _key, ...rest }) => rest),
        }
      }
    } else {
      db.templateProduksiHarian.push({
        id: generateId('tpl'),
        nama: nama.trim(),
        outletId,
        items: items.map(({ _key, ...rest }) => rest),
        isActive: true,
        createdAt: new Date().toISOString(),
        createdBy: 'staf-001',
      })
    }
    persistDb()
    onClose()
  }

  const activeResep = db.resepProduksi.filter(r => r.isAktif)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 space-y-4">
        <h3 className="font-semibold text-gray-900">{existing ? 'Edit Template' : 'Buat Template Baru'}</h3>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-xs font-medium text-gray-600 mb-1 block">Nama Template</label>
            <input value={nama} onChange={e => setNama(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Outlet</label>
            <select value={outletId} onChange={e => setOutletId(e.target.value)}
              className="border border-gray-200 rounded-lg px-2 py-2 text-sm outline-none">
              {db.outlet.map(o => <option key={o.id} value={o.id}>{o.nama}</option>)}
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-gray-600">Daftar Resep</label>
            <button onClick={addItem} className="flex items-center gap-1 text-xs text-primary hover:underline">
              <Plus size={12} /> Tambah
            </button>
          </div>
          <div className="space-y-2">
            {items.map(item => (
              <div key={item._key} className="flex gap-2 items-center">
                <select value={item.resepId}
                  onChange={e => updateItem(item._key, 'resepId', e.target.value)}
                  className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none">
                  {activeResep.map(r => <option key={r.id} value={r.id}>{r.namaProduk}</option>)}
                </select>
                <input type="number" min={1} value={item.quantity}
                  onChange={e => updateItem(item._key, 'quantity', parseInt(e.target.value) || 1)}
                  className="w-20 border border-gray-200 rounded-lg px-2 py-1.5 text-sm text-center outline-none"
                  placeholder="Batch" />
                <span className="text-xs text-gray-400 w-8">batch</span>
                <button onClick={() => setItems(prev => prev.filter(r => r._key !== item._key))}
                  className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
              </div>
            ))}
            {items.length === 0 && (
              <p className="text-xs text-gray-400 italic">Belum ada item. Klik + Tambah.</p>
            )}
          </div>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">Batal</button>
          <button onClick={handleSimpan}
            className="px-5 py-2 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary/90">
            Simpan
          </button>
        </div>
      </div>
    </div>
  )
}

export default function TemplateProduksiPage() {
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState<TemplateProduksiHarian | null>(null)
  const [expandedLog, setExpandedLog] = useState<string | null>(null)
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  function handleJalankan(tpl: TemplateProduksiHarian) {
    const result = jalankanTemplate(tpl)
    if (result.ok) {
      showToast(`✓ ${result.batchIds.length} batch produksi dibuat dari template "${tpl.nama}"`)
      forceUpdate(n => n + 1)
    } else {
      showToast(`✗ ${result.error}`)
    }
  }

  function handleToggleActive(tpl: TemplateProduksiHarian) {
    const idx = db.templateProduksiHarian.findIndex(t => t.id === tpl.id)
    if (idx !== -1) db.templateProduksiHarian[idx].isActive = !tpl.isActive
    persistDb()
    forceUpdate(n => n + 1)
  }

  function handleHapus(id: string) {
    const hasLog = db.logEksekusiTemplate.some(l => l.templateId === id)
    if (hasLog) { showToast('Template sudah pernah dijalankan — tidak bisa dihapus.'); return }
    const idx = db.templateProduksiHarian.findIndex(t => t.id === id)
    if (idx !== -1) db.templateProduksiHarian.splice(idx, 1)
    persistDb()
    forceUpdate(n => n + 1)
  }

  const templates = db.templateProduksiHarian
  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Template Produksi Harian</h2>
          <p className="text-xs text-gray-500 mt-0.5">Jalankan satu klik untuk buat batch produksi rutin</p>
        </div>
        <button onClick={() => { setEditTarget(null); setShowForm(true) }}
          className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary/90">
          <Plus size={14} /> Template Baru
        </button>
      </div>

      {toast && (
        <div className={`px-4 py-2.5 rounded-xl text-sm font-medium ${toast.startsWith('✓') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {toast}
        </div>
      )}

      {templates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400 bg-white border border-gray-200 rounded-xl">
          <ClipboardList className="w-8 h-8 text-gray-300" />
          <p className="text-sm">Belum ada template produksi.</p>
          <p className="text-xs text-center max-w-xs">Buat template untuk menjalankan batch produksi rutin dengan satu klik.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {templates.map(tpl => {
            const outlet = db.outlet.find(o => o.id === tpl.outletId)
            const logsHariIni = db.logEksekusiTemplate.filter(l => l.templateId === tpl.id && l.tanggal === today)
            const isExpanded = expandedLog === tpl.id
            const allLogs = db.logEksekusiTemplate.filter(l => l.templateId === tpl.id)

            return (
              <div key={tpl.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="flex items-center gap-4 px-4 py-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 text-sm">{tpl.nama}</p>
                      {!tpl.isActive && (
                        <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded-full">Nonaktif</span>
                      )}
                      {logsHariIni.length > 0 && (
                        <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full">
                          ✓ Sudah dijalankan hari ini ({logsHariIni.length}×)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{outlet?.nama ?? tpl.outletId} · {tpl.items.length} resep</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditTarget(tpl); setShowForm(true) }}
                      className="px-2.5 py-1 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50">
                      Edit
                    </button>
                    <button onClick={() => handleToggleActive(tpl)}
                      className="text-gray-400 hover:text-gray-600" title={tpl.isActive ? 'Nonaktifkan' : 'Aktifkan'}>
                      {tpl.isActive ? <ToggleRight size={20} className="text-green-500" /> : <ToggleLeft size={20} />}
                    </button>
                    <button onClick={() => handleHapus(tpl.id)}
                      className="p-1 text-red-400 hover:text-red-600" title="Hapus">
                      <Trash2 size={14} />
                    </button>
                    {tpl.isActive && (
                      <button onClick={() => handleJalankan(tpl)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700">
                        <Play size={11} /> Jalankan Hari Ini
                      </button>
                    )}
                  </div>
                </div>

                {/* Items preview */}
                <div className="px-4 pb-3 flex flex-wrap gap-1.5">
                  {tpl.items.map((item, i) => (
                    <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      {item.namaResep} × {item.quantity}
                    </span>
                  ))}
                </div>

                {/* Log riwayat (expandable) */}
                {allLogs.length > 0 && (
                  <div className="border-t border-gray-100">
                    <button onClick={() => setExpandedLog(isExpanded ? null : tpl.id)}
                      className="w-full flex items-center justify-between px-4 py-2 text-xs text-gray-500 hover:bg-gray-50">
                      <span>Riwayat eksekusi ({allLogs.length})</span>
                      {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>
                    {isExpanded && (
                      <div className="px-4 pb-3 space-y-1.5">
                        {allLogs.slice(-5).reverse().map(log => (
                          <div key={log.id} className="flex justify-between text-xs text-gray-600">
                            <span>{formatTanggal(log.tanggal)} — {log.batchIdsCreated.length} batch dibuat</span>
                            <span className="text-gray-400">{new Date(log.executedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {showForm && (
        <TemplateFormModal
          existing={editTarget ?? undefined}
          onClose={() => { setShowForm(false); setEditTarget(null); forceUpdate(n => n + 1) }}
        />
      )}
    </div>
  )
}
