# Konsinyasi Enhancement — Implementation Plan
> Dibuat: 23 April 2026  
> Status: AKTIF

---

## Execution Order

```
A → B → E → H+1 → C → D
```

| Task | Deskripsi | Effort |
|------|-----------|--------|
| A | Fix void tidak reverse stok_terjual di KasirPage | 3 lines |
| B | Auto-jurnal saat bayar komisi di HutangKomisiPage | 5 lines |
| E | Penerimaan stok konsinyasi dari mitra + stok_ditarik | ~200 lines |
| H+1 | Daily reconciliation komisi (Z-Read trigger) | ~500 lines |
| C | Template produksi harian (bakery automation) | ~400 lines |
| D | Link produk → bahan baku (auto stok saat terima/retur) | ~50 lines |

---

## Pre-requisites (dikerjakan sebelum Task A)

### Pre-1: Tambah COA 2102 ke db.chartOfAccounts
**File:** `packages/shared/src/mock/db.ts`  
**Posisi:** Setelah baris `coa-2101`  
**Entry:**
```typescript
{ id: 'coa-2102', kode: '2102', nama: 'Hutang Komisi Konsinyasi', tipe: 'Kewajiban', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
```

### Pre-2: Verifikasi utils.ts line count
**File:** `packages/shared/src/lib/utils.ts` (saat ini 391 baris)  
**Strategi:** Tambahkan array baru ke baris `persistDb` yang sudah ada (tidak buat baris baru di persistDb), dan tambahkan 4 baris baru di `loadDb`. Estimasi total: ~395 baris — masih aman.  
**Jika tembus 400:** Split ke `persistDb.ts` (lihat appendix).

---

## Task A — Fix void stok_terjual

**File:** `apps/panel/src/pages/commerce/pos/KasirPage.tsx`  
**Fungsi:** `handleVoid` (sekitar baris 200-222)

**Problem:** Saat void, `stok` dikembalikan tapi `stok_terjual` tidak dikurangi → konsinyasi count salah.

**Fix:**
```typescript
// Setelah p.stok += item.qty
if (item.isConsignment && p.stok_terjual !== undefined) {
  p.stok_terjual -= item.qty
}
```

**No new types. No new db arrays. No utils.ts change.**

---

## Task B — Auto-jurnal bayar komisi

**File:** `apps/panel/src/pages/commerce/konsinyasi/HutangKomisiPage.tsx`  
**Fungsi:** `handleSimpan`

**Problem:** Pembayaran komisi tidak membuat jurnal akuntansi → D3 Finance tidak tahu.

**Fix:** Tambahkan setelah `db.pembayaranKomisi.push(entry)`:
```typescript
db.jurnalAkuntansi.push({
  id: generateId('jrn'),
  tanggal: entry.tanggal.slice(0, 10),
  keterangan: `Komisi konsinyasi — ${mitraNama}`,
  debit: '2102',
  kredit: entry.metode === 'TUNAI' ? '1001' : '1002',
  nominal: nom,
  refId: entry.id,
  refType: 'komisi_konsinyasi',
})
```

**No new types. No new db arrays. No utils.ts change.**  
**Constraint:** COA 2102 harus sudah ada (Pre-1).

---

## Task E — Penerimaan Konsinyasi

### Tujuan
Mitra mengantar stok baru → kasir/admin catat penerimaan → `stok_titip` bertambah.

### New Types (tambah ke `packages/shared/src/types/index.ts`)
```typescript
export type StatusPenerimaanKonsinyasi = 'DRAFT' | 'SELESAI' | 'DIBATALKAN'

export interface PenerimaanKonsinyasiItem {
  produkId: string
  namaProduk: string
  jumlah: number
  hargaTitip?: number  // harga per unit dari mitra (opsional)
}

export interface PenerimaanKonsinyasi {
  id: string
  mitraId: string
  tanggal: string
  items: PenerimaanKonsinyasiItem[]
  catatanPenerimaan?: string
  dicatatOleh: string
  status: StatusPenerimaanKonsinyasi
}
```

### Modifikasi Type Produk
Tambahkan ke `interface Produk`:
```typescript
stok_ditarik?: number  // stok yang ditarik kembali oleh mitra
```

### New DB Array (tambah ke `packages/shared/src/mock/db.ts`)
```typescript
export const penerimaanKonsinyasi: PenerimaanKonsinyasi[] = [
  {
    id: 'pk-kon-001',
    mitraId: 'mitra-001',
    tanggal: '2026-03-15T09:00:00Z',
    items: [{ produkId: 'prod-008', namaProduk: 'Kue Tradisional', jumlah: 30 }],
    catatanPenerimaan: 'Titipan kue untuk minggu ke-3',
    dicatatOleh: 'staf-003',
    status: 'SELESAI',
  },
  {
    id: 'pk-kon-002',
    mitraId: 'mitra-002',
    tanggal: '2026-03-20T10:00:00Z',
    items: [
      { produkId: 'prod-015', namaProduk: 'Minuman Herbal A', jumlah: 24 },
      { produkId: 'prod-016', namaProduk: 'Minuman Herbal B', jumlah: 12 },
    ],
    dicatatOleh: 'staf-003',
    status: 'SELESAI',
  },
]
```

### New File: PenerimaanKonsinyasiModal.tsx
**Path:** `apps/panel/src/pages/commerce/konsinyasi/PenerimaanKonsinyasiModal.tsx`  
**Max 180 lines.**  
**UI:**
- Header: "Terima Stok Konsinyasi — {nama mitra}"
- Tabel item: nama produk | qty (input number) | harga titip (optional)
- Tombol + Tambah Item (dropdown produk dari mitra tersebut)
- Catatan penerimaan (textarea)
- Tombol "Simpan Penerimaan" → creates PenerimaanKonsinyasi + update `stok_titip` per item

**Logic saat Simpan:**
```
1. Buat PenerimaanKonsinyasi (status: 'SELESAI')
2. Untuk setiap item: produk.stok_titip += item.jumlah; produk.stok += item.jumlah
3. persistDb()
```

**Invariant stok_titip:** `stok_titip = stok awal titip + semua penerimaan - stok_terjual - stok_ditarik`

### Modifikasi MitraPage.tsx
- Tambahkan tombol "Terima Stok" per baris mitra → buka `PenerimaanKonsinyasiModal`
- Tambahkan tab/section "Riwayat Penerimaan" (filter dari `db.penerimaanKonsinyasi`)

### CommerceSidebar Update
```typescript
{ label: 'Penerimaan Stok', sub: 'penerimaan-konsinyasi' }
```
Route: section=`konsinyasi`, sub=`penerimaan-konsinyasi`

### utils.ts Update
Tambahkan `penerimaanKonsinyasi` ke `persistDb` dan `loadDb`.

---

## Task H+1 — Rekon Komisi Harian (Z-Read Trigger)

### Tujuan
Saat kasir menutup hari (Z-Read / Tutup Hari), sistem otomatis generate rekap komisi konsinyasi hari itu. Kepala Keuangan/BMT approve → komisi masuk antrian hutang mitra. Void lintas hari dihandle via `koreksiItems[]`.

### New Types (tambah ke `types/index.ts`)
```typescript
export type StatusRekonsKomisi = 'MENUNGGU_APPROVAL' | 'DISETUJUI' | 'DITOLAK'

export interface KoreksiKomisiItem {
  transaksiVoidId: string
  produkId: string
  jumlah: number
  komisiDikurangi: number
  tanggalVoid: string
}

export interface RekonsKomisiItem {
  transaksiId: string
  produkId: string
  namaProduk: string
  mitraId: string
  jumlah: number
  totalHarga: number
  komisi: number
}

export interface RekonsKomisiHarian {
  id: string
  outletId: string
  tanggal: string        // YYYY-MM-DD (hari yang direkon)
  items: RekonsKomisiItem[]
  koreksiItems: KoreksiKomisiItem[]  // void dari hari sebelumnya yang baru diproses
  totalKomisi: number
  status: StatusRekonsKomisi
  approvedBy?: string
  approvedAt?: string
  rejectedReason?: string
  createdAt: string
  shiftKasirId?: string  // FK ke shiftKasir
}
```

### Modifikasi Type TransaksiPOS
Tambahkan ke `interface TransaksiPOS`:
```typescript
koreksiDimasukkan?: boolean  // true = void ini sudah dimasukkan ke rekons hari berikutnya
```

### New DB Array
```typescript
export const rekonsKomisiHarian: RekonsKomisiHarian[] = [
  {
    id: 'rkh-001',
    outletId: 'outlet-001',
    tanggal: '2026-03-20',
    items: [
      { transaksiId: 'pos-xxx', produkId: 'prod-008', namaProduk: 'Kue Tradisional', mitraId: 'mitra-001', jumlah: 5, totalHarga: 75000, komisi: 22500 },
    ],
    koreksiItems: [],
    totalKomisi: 22500,
    status: 'DISETUJUI',
    approvedBy: 'staf-003',
    approvedAt: '2026-03-21T08:00:00Z',
    createdAt: '2026-03-20T21:00:00Z',
  },
  {
    id: 'rkh-002',
    outletId: 'outlet-001',
    tanggal: '2026-03-21',
    items: [
      { transaksiId: 'pos-yyy', produkId: 'prod-008', namaProduk: 'Kue Tradisional', mitraId: 'mitra-001', jumlah: 3, totalHarga: 45000, komisi: 13500 },
    ],
    koreksiItems: [],
    totalKomisi: 13500,
    status: 'MENUNGGU_APPROVAL',
    createdAt: '2026-03-21T21:30:00Z',
  },
]
```

### New File: KomisiHarianPage.tsx
**Path:** `apps/panel/src/pages/commerce/konsinyasi/KomisiHarianPage.tsx`  
**Max 380 lines.**

**UI Layout:**
- Header: "Rekon Komisi Harian" + filter tanggal + filter status
- Tabel rekons: tanggal | outlet | total komisi | total item | status badge | aksi
- Row expand: detail items + koreksiItems
- Action per row:
  - `MENUNGGU_APPROVAL`: tombol ✓ Setujui + ✗ Tolak (buka modal konfirmasi)
  - `DISETUJUI`: tombol "Bayar Komisi" → buka BayarKomisiModal
  - `DITOLAK`: label saja

**Logic Setujui:**
```
1. rekons.status = 'DISETUJUI', approvedBy, approvedAt
2. Untuk setiap item: mitra.totalHutangKomisi += item.komisi
3. Kurangi koreksiItems dari totalHutangKomisi (negatif)
4. Buat JurnalAkuntansi: debit 5012 (Beban Komisi Konsinyasi) → kredit 2102 (Hutang Komisi)
5. persistDb()
```

**COA tambahan:** `5012 Beban Komisi Konsinyasi` (Beban, saldoNormal: Debit)

### New File: BayarKomisiModal.tsx
**Path:** `apps/panel/src/pages/commerce/konsinyasi/BayarKomisiModal.tsx`  
**Max 130 lines.**

- Filter: tampilkan rekons DISETUJUI per mitra yang dipilih
- Tampilkan total hutang komisi mitra
- Input nominal bayar + metode (TUNAI/TRANSFER)
- Submit → buat `PembayaranKomisi` + jurnal (debit 2102 → kredit 1001/1002) + update totalHutangKomisi

### Modifikasi KasirPage.tsx — Z-Read / Tutup Hari
Tambahkan fungsi `generateRekonsKomisi(outletId, tanggal)`:
```
1. Ambil semua transaksiPOS hari ini yang status SELESAI (bukan VOID)
2. Filter items yang isConsignment
3. Group by mitraId, hitung totalKomisi per transaksi
4. Cari semua transaksi VOID hari ini yang status.koreksiDimasukkan != true
   → masukkan ke koreksiItems, tandai trx.koreksiDimasukkan = true
5. Hitung totalKomisi = sum(items) - sum(koreksiItems)
6. Buat RekonsKomisiHarian (status: MENUNGGU_APPROVAL)
7. persistDb()
```

Tombol "Tutup Hari" / Z-Read di KasirPage sudah ada — tambahkan call ke fungsi ini.

### Modifikasi HutangKomisiPage.tsx — Tampilkan antrian DISETUJUI
Tambahkan section/tab "Antrian Bayar" yang filter dari:
```
rekonsKomisiHarian.filter(r => r.status === 'DISETUJUI')
```
Group by mitra, tampilkan total komisi pending.

### CommerceSidebar Update
```typescript
{ label: 'Komisi Harian', sub: 'komisi-harian' }
```

### utils.ts Update
Tambahkan `rekonsKomisiHarian` ke `persistDb` dan `loadDb`.

---

## Task C — Template Produksi Harian

### Tujuan
Bakery/FC bisa simpan template "hari Senin bikin X loyang roti + Y adonan donat". Eksekusi 1 klik → batch produksi otomatis terbuat, stok bahan baku dikurangi.

### New Types
```typescript
export interface TemplateProduksiItem {
  resepId: string
  namaResep: string
  quantity: number       // berapa batch/loyang
}

export interface TemplateProduksiHarian {
  id: string
  nama: string           // e.g. "Template Senin Pagi"
  outletId: string
  items: TemplateProduksiItem[]
  isActive: boolean
  createdAt: string
  createdBy: string
}

export interface LogEksekusiTemplate {
  id: string
  templateId: string
  tanggal: string
  batchIdsCreated: string[]   // ID BatchProduksi yang dibuat
  executedBy: string
  executedAt: string
  notes?: string
}
```

### New DB Arrays
```typescript
export const templateProduksiHarian: TemplateProduksiHarian[] = [
  {
    id: 'tpl-001',
    nama: 'Template Weekday Pagi',
    outletId: 'outlet-001',
    items: [
      { resepId: 'resep-001', namaResep: 'Roti Coklat', quantity: 3 },
      { resepId: 'resep-002', namaResep: 'Donat Gula', quantity: 2 },
    ],
    isActive: true,
    createdAt: '2026-03-01T08:00:00Z',
    createdBy: 'staf-003',
  },
]

export const logEksekusiTemplate: LogEksekusiTemplate[] = []
```

### New File: TemplateProduksiPage.tsx
**Path:** `apps/panel/src/pages/commerce/produksi/TemplateProduksiPage.tsx`  
**Max 380 lines.**

**UI Layout:**
- Header: "Template Produksi Harian" + tombol "+ Buat Template"
- Grid kartu template (isActive filter)
- Per kartu: nama | outlet | daftar item ringkas | tombol "Jalankan Hari Ini" + Edit + Nonaktifkan
- Modal tambah/edit: form nama + outlet + item list (add/remove rows)

**Logic "Jalankan Hari Ini":**
```
1. Validasi: cek semua bahan baku cukup untuk semua item × quantity
2. Jika kurang: tampilkan warning per item (nama bahan, kurang berapa)
3. Jika cukup: konfirmasi modal
4. Eksekusi: for each item → buat BatchProduksi (SELESAI, qty = template.quantity × resep.yieldQty)
             → kurangi bahan baku (atomic, panggil commerceStore.jalankanBatch atau inline)
5. Buat LogEksekusiTemplate
6. Toast sukses: "Template dijalankan — X batch diproduksi"
```

### Modifikasi CommerceSidebar.tsx
Tambahkan di section Produksi:
```typescript
{ label: 'Template Produksi', sub: 'template-produksi' }
```

### Modifikasi BakeryProduksiPage.tsx
Tambahkan tombol "Dari Template" di header → redirect ke TemplateProduksiPage.

### utils.ts Update
Tambahkan `templateProduksiHarian, logEksekusiTemplate` ke `persistDb` dan `loadDb`.

---

## Task D — bahanBakuId on Produk

### Tujuan
Produk konsinyasi atau produk jadi yang dibeli dari supplier bisa di-link ke bahan baku di inventori. Saat penerimaan barang dari supplier → stok produk terkait otomatis bertambah. Saat retur → stok berkurang.

### Modifikasi Type Produk
Tambahkan ke `interface Produk`:
```typescript
bahanBakuId?: string   // FK ke BahanBaku.id — jika produk = bahan baku yang dijual
```

### Modifikasi PenerimaanFormPage.tsx
Setelah update `bahanBaku.stok`, cek:
```typescript
const linkedProduk = db.produk.find(p => p.bahanBakuId === item.bahanBakuId)
if (linkedProduk) {
  linkedProduk.stok += item.qtyDiterima
}
```

### Modifikasi ReturFormPage.tsx
Setelah update `bahanBaku.stok`, cek:
```typescript
const linkedProduk = db.produk.find(p => p.bahanBakuId === item.bahanBakuId)
if (linkedProduk) {
  linkedProduk.stok -= item.qty
}
```

### Modifikasi ProdukPage (atau form edit produk)
Tambahkan dropdown "Link ke Bahan Baku" (optional field).

**No new db arrays. No utils.ts change.**

---

## File Impact Summary

| File | Status | Task |
|------|--------|------|
| `packages/shared/src/mock/db.ts` | MODIFY | Pre-1 + E + H+1 + C |
| `packages/shared/src/lib/utils.ts` | MODIFY | E + H+1 + C (add arrays to persistDb/loadDb) |
| `packages/shared/src/types/index.ts` | MODIFY | E + H+1 + C + D |
| `apps/panel/src/pages/commerce/pos/KasirPage.tsx` | MODIFY | A + H+1 |
| `apps/panel/src/pages/commerce/konsinyasi/HutangKomisiPage.tsx` | MODIFY | B + H+1 |
| `apps/panel/src/pages/commerce/konsinyasi/MitraPage.tsx` | MODIFY | E |
| `apps/panel/src/pages/commerce/ConsistenceSidebar.tsx` | MODIFY | E + H+1 + C |
| `apps/panel/src/pages/commerce/produksi/BakeryProduksiPage.tsx` | MODIFY | C |
| `apps/panel/src/pages/procurement/PenerimaanFormPage.tsx` | MODIFY | D |
| `apps/panel/src/pages/procurement/ReturFormPage.tsx` | MODIFY | D |
| `apps/panel/src/pages/commerce/konsinyasi/PenerimaanKonsinyasiModal.tsx` | NEW | E |
| `apps/panel/src/pages/commerce/konsinyasi/KomisiHarianPage.tsx` | NEW | H+1 |
| `apps/panel/src/pages/commerce/konsinyasi/BayarKomisiModal.tsx` | NEW | H+1 |
| `apps/panel/src/pages/commerce/produksi/TemplateProduksiPage.tsx` | NEW | C |

---

## COA Changes (db.chartOfAccounts)

| Kode | Nama | Tipe | Saldo Normal |
|------|------|------|-------------|
| 2102 | Hutang Komisi Konsinyasi | Kewajiban | Kredit |
| 5012 | Beban Komisi Konsinyasi | Beban | Debit |

---

## Appendix: utils.ts Split (jika diperlukan)

Jika utils.ts melewati 400 baris setelah semua perubahan:

1. Buat `packages/shared/src/lib/persistDb.ts` — pindahkan `persistDb` dan `loadDb` ke sini
2. Di utils.ts — hapus persistDb/loadDb, tambahkan:
   ```typescript
   export { persistDb, loadDb } from './persistDb'
   ```
3. packages/shared/src/index.ts tidak perlu diubah (sudah export dari utils via `@shared/index`)
