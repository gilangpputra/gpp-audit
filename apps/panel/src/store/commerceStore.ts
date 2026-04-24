import { create } from 'zustand'
import { db, generateId, persistDb } from '@shared/index'
import type { Outlet, Produk, TransaksiPOS, TransaksiKonsinyasi, MetodeBayarPOS, ItemTransaksi } from '@shared/types'
import { produksiActions, CommerceProduksiActions } from './commerceStoreProduksi'

export type { AdjustStokParams } from './commerceStoreProduksi'

interface CartItem {
  produk_id: string
  nama: string
  harga: number
  qty: number
  isConsignment: boolean
  mitraId?: string
  komisiPersen?: number
  isBundling?: boolean
}

interface CreateTransaksiInput {
  outletId: string
  kasirId: string
  items: CartItem[]
  metodeBayar: MetodeBayarPOS
  santriId?: string // required when WALLET
  diskon?: number
  offline?: boolean // Q15 — skip auto-jurnal, flag trx sebagai offline_origin
}

interface CommerceBaseStore {
  // Outlet
  addOutlet: (data: Omit<Outlet, 'id' | 'createdAt'>) => Outlet
  updateOutlet: (id: string, data: Partial<Outlet>) => void
  // Produk
  addProduk: (data: Omit<Produk, 'id' | 'created_at'>) => Produk
  updateProduk: (id: string, data: Partial<Produk>) => void
  updateStok: (produkId: string, newStok: number) => void
  // Transaksi
  createTransaksi: (input: CreateTransaksiInput) => TransaksiPOS | null
}

type CommerceStore = CommerceBaseStore & CommerceProduksiActions

export const useCommerceStore = create<CommerceStore>(() => ({
  // ─── Base Commerce ────────────────────────────────────────────────────────────

  addOutlet(data) {
    const outlet: Outlet = { ...data, id: generateId('outlet'), createdAt: new Date().toISOString() }
    db.outlet.push(outlet)
    persistDb()
    return outlet
  },

  updateOutlet(id, data) {
    const idx = db.outlet.findIndex(o => o.id === id)
    if (idx !== -1) { Object.assign(db.outlet[idx], data); persistDb() }
  },

  addProduk(data) {
    const produk: Produk = { ...data, id: generateId('prod'), created_at: new Date().toISOString() }
    db.produk.push(produk)
    persistDb()
    return produk
  },

  updateProduk(id, data) {
    const idx = db.produk.findIndex(p => p.id === id)
    if (idx !== -1) { Object.assign(db.produk[idx], data); persistDb() }
  },

  updateStok(produkId, newStok) {
    const produk = db.produk.find(p => p.id === produkId)
    if (produk) { produk.stok = newStok; persistDb() }
  },

  createTransaksi({ outletId, kasirId, items, metodeBayar, santriId, diskon = 0, offline = false }) {
    for (const item of items) {
      if (item.isBundling) continue
      const produk = db.produk.find(p => p.id === item.produk_id)
      if (!produk || produk.stok < item.qty) return null
    }

    const baseTotal = items.reduce((s, i) => s + i.harga * i.qty, 0)
    const total = Math.max(0, baseTotal - diskon)

    if (metodeBayar === 'WALLET' && santriId) {
      const wallet = db.wallet.find(w => w.santri_id === santriId)
      if (!wallet || wallet.saldo < total) return null
      const limit = db.limitWallet.find(l => l.santriId === santriId)
      if (limit) {
        if (limit.limitPerTransaksi && total > limit.limitPerTransaksi) return null
        if (limit.limitHarian) {
          const today = new Date().toISOString().slice(0, 10)
          const totalHariIni = (wallet.mutasi ?? [])
            .filter(m => m.tipe === 'keluar' && m.tanggal.startsWith(today))
            .reduce((s, m) => s + m.nominal, 0)
          if (totalHariIni + total > limit.limitHarian) return null
        }
      }
    }
    const now = new Date().toISOString()
    const today = now.slice(0, 10) // YYYY-MM-DD

    // G3/G12 — daily sequence counter for nomorUrut + nomorAntrian
    const outletPrefix = (db.outlet.find(o => o.id === outletId)?.nama ?? 'POS')
      .replace(/\s+/g, '').toUpperCase().slice(0, 3)
    const dateCompact = today.replace(/-/g, '') // YYYYMMDD
    let counter = db.posCounter.find(c => c.outlet_id === outletId && c.date === today)
    if (!counter) {
      counter = { outlet_id: outletId, date: today, seqTrx: 0, seqAntrian: 0 }
      db.posCounter.push(counter)
    }
    counter.seqTrx++
    counter.seqAntrian++
    const nomorUrut = `${outletPrefix}-${dateCompact}-${String(counter.seqTrx).padStart(4, '0')}`
    const nomorAntrian = `#${String(counter.seqAntrian).padStart(3, '0')}`

    const trxItems: ItemTransaksi[] = items.map(i => ({
      produk_id: i.produk_id, nama: i.nama, harga: i.harga,
      qty: i.qty, subtotal: i.harga * i.qty, isConsignment: i.isConsignment,
      isBundling: i.isBundling,
    }))

    const trx: TransaksiPOS = {
      id: generateId('pos'), outlet_id: outletId, kasir_id: kasirId,
      items: trxItems, total, metode_bayar: metodeBayar,
      santri_id: santriId, created_at: now,
      nominalDiskon: diskon > 0 ? diskon : undefined,
      nomorUrut, nomorAntrian, status: 'SELESAI',
      ...(offline ? { offline_origin: true } : {}),
    }
    db.transaksiPOS.push(trx)

    items.forEach(item => {
      if (item.isBundling) return
      const produk = db.produk.find(p => p.id === item.produk_id)
      if (produk) {
        produk.stok -= item.qty
        if (item.isConsignment && produk.stok_terjual !== undefined) {
          produk.stok_terjual += item.qty
        }
      }
    })

    const konsinyasiItems = items.filter(i => i.isConsignment && i.mitraId && i.komisiPersen)
    konsinyasiItems.forEach(item => {
      const totalHarga = item.harga * item.qty
      const komisi = Math.round(totalHarga * (item.komisiPersen! / 100))
      const entry: TransaksiKonsinyasi = {
        id: generateId('kon'), mitraId: item.mitraId!, produkId: item.produk_id,
        transaksiId: trx.id, tanggal: now.slice(0, 10), jumlah: item.qty,
        totalHarga, komisi, statusBayar: false,
      }
      db.transaksiKonsinyasi.push(entry)
    })

    if (metodeBayar === 'WALLET' && santriId) {
      const wallet = db.wallet.find(w => w.santri_id === santriId)
      if (wallet) {
        wallet.saldo -= total
        wallet.updated_at = now
        if (!wallet.mutasi) wallet.mutasi = []
        wallet.mutasi.push({
          id: generateId('mut'), walletId: wallet.id, tanggal: now,
          nominal: total, tipe: 'keluar',
          label: `Pembelian di ${db.outlet.find(o => o.id === outletId)?.nama ?? outletId}`,
          refId: trx.id,
        })
        db.transaksiWallet.push({
          id: generateId('tw'), wallet_id: wallet.id, tipe: 'DEBIT', nominal: total,
          keterangan: `POS - ${db.outlet.find(o => o.id === outletId)?.nama ?? outletId}`,
          referensi_pos: trx.id, created_by: kasirId, created_at: now,
        })
      }
    }

    // Q2 — auto-jurnal penjualan POS (skip jika offline — jurnal di-queue sampai user klik Sync)
    if (!offline) {
      const akunDebit = metodeBayar === 'WALLET' ? '2101' : '1001'
      db.jurnalAkuntansi.push({
        id: generateId('jrn'), tanggal: today,
        keterangan: `Penjualan POS ${nomorUrut} — ${metodeBayar}`,
        debit: akunDebit, kredit: '4008', nominal: total,
        refId: trx.id, refType: 'penjualan_pos',
      })
    }

    persistDb()
    return trx
  },

  // ─── Produksi (spread dari commerceStoreProduksi.ts) ─────────────────────────
  ...produksiActions,
}))
