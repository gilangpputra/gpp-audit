/**
 * commerceStoreProduksi.ts
 * Action implementations untuk D6 Produksi — Bahan Baku, Resep, Batch, MTO, Waste.
 * Bukan store terpisah — di-spread ke useCommerceStore (Aturan #1).
 */
import { db, generateId, persistDb } from '@shared/index'
import type {
  BahanBaku, MutasiBahanBaku, TipeMutasiBahan,
  ResepProduksi, BatchProduksi, OrderMTO, WasteLogProduksi,
} from '@shared/types'

export interface AdjustStokParams {
  bahanBakuId: string
  tipe: TipeMutasiBahan
  jumlah: number
  keterangan: string
  referensiId?: string
  createdBy: string
}

export interface CommerceProduksiActions {
  // Bahan Baku
  addBahanBaku: (data: Omit<BahanBaku, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateBahanBaku: (id: string, data: Partial<BahanBaku>) => void
  adjustStokBahanBaku: (params: AdjustStokParams) => void
  // Resep Produksi
  addResepProduksi: (data: Omit<ResepProduksi, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateResepProduksi: (id: string, data: Partial<ResepProduksi>) => void
  // Batch Produksi
  createBatchProduksi: (data: Omit<BatchProduksi, 'id' | 'createdAt' | 'updatedAt'>) => string
  konfirmasiBatchSelesai: (batchId: string, createdBy: string) => void
  batalBatchProduksi: (batchId: string) => void
  // Order MTO
  createOrderMTO: (data: Omit<OrderMTO, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateStatusOrderMTO: (orderId: string, status: OrderMTO['status']) => void
  selesaikanOrderMTO: (orderId: string, createdBy: string) => void
  // Waste Log Produksi
  addWasteLogProduksi: (data: Omit<WasteLogProduksi, 'id' | 'createdAt'>) => void
  approveWasteLogProduksi: (wasteId: string, approvedBy: string) => void
  rejectWasteLogProduksi: (wasteId: string) => void
}

export const produksiActions: CommerceProduksiActions = {

  // ─── Bahan Baku ──────────────────────────────────────────────────────────────

  addBahanBaku(data) {
    const now = new Date().toISOString()
    const bahan: BahanBaku = { ...data, id: generateId('bb'), createdAt: now, updatedAt: now }
    db.bahanBaku.push(bahan)
    if (bahan.stok > 0) {
      const mut: MutasiBahanBaku = {
        id: generateId('mbb'), bahanBakuId: bahan.id, tipe: 'MASUK',
        jumlah: bahan.stok, stokSebelum: 0, stokSesudah: bahan.stok,
        keterangan: 'Stok awal', createdBy: 'staf-001', createdAt: now,
      }
      db.mutasiBahanBaku.push(mut)
    }
    persistDb()
  },

  updateBahanBaku(id, data) {
    const idx = db.bahanBaku.findIndex(b => b.id === id)
    if (idx !== -1) {
      Object.assign(db.bahanBaku[idx], { ...data, updatedAt: new Date().toISOString() })
      persistDb()
    }
  },

  adjustStokBahanBaku({ bahanBakuId, tipe, jumlah, keterangan, referensiId, createdBy }) {
    const bahan = db.bahanBaku.find(b => b.id === bahanBakuId)
    if (!bahan) throw new Error(`Bahan baku ${bahanBakuId} tidak ditemukan`)
    const stokSebelum = bahan.stok
    let stokSesudah: number
    if (tipe === 'MASUK') {
      stokSesudah = stokSebelum + jumlah
    } else if (tipe === 'KELUAR') {
      if (stokSebelum < jumlah) {
        throw new Error(
          `Stok ${bahan.nama} tidak cukup. Dibutuhkan ${jumlah} ${bahan.satuan}, tersedia ${bahan.stok} ${bahan.satuan}`
        )
      }
      stokSesudah = stokSebelum - jumlah
    } else {
      stokSesudah = jumlah
    }
    bahan.stok = stokSesudah
    bahan.updatedAt = new Date().toISOString()
    db.mutasiBahanBaku.push({
      id: generateId('mbb'), bahanBakuId, tipe, jumlah, stokSebelum, stokSesudah,
      keterangan, referensiId, createdBy, createdAt: new Date().toISOString(),
    })
    persistDb()
  },

  // ─── Resep Produksi ──────────────────────────────────────────────────────────

  addResepProduksi(data) {
    const now = new Date().toISOString()
    const hpp = data.komponenBahan.reduce((sum, k) => {
      const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)
      return sum + k.jumlah * (bahan?.hargaBeli ?? 0)
    }, 0) / (data.hasilPerBatch || 1)
    db.resepProduksi.push({
      ...data, id: generateId('resep'), hppPerUnit: Math.round(hpp), createdAt: now, updatedAt: now,
    })
    persistDb()
  },

  updateResepProduksi(id, data) {
    const idx = db.resepProduksi.findIndex(r => r.id === id)
    if (idx === -1) return
    const existing = db.resepProduksi[idx]
    const shouldRecalc = data.komponenBahan !== undefined || data.hasilPerBatch !== undefined
    const komponen = data.komponenBahan ?? existing.komponenBahan
    const hasil = data.hasilPerBatch ?? existing.hasilPerBatch
    let hppPerUnit = existing.hppPerUnit
    if (shouldRecalc) {
      hppPerUnit = Math.round(
        komponen.reduce((sum, k) => {
          const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)
          return sum + k.jumlah * (bahan?.hargaBeli ?? 0)
        }, 0) / (hasil || 1)
      )
    }
    Object.assign(db.resepProduksi[idx], {
      ...data, hppPerUnit,
      versi: shouldRecalc ? existing.versi + 1 : existing.versi,
      updatedAt: new Date().toISOString(),
    })
    persistDb()
  },

  // ─── Batch Produksi ──────────────────────────────────────────────────────────

  createBatchProduksi(data) {
    const now = new Date().toISOString()
    const id = generateId('bp')
    db.batchProduksi.push({ ...data, id, createdAt: now, updatedAt: now })
    persistDb()
    return id
  },

  konfirmasiBatchSelesai(batchId, createdBy) {
    const batch = db.batchProduksi.find(b => b.id === batchId)
    if (!batch) throw new Error('Batch tidak ditemukan')
    const resep = db.resepProduksi.find(r => r.id === batch.resepId)
    if (!resep) throw new Error('Resep tidak ditemukan')
    const now = new Date().toISOString()

    // Validasi semua bahan dulu sebelum eksekusi
    const errors: string[] = []
    resep.komponenBahan.forEach(k => {
      const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)
      const needed = k.jumlah * batch.jumlahBatch
      if (!bahan || bahan.stok < needed) {
        errors.push(`${k.namaBahan}: dibutuhkan ${needed} ${k.satuan}, tersedia ${bahan?.stok ?? 0} ${k.satuan}`)
      }
    })
    if (errors.length > 0) throw new Error(`Stok tidak cukup:\n${errors.join('\n')}`)

    // ATOMIC: mutasi semua bahan, baru persistDb() sekali di akhir
    const bahanTerpakai: BatchProduksi['bahanTerpakai'] = []
    let hppBatch = 0
    resep.komponenBahan.forEach(k => {
      const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)!
      const jumlahPakai = k.jumlah * batch.jumlahBatch
      const stokSebelum = bahan.stok
      bahan.stok -= jumlahPakai
      bahan.updatedAt = now
      hppBatch += jumlahPakai * bahan.hargaBeli
      bahanTerpakai.push({ bahanBakuId: k.bahanBakuId, namaBahan: k.namaBahan, jumlah: jumlahPakai, satuan: k.satuan })
      db.mutasiBahanBaku.push({
        id: generateId('mbb'), bahanBakuId: k.bahanBakuId, tipe: 'KELUAR',
        jumlah: jumlahPakai, stokSebelum, stokSesudah: bahan.stok,
        keterangan: `Produksi batch ${batchId}`, referensiId: batchId,
        createdBy, createdAt: now,
      })
    })

    const produk = db.produk.find(p => p.id === resep.produkId)
    if (produk) produk.stok += batch.jumlahBatch

    Object.assign(batch, {
      status: 'SELESAI' as const,
      jumlahProdukJadi: batch.jumlahBatch,
      bahanTerpakai,
      hppBatch: Math.round(hppBatch),
      hppPerUnit: batch.jumlahBatch > 0 ? Math.round(hppBatch / batch.jumlahBatch) : 0,
      updatedAt: now,
    })

    // Q2 — auto-jurnal HPP produksi: beban HPP masuk, persediaan bahan baku berkurang
    if (hppBatch > 0) {
      db.jurnalAkuntansi.push({
        id: generateId('jrn'), tanggal: now.slice(0, 10),
        keterangan: `HPP Batch Produksi ${batchId} — ${resep.namaProduk} ×${batch.jumlahBatch}`,
        debit: '5010', kredit: '1202', nominal: Math.round(hppBatch),
        refId: batchId, refType: 'produksi_batch',
      })
    }

    persistDb() // satu kali di akhir
  },

  batalBatchProduksi(batchId) {
    const batch = db.batchProduksi.find(b => b.id === batchId)
    if (!batch) return
    batch.status = 'DIBATALKAN'
    batch.updatedAt = new Date().toISOString()
    persistDb()
  },

  // ─── Order MTO ───────────────────────────────────────────────────────────────

  createOrderMTO(data) {
    const now = new Date().toISOString()
    const id = generateId('mto')
    db.orderMTO.push({ ...data, id, createdAt: now, updatedAt: now })
    persistDb()
    return id
  },

  updateStatusOrderMTO(orderId, status) {
    const order = db.orderMTO.find(o => o.id === orderId)
    if (!order) return
    order.status = status
    const now = new Date()
    order.updatedAt = now.toISOString()
    // G32 — set estimasiSelesai saat mulai proses berdasarkan waktuProduksiMenit resep
    if (status === 'PROSES') {
      const resep = db.resepProduksi.find(r => r.id === order.resepId)
      if (resep?.waktuProduksiMenit) {
        const selesai = new Date(now.getTime() + resep.waktuProduksiMenit * 60_000)
        order.estimasiSelesai = selesai.toISOString()
      }
    }
    persistDb()
  },

  selesaikanOrderMTO(orderId, createdBy) {
    const order = db.orderMTO.find(o => o.id === orderId)
    if (!order) throw new Error('Order tidak ditemukan')
    const resep = db.resepProduksi.find(r => r.id === order.resepId)
    if (!resep) throw new Error('Resep tidak ditemukan')
    const now = new Date().toISOString()

    const errors: string[] = []
    resep.komponenBahan.forEach(k => {
      const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)
      const needed = k.jumlah * order.jumlah
      if (!bahan || bahan.stok < needed) {
        errors.push(`${k.namaBahan}: dibutuhkan ${needed} ${k.satuan}, tersedia ${bahan?.stok ?? 0} ${k.satuan}`)
      }
    })
    if (errors.length > 0) throw new Error(`Stok tidak cukup:\n${errors.join('\n')}`)

    const bahanTerpakai: OrderMTO['bahanTerpakai'] = []
    let hppOrder = 0
    resep.komponenBahan.forEach(k => {
      const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)!
      const jumlahPakai = k.jumlah * order.jumlah
      const stokSebelum = bahan.stok
      bahan.stok -= jumlahPakai
      bahan.updatedAt = now
      hppOrder += jumlahPakai * bahan.hargaBeli
      bahanTerpakai.push({ bahanBakuId: k.bahanBakuId, namaBahan: k.namaBahan, jumlah: jumlahPakai, satuan: k.satuan })
      db.mutasiBahanBaku.push({
        id: generateId('mbb'), bahanBakuId: k.bahanBakuId, tipe: 'KELUAR',
        jumlah: jumlahPakai, stokSebelum, stokSesudah: bahan.stok,
        keterangan: `MTO order ${orderId}`, referensiId: orderId,
        createdBy, createdAt: now,
      })
    })
    Object.assign(order, { status: 'SELESAI' as const, bahanTerpakai, hppOrder: Math.round(hppOrder), updatedAt: now })
    persistDb()
  },

  // ─── Waste Log Produksi ──────────────────────────────────────────────────────

  addWasteLogProduksi(data) {
    const now = new Date().toISOString()
    const waste: WasteLogProduksi = { ...data, id: generateId('wlp'), createdAt: now }
    db.wasteLogProduksi.push(waste)
    if (data.status === 'APPROVED') {
      if (data.bahanBakuId) {
        const bahan = db.bahanBaku.find(b => b.id === data.bahanBakuId)
        if (bahan && bahan.stok >= data.jumlah) {
          const stokSebelum = bahan.stok
          bahan.stok -= data.jumlah
          bahan.updatedAt = now
          db.mutasiBahanBaku.push({
            id: generateId('mbb'), bahanBakuId: data.bahanBakuId, tipe: 'KELUAR',
            jumlah: data.jumlah, stokSebelum, stokSesudah: bahan.stok,
            keterangan: `Waste: ${data.alasan}`, referensiId: waste.id,
            createdBy: data.createdBy, createdAt: now,
          })
        }
      } else if (data.produkId) {
        const produk = db.produk.find(p => p.id === data.produkId)
        if (produk && produk.stok >= data.jumlah) produk.stok -= data.jumlah
      }
    }
    persistDb()
  },

  approveWasteLogProduksi(wasteId, approvedBy) {
    const waste = db.wasteLogProduksi.find(w => w.id === wasteId)
    if (!waste) return
    const now = new Date().toISOString()
    waste.status = 'APPROVED'; waste.approvedBy = approvedBy; waste.approvedAt = now
    if (waste.bahanBakuId) {
      const bahan = db.bahanBaku.find(b => b.id === waste.bahanBakuId)
      if (bahan && bahan.stok >= waste.jumlah) {
        const stokSebelum = bahan.stok
        bahan.stok -= waste.jumlah; bahan.updatedAt = now
        db.mutasiBahanBaku.push({
          id: generateId('mbb'), bahanBakuId: waste.bahanBakuId, tipe: 'KELUAR',
          jumlah: waste.jumlah, stokSebelum, stokSesudah: bahan.stok,
          keterangan: `Waste approved: ${waste.alasan}`, referensiId: wasteId,
          createdBy: approvedBy, createdAt: now,
        })
      }
    } else if (waste.produkId) {
      const produk = db.produk.find(p => p.id === waste.produkId)
      if (produk && produk.stok >= waste.jumlah) produk.stok -= waste.jumlah
    }

    // Q2 — auto-jurnal waste: kerugian waste diakui, persediaan berkurang
    if (waste.nilaiKerugian > 0) {
      db.jurnalAkuntansi.push({
        id: generateId('jrn'), tanggal: now.slice(0, 10),
        keterangan: `Waste Produksi Disetujui: ${waste.alasan}`,
        debit: '5011', kredit: '1202', nominal: waste.nilaiKerugian,
        refId: wasteId, refType: 'waste_produksi',
      })
    }

    persistDb()
  },

  rejectWasteLogProduksi(wasteId) {
    const waste = db.wasteLogProduksi.find(w => w.id === wasteId)
    if (!waste) return
    waste.status = 'REJECTED'
    persistDb()
  },
}
