import { db, generateId } from '@shared/index'
import type { RekonsKomisiItem, KoreksiKomisiItem } from '@shared/types'

export function generateRekonsKomisi(outletId: string, waktuBuka: string, shiftId: string) {
  const tanggal = waktuBuka.slice(0, 10)

  const trxs = db.transaksiPOS.filter(t =>
    t.outlet_id === outletId &&
    t.created_at >= waktuBuka &&
    t.status !== 'DIBATALKAN'
  )

  const items: RekonsKomisiItem[] = []
  trxs.forEach(trx => {
    trx.items.forEach(item => {
      if (!item.isConsignment || !item.mitraId) return
      const produk = db.produk.find(p => p.id === item.produk_id)
      if (!produk) return
      const komisiPct = item.komisiPersen ?? produk.komisiPersen ?? 0
      const komisi = Math.round((item.harga * item.qty) * (komisiPct / 100))
      items.push({
        transaksiId: trx.id,
        produkId: item.produk_id,
        namaProduk: item.nama,
        mitraId: item.mitraId,
        jumlah: item.qty,
        totalHarga: item.harga * item.qty,
        komisi,
      })
    })
  })

  // Void lintas hari — transaksi void dari shift sebelumnya yang belum dikoreksi
  const koreksiItems: KoreksiKomisiItem[] = []
  db.transaksiPOS
    .filter(t =>
      t.outlet_id === outletId &&
      t.status === 'DIBATALKAN' &&
      !t.koreksiDimasukkan &&
      t.created_at.slice(0, 10) < tanggal
    )
    .forEach(trxVoid => {
      trxVoid.items.forEach(item => {
        if (!item.isConsignment || !item.mitraId) return
        const produk = db.produk.find(p => p.id === item.produk_id)
        if (!produk) return
        const komisiPct = item.komisiPersen ?? produk.komisiPersen ?? 0
        const komisiDikurangi = Math.round((item.harga * item.qty) * (komisiPct / 100))
        koreksiItems.push({
          transaksiVoidId: trxVoid.id,
          produkId: item.produk_id,
          jumlah: item.qty,
          komisiDikurangi,
          tanggalVoid: trxVoid.voidedAt?.slice(0, 10) ?? trxVoid.created_at.slice(0, 10),
        })
      })
      trxVoid.koreksiDimasukkan = true
    })

  if (items.length === 0 && koreksiItems.length === 0) return

  const totalKomisi = items.reduce((s, i) => s + i.komisi, 0)
  db.rekonsKomisiHarian.push({
    id: generateId('rkh'),
    outletId,
    tanggal,
    items,
    koreksiItems,
    totalKomisi,
    status: 'MENUNGGU_APPROVAL',
    createdAt: new Date().toISOString(),
    shiftKasirId: shiftId,
  })
}
