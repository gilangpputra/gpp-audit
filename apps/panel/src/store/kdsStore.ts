import { create } from 'zustand'
import { db } from '@shared/index'
import { persistDb, generateId } from '@shared/index'
import type {
  OrderKDS, ItemOrderKDS, LogAktivitasKDS,
  StasiunDapur, KonfigurasiKDS,
  StatusOrderKDS,
} from '@shared/types'

// ─── helpers ─────────────────────────────────────────────────────────────────

function todayPrefix(): string {
  return new Date().toISOString().slice(0, 10) // 'YYYY-MM-DD'
}

function nextNomorAntrian(): number {
  const prefix = todayPrefix()
  const todayOrders = db.orderKDS.filter(o => o.waktuMasuk.startsWith(prefix))
  const max = todayOrders.reduce((m, o) => Math.max(m, o.nomorAntrian ?? 0), 0)
  return max + 1
}

function addLog(entry: Omit<LogAktivitasKDS, 'id'>): void {
  db.logAktivitasKDS.push({ id: generateId('kds-log'), ...entry })
}

// ─── store interface ──────────────────────────────────────────────────────────

interface KDSState {
  _tick: number
  refresh: () => void
  addOrderKDS: (
    data: Omit<OrderKDS, 'id' | 'createdAt' | 'updatedAt' | 'nomorAntrian'>,
    items: Omit<ItemOrderKDS, 'id' | 'orderKDSId' | 'createdAt' | 'updatedAt'>[],
  ) => string
  mulaiMasak: (orderKDSId: string, stafId: string) => void
  selesaiMasak: (orderKDSId: string, stafId: string) => void
  completeOrder: (orderKDSId: string, stafId: string) => void
  cancelOrder: (orderKDSId: string, dibatalkanOleh: string, alasan: string) => void
  updateKonfigurasiKDS: (id: string, data: Partial<KonfigurasiKDS>) => void
  addStasiunDapur: (data: Omit<StasiunDapur, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateStasiunDapur: (id: string, data: Partial<StasiunDapur>) => void
  // Batch 2
  kirimOrderPOSkeKDS: (transaksiPOSId: string, outletId: string, stasiunId: string) => void
  kirimSemuaPOSBelumDikirim: (outletId: string, stasiunId: string) => number
}

// ─── store ────────────────────────────────────────────────────────────────────

export const useKDSStore = create<KDSState>((set) => ({
  _tick: 0,
  refresh: () => set(s => ({ _tick: s._tick + 1 })),

  addOrderKDS(data, items) {
    const now = new Date().toISOString()
    const id = generateId('kds-order')
    const nomorAntrian = nextNomorAntrian()

    const order: OrderKDS = {
      ...data,
      id,
      nomorAntrian,
      createdAt: now,
      updatedAt: now,
    }
    db.orderKDS.push(order)

    items.forEach(item => {
      const itemObj: ItemOrderKDS = {
        ...item,
        id: generateId('kds-item'),
        orderKDSId: id,
        createdAt: now,
        updatedAt: now,
      }
      db.itemOrderKDS.push(itemObj)
    })

    addLog({
      waktu: now,
      aktorId: data.outletId, // placeholder — will be replaced in component
      aksi: 'ORDER_MASUK',
      orderKDSId: id,
      stasiunId: data.stasiunDapurId,
      keterangan: `Order #${nomorAntrian} masuk`,
    })

    persistDb()
    set(s => ({ _tick: s._tick + 1 }))
    return id
  },

  mulaiMasak(orderKDSId, stafId) {
    const now = new Date().toISOString()
    const order = db.orderKDS.find(o => o.id === orderKDSId)
    if (!order || order.status !== 'PENDING') return

    order.status = 'COOKING'
    order.updatedAt = now

    db.itemOrderKDS
      .filter(i => i.orderKDSId === orderKDSId && i.status === 'PENDING')
      .forEach(i => { i.status = 'COOKING'; i.waktuMulai = now; i.updatedAt = now })

    addLog({
      waktu: now, aktorId: stafId, aksi: 'START_COOK',
      orderKDSId, stasiunId: order.stasiunDapurId,
      keterangan: `Mulai masak order #${order.nomorAntrian}`,
    })
    persistDb()
    set(s => ({ _tick: s._tick + 1 }))
  },

  selesaiMasak(orderKDSId, stafId) {
    const now = new Date().toISOString()
    const order = db.orderKDS.find(o => o.id === orderKDSId)
    if (!order || order.status !== 'COOKING') return

    order.status = 'READY'
    order.updatedAt = now

    db.itemOrderKDS
      .filter(i => i.orderKDSId === orderKDSId && (i.status === 'COOKING' || i.status === 'PENDING'))
      .forEach(i => { i.status = 'READY'; i.waktuSelesai = now; i.updatedAt = now })

    addLog({
      waktu: now, aktorId: stafId, aksi: 'FINISH_COOK',
      orderKDSId, stasiunId: order.stasiunDapurId,
      keterangan: `Selesai masak order #${order.nomorAntrian}`,
    })
    persistDb()
    set(s => ({ _tick: s._tick + 1 }))
  },

  completeOrder(orderKDSId, stafId) {
    const now = new Date().toISOString()
    const order = db.orderKDS.find(o => o.id === orderKDSId)
    if (!order || (order.status !== 'READY' && order.status !== 'COOKING' && order.status !== 'PENDING')) return

    order.status = 'COMPLETED'
    order.waktuSelesai = now
    order.updatedAt = now

    db.itemOrderKDS
      .filter(i => i.orderKDSId === orderKDSId && i.status !== 'CANCELED')
      .forEach(i => { i.status = 'COMPLETED'; i.waktuSelesai = now; i.updatedAt = now })

    addLog({
      waktu: now, aktorId: stafId, aksi: 'COMPLETE_ORDER',
      orderKDSId, stasiunId: order.stasiunDapurId,
      keterangan: `Order #${order.nomorAntrian} diambil / selesai`,
    })
    persistDb()
    set(s => ({ _tick: s._tick + 1 }))
  },

  cancelOrder(orderKDSId, dibatalkanOleh, alasan) {
    const now = new Date().toISOString()
    const order = db.orderKDS.find(o => o.id === orderKDSId)
    if (!order) return

    const cancelableStatus: StatusOrderKDS[] = ['PENDING', 'COOKING']
    if (!cancelableStatus.includes(order.status)) {
      throw new Error(`Order status "${order.status}" tidak bisa dibatalkan. Hanya PENDING atau COOKING.`)
    }

    order.status = 'CANCELED'
    order.dibatalkanOleh = dibatalkanOleh
    order.alasanBatal = alasan
    order.updatedAt = now

    db.itemOrderKDS
      .filter(i => i.orderKDSId === orderKDSId)
      .forEach(i => { i.status = 'CANCELED'; i.updatedAt = now })

    addLog({
      waktu: now, aktorId: dibatalkanOleh, aksi: 'CANCEL_ORDER',
      orderKDSId, stasiunId: order.stasiunDapurId,
      keterangan: `Order #${order.nomorAntrian} dibatalkan: ${alasan}`,
    })
    persistDb()
    set(s => ({ _tick: s._tick + 1 }))
  },

  updateKonfigurasiKDS(id, data) {
    const now = new Date().toISOString()
    const cfg = db.konfigurasiKDS.find(c => c.id === id)
    if (!cfg) return
    Object.assign(cfg, data, { updatedAt: now })
    persistDb()
    set(s => ({ _tick: s._tick + 1 }))
  },

  addStasiunDapur(data) {
    const now = new Date().toISOString()
    db.stasiunDapur.push({
      ...data,
      id: generateId('stasiun'),
      createdAt: now,
      updatedAt: now,
    })
    persistDb()
    set(s => ({ _tick: s._tick + 1 }))
  },

  updateStasiunDapur(id, data) {
    const now = new Date().toISOString()
    const s = db.stasiunDapur.find(x => x.id === id)
    if (!s) return
    Object.assign(s, data, { updatedAt: now })
    persistDb()
    set(st => ({ _tick: st._tick + 1 }))
  },

  // ─── Batch 2 ───────────────────────────────────────────────────────────────

  kirimOrderPOSkeKDS(transaksiPOSId, outletId, stasiunId) {
    // Idempoten — skip jika sudah ada
    if (db.orderKDS.some(o => o.idOrderPOS === transaksiPOSId)) return

    const trx = db.transaksiPOS.find(t => t.id === transaksiPOSId)
    if (!trx) return

    const now = new Date().toISOString()
    const id = generateId('kds-order')
    const nomorAntrian = nextNomorAntrian()

    const order: OrderKDS = {
      id,
      idOrderPOS: transaksiPOSId,
      outletId,
      stasiunDapurId: stasiunId,
      tipeOrder: trx.tipePesanan === 'BUNGKUS' ? 'TAKE_AWAY' : 'DINE_IN',
      nomorAntrian,
      waktuMasuk: now,
      status: 'PENDING',
      pendingSync: false,
      createdAt: now,
      updatedAt: now,
    }
    db.orderKDS.push(order)

    trx.items.forEach(item => {
      db.itemOrderKDS.push({
        id: generateId('kds-item'),
        orderKDSId: id,
        produkId: item.produk_id,
        namaProduk: item.nama,
        jumlah: item.qty,
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
      })
    })

    addLog({
      waktu: now, aktorId: outletId, aksi: 'ORDER_MASUK',
      orderKDSId: id, stasiunId,
      keterangan: `Order dari POS ${transaksiPOSId} dikirim ke dapur (antrian #${nomorAntrian})`,
    })

    set(s => ({ _tick: s._tick + 1 }))
  },

  kirimSemuaPOSBelumDikirim(outletId, stasiunId) {
    const prefix = todayPrefix()
    const sudahDikirimIds = new Set(db.orderKDS.map(o => o.idOrderPOS).filter(Boolean))
    const toBeSent = db.transaksiPOS.filter(
      t => t.outlet_id === outletId
        && t.created_at.startsWith(prefix)
        && !sudahDikirimIds.has(t.id),
    )

    toBeSent.forEach(trx => {
      if (db.orderKDS.some(o => o.idOrderPOS === trx.id)) return

      const now = new Date().toISOString()
      const id = generateId('kds-order')
      const nomorAntrian = nextNomorAntrian()

      db.orderKDS.push({
        id, idOrderPOS: trx.id, outletId, stasiunDapurId: stasiunId,
        tipeOrder: trx.tipePesanan === 'BUNGKUS' ? 'TAKE_AWAY' : 'DINE_IN',
        nomorAntrian, waktuMasuk: now, status: 'PENDING', pendingSync: false,
        createdAt: now, updatedAt: now,
      })

      trx.items.forEach(item => {
        db.itemOrderKDS.push({
          id: generateId('kds-item'), orderKDSId: id,
          produkId: item.produk_id, namaProduk: item.nama, jumlah: item.qty,
          status: 'PENDING', createdAt: now, updatedAt: now,
        })
      })

      addLog({
        waktu: now, aktorId: outletId, aksi: 'ORDER_MASUK', orderKDSId: id, stasiunId,
        keterangan: `Bulk kirim dari POS ${trx.id} (antrian #${nomorAntrian})`,
      })
    })

    persistDb()
    set(s => ({ _tick: s._tick + 1 }))
    return toBeSent.length
  },
}))
