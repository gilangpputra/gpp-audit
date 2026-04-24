# IMPLEMENTATION PLAN — Commerce Core, KDS & Procurement
# Hasil Audit Session 10 — April 2026
# Status: SIAP CODING

---

## Panduan Penggunaan File Ini

File ini adalah **prompt-ready implementation plan** dari audit komprehensif
Commerce Core, KDS, dan Procurement. Setiap batch sudah diformat mengikuti
Aturan #17/#18 CLAUDE.md (5 bagian wajib). Copy prompt batch yang diinginkan,
paste ke Claude Code, dan jalankan.

**Yang TIDAK dikerjakan di sini:**
- RBAC guard (COM-G5, PROC-G7) → defer ke Admin Config / D1 IAM
- WebSocket KDS realtime → defer ke Bobi (PATCH-11)
- AI/smart features → defer ke P4

---

## Ringkasan Eksekutif

| Metric | Angka |
|--------|-------|
| Total gap aktif | 48 |
| Gap yang dikerjakan | 46 (−2 RBAC defer) |
| Tier 1 — Kritis | 14 gap actionable |
| Tier 2 — Minor | 28 gap |
| Tier 3 — Nice-to-have | 4 gap |
| Array baru di db.ts | 5 array |
| Type changes saja | 8 interface |
| Dependency modul eksternal | Finance (G38), MasterSantri (G20, G33) |

---

## Peta DB Changes

### Array Baru (wajib 3 tempat: db.ts array + `export const db` + persistDb/loadDb)

| Array | Dipakai oleh | Batch |
|-------|-------------|-------|
| `modifierProduk` | POS KasirPage + TampilanKokiPage | D |
| `templateOrderFavorit` | KasirPage | E |
| `ratingSupplier` | SupplierPage + ProcurementDashboard | B |
| `qualityCheckPenerimaan` | PenerimaanFormPage | B |
| `notaKredit` | ReturFormPage + Finance JurnalManual | G (G38) |

### Type Changes (extend interface yang ada)

| Interface | Field Baru | Batch |
|-----------|-----------|-------|
| `BahanBaku` | `reorderPoint?: number`, `satuanPembelian?: string` | B |
| `Supplier` | `ratingRataRata?: number`, `totalTransaksi?: number` | B |
| `PenerimaanBarangItem` | `qcStatus?: 'LULUS'|'GAGAL'|'PENDING'`, `catatanQC?: string` | B |
| `StasiunDapur` | `kategoriProdukIds?: string[]` | D |
| `TransaksiPOS` / `ItemTransaksi` | `modifiers?: CartItemModifier[]` | D |
| `Produk` | `favoritCount?: number`, `lastOrdered?: string` | E |
| `OrderKDS` | `stasiunId?: string` | D |
| `ResepProduksi` | `targetHPP?: number` | C |

---

## Urutan Eksekusi yang Disarankan

```
BATCH A → BATCH B → BATCH D → BATCH E → BATCH C
    ↓
BATCH F (paralel, semua ≤1 jam each)
    ↓
BATCH G → BATCH H
```

Rationale:
- A dulu karena fixes UX kritis yang sudah ada di CLAUDE.md (POS-01)
- B sebelum D karena modifier butuh type PenerimaanBarangItem selesai dulu
- C setelah B karena laporan HPP butuh ResepProduksi.targetHPP
- F bisa paralel karena semua independent UI tweaks
- G setelah F karena beberapa fitur G butuh sub-modul dari F sebagai scaffold

---

---

# BATCH A — UX Critical Fixes
## Tier 1 · Tidak butuh DB change · Estimasi: ~6 jam

### Gap yang Dikerjakan

| ID | Masalah | File Target |
|----|---------|------------|
| G02 | Feedback sistem kosong: tidak ada loading state, tidak ada toast sukses/gagal | KasirPage, seluruh Commerce |
| G09 | POS-01 (CLAUDE.md): Error handling pakai native `alert()` — mengganggu kecepatan kasir | KasirPage.tsx |
| G10 | Void button tanpa konfirmasi di RiwayatTransaksiPage | RiwayatTransaksiPage.tsx |
| G11 | Tidak ada keyboard shortcut di POS — kasir harus klik setiap saat | KasirPage.tsx |
| G16 | Produksi BakeryProduksiPage tidak validasi stok realtime sebelum konfirmasi batch | BakeryProduksiPage.tsx |

### PROMPT BATCH A

---

#### BAGIAN 1 — Konteks & Posisi

Kerjakan Batch A dari IMPLEMENTATION_PLAN_COMMERCE_KDS_PROCUREMENT.md.
Ini adalah UX critical fixes untuk modul Commerce Core + POS.
Sudah ada refactor KasirPage (file PosVoidModal, PosReceiptView, dll sudah ada).
Issue POS-01 dari CLAUDE.md masih aktif: `alert()` di KasirPage belum diganti toast.

Tidak ada fitur baru — semua ini adalah perbaikan kualitas existing flow.

---

#### BAGIAN 2 — Baca Dulu (Wajib)

Selalu baca:
- CLAUDE.md
- packages/shared/src/types/index.ts
- packages/shared/src/mock/db.ts
- apps/panel/src/App.tsx

File yang akan DIMODIFIKASI:
- apps/panel/src/pages/commerce/pos/KasirPage.tsx
- apps/panel/src/pages/commerce/pos/RiwayatTransaksiPage.tsx
- apps/panel/src/pages/commerce/produksi/BakeryProduksiPage.tsx
- apps/panel/src/pages/commerce/pos/PosVoidModal.tsx (baca dulu, mungkin tidak perlu diubah)

---

#### BAGIAN 3 — Spesifikasi

**G09 + G02 — Replace `alert()` dengan toast inline di KasirPage:**

3a. UI: Tambah komponen toast minimal di dalam KasirPage (bukan library eksternal).
Toast muncul di pojok kanan atas area kasir, auto-dismiss 3 detik.
Warna: hijau (sukses), merah (error), kuning (warning).

3b. Happy Path:
- Kasir klik "Bayar" → proses berhasil → toast hijau "Transaksi berhasil #[nomorUrut]" muncul 3 detik
- Kasir klik produk yang stoknya 0 → toast merah "Stok habis" (sebelumnya: `alert("Stok habis")`)
- Kasir coba proses tanpa memilih outlet → toast kuning "Pilih outlet terlebih dahulu"

3c. Edge Cases:
- Toast berikutnya muncul sebelum sebelumnya dismiss → stack vertically, max 3
- Mobile: toast di bawah layar (bottom-center), tidak menutupi produk grid

3d. Relasi: Tidak ada perubahan ke store atau db. Pure UI.

3e. Seed Data: Tidak ada perubahan.

3f. Types: Tidak ada type baru.

---

**G11 — Keyboard Shortcut POS:**

3a. UI: Tambah `useEffect` + `window.addEventListener('keydown')` di KasirPage.
Tampilkan badge shortcut kecil di pojok tombol (hanya visible ketika tidak ada modal terbuka).

Shortcut mapping:
- `F1` → fokus ke search produk
- `F2` → proses bayar (sama dengan klik tombol Bayar)
- `Enter` (ketika ada item di keranjang, tidak ada input focus) → proses bayar
- `Escape` → tutup modal yang sedang terbuka
- `Delete` / `Backspace` (ketika item dipilih) → hapus item dari keranjang
- `+` / `-` → increment/decrement qty item yang dipilih

3b. Happy Path:
- Kasir tekan `F1` → cursor langsung ke search box produk
- Kasir tekan `F2` atau `Enter` → sama dengan klik tombol Bayar
- Kasir tekan `Escape` → modal pembayaran/void tertutup

3c. Edge Cases:
- Keyboard shortcut disable saat modal konfirmasi void terbuka (kecuali Escape)
- Shortcut tidak aktif saat user sedang ketik di input field apapun
- `F1`/`F2` tidak konflik dengan browser shortcut (test di Chrome/Firefox)

3d. Relasi: Tidak ada perubahan ke store/db. Pure UI.

---

**G10 — Konfirmasi destruktif void di RiwayatTransaksiPage:**

3a. UI: Cek apakah RiwayatTransaksiPage sudah pakai PosVoidModal. Jika belum,
tambahkan modal konfirmasi sebelum void. Jika sudah ada PosVoidModal tapi
dipanggil tanpa state yang benar, perbaiki pemanggilan.

Pastikan tombol "Void" di RiwayatTransaksiPage:
1. Disabled jika transaksi sudah `status === 'DIBATALKAN'`
2. Buka PosVoidModal dengan data trx yang benar
3. Setelah confirm → update `db.transaksiPOS[].status = 'DIBATALKAN'` + tambah `alasanVoid`

3b. Happy Path:
- Kasir klik void di baris transaksi → PosVoidModal terbuka dengan detail trx
- Kasir pilih alasan → klik konfirmasi → status berubah DIBATALKAN
- Baris di tabel update tampil badge VOID + strikethrough total

3c. Edge Cases:
- Transaksi WALLET: modal menampilkan info "saldo dikembalikan"
- Double void tidak mungkin karena tombol disabled jika sudah DIBATALKAN

---

**G16 — Validasi stok realtime sebelum batch produksi:**

3a. UI: Di BakeryProduksiPage, saat user input jumlah batch dan sebelum konfirmasi,
tampilkan tabel validasi stok komponen:

```
Komponen    | Dibutuhkan | Stok Ada | Status
Tepung      | 5 kg       | 3 kg     | ❌ Kurang 2 kg
Telur       | 20 butir   | 50 butir | ✅ Cukup
```

Tombol "Konfirmasi Produksi" disabled jika ada komponen yang tidak cukup.

3b. Happy Path:
- User isi qty batch → sistem hitung kebutuhan per komponen dari `resepProduksi`
- Cek `db.bahanBaku[].stokSaatIni` vs kebutuhan
- Semua hijau → tombol konfirmasi aktif
- Ada yang merah → tombol disabled + pesan "Stok tidak mencukupi"

3c. Edge Cases:
- ResepProduksi tidak punya komponen → warning "Resep belum lengkap, tidak bisa validasi"
- Stok = 0 → tampil "Habis" bukan nilai negatif

---

#### BAGIAN 4 — Update File Terkait

Setelah selesai, verifikasi:
- Tidak ada `alert(`, `confirm(`, `prompt(` tersisa di semua file yang disentuh
- apps/panel/src/pages/commerce/pos/KasirPage.tsx — toast implementation
- apps/panel/src/pages/commerce/pos/RiwayatTransaksiPage.tsx — void modal integration
- apps/panel/src/pages/commerce/produksi/BakeryProduksiPage.tsx — stok validation

Tidak ada perubahan ke App.tsx, PanelLayout.tsx, types, db.

---

#### BAGIAN 5 — Constraints

- Max 400 baris per file — jika KasirPage sudah mendekati 400 baris, pecah komponen toast ke file terpisah
- 0 TypeScript error sebelum selesai
- JANGAN gunakan library eksternal toast (react-hot-toast, sonner, dll)
- JANGAN ubah struktur PosVoidModal yang sudah ada
- JANGAN ubah fitur yang sudah berfungsi di KasirPage
- Toast component: buat sederhana, pure React state, tidak perlu context/store

---

---

# BATCH B — Smart Procurement
## Tier 1 · Type changes + 2 array baru · Estimasi: ~9 jam

### Gap yang Dikerjakan

| ID | Masalah | File Target |
|----|---------|------------|
| G06 | BahanBaku tidak punya reorderPoint — tidak ada alert stok menipis otomatis | BahanBakuPage + types + db |
| G07 | Supplier tidak ada rating/evaluasi — pilih supplier berdasarkan price saja | SupplierPage + ProcurementDashboard |
| G08 | Penerimaan barang tanpa QC — semua langsung SELESAI tanpa quality check | PenerimaanFormPage + types + db |
| G14 | Laporan aging PO tidak ada — tidak tahu PO mana yang overdue | buat ProcurementLaporanPage.tsx baru |

### PROMPT BATCH B

---

#### BAGIAN 1 — Konteks & Posisi

Kerjakan Batch B dari IMPLEMENTATION_PLAN_COMMERCE_KDS_PROCUREMENT.md.
Ini adalah peningkatan modul Procurement dengan data intelligence features.

Procurement sudah selesai Batch 1+2 (Supplier, PR, PO, Penerimaan, Retur, Hutang, Pembayaran).
Yang akan dikerjakan adalah extend existing pages + tambah 2 array baru + 2 laporan.

Lesson dari sesi audit: procurement saat ini adalah "recording system" — hanya mencatat,
tidak membantu keputusan. Batch B mengubahnya menjadi "decision support system" ringan.

---

#### BAGIAN 2 — Baca Dulu (Wajib)

Selalu baca:
- CLAUDE.md
- packages/shared/src/types/index.ts (terutama interface Supplier, BahanBaku, PenerimaanBarangItem)
- packages/shared/src/mock/db.ts (terutama array supplier, bahanBaku, penerimaanBarang)
- apps/panel/src/App.tsx
- apps/panel/src/layouts/PanelLayout.tsx

File yang akan DIMODIFIKASI:
- packages/shared/src/types/index.ts — extend 3 interface
- packages/shared/src/mock/db.ts — tambah 2 array baru + update seed existing
- packages/shared/src/lib/utils.ts — tambah 2 entry di persistDb/loadDb
- apps/panel/src/pages/procurement/SupplierPage.tsx
- apps/panel/src/pages/procurement/PenerimaanFormPage.tsx
- apps/panel/src/pages/procurement/ProcurementDashboardPage.tsx

File yang akan DIBUAT BARU:
- apps/panel/src/pages/procurement/LaporanProcurementPage.tsx

---

#### BAGIAN 3 — Spesifikasi

**G06 — Reorder Point di BahanBaku:**

3f. Type change di `BahanBaku`:
```typescript
interface BahanBaku {
  // ... existing fields ...
  reorderPoint?: number        // qty minimum sebelum alert stok menipis
  satuanPembelian?: string     // "karung", "dus", "kg" — berbeda dari satuanPakai
  leadTimeDays?: number        // estimasi hari dari order ke terima barang
}
```

3a. UI di BahanBakuPage:
- Kolom baru "Min. Stok" di tabel (tampilkan reorderPoint jika ada)
- Badge merah "PERLU PO" di baris jika `stokSaatIni <= reorderPoint`
- Tab baru "Perlu Reorder" di atas tabel — filter bahan baku yang butuh reorder
- Di modal tambah/edit bahan baku: tambah field reorderPoint + leadTimeDays

3b. Happy Path:
- Admin isi reorderPoint = 10 kg untuk Tepung Terigu (stok 3 kg)
- Baris tepung terigu muncul badge "PERLU PO"
- Tab "Perlu Reorder" menampilkan 1 item

3e. Seed Data:
- Update `db.bahanBaku` — tambah `reorderPoint` ke 4-5 item:
  - Tepung Terigu: reorderPoint 10, leadTimeDays 2
  - Ayam: reorderPoint 5, leadTimeDays 1
  - Telur: reorderPoint 30, leadTimeDays 1
  - Gula: reorderPoint 5, leadTimeDays 3
  - Mentega: reorderPoint 3, leadTimeDays 3

---

**G07 — Supplier Rating:**

3f. Type change di `Supplier`:
```typescript
interface Supplier {
  // ... existing fields ...
  ratingRataRata?: number    // 1.0 - 5.0, dihitung dari ratingSupplier[]
  totalTransaksi?: number    // jumlah PO selesai, dihitung otomatis
  catatanInternal?: string   // catatan internal tim procurement
}
```

3f. Array baru `RatingSupplier`:
```typescript
interface RatingSupplier {
  id: string
  supplier_id: string
  po_id: string           // referensi PO yang dinilai
  tanggal: string
  nilaiKetepatan: number   // 1-5: ketepatan waktu kirim
  nilaiKualitas: number    // 1-5: kualitas barang
  nilaiHarga: number       // 1-5: harga kompetitif
  catatan?: string
  dinilaiOleh: string      // staf_id
}
```

3a. UI di SupplierPage:
- Kolom "Rating" di tabel supplier (bintang visual 1-5, atau angka)
- Tombol "Beri Rating" di panel detail supplier — muncul setelah ada PO yang selesai
- Badge "Top Supplier" (bintang emas) jika rating >= 4.5
- Tab baru "Top Supplier" di dashboard procurement

3e. Seed Data di `db.ratingSupplier` (3 record):
```
rs-001: supplier-001, po-001, nilaiKetepatan:4, nilaiKualitas:5, nilaiHarga:3
rs-002: supplier-001, po-001, dinilai staf berbeda
rs-003: supplier-002, po-002, nilaiKetepatan:3, nilaiKualitas:4, nilaiHarga:4
```

---

**G08 — Quality Check Penerimaan:**

3f. Type change di `PenerimaanBarangItem`:
```typescript
interface PenerimaanBarangItem {
  // ... existing fields ...
  qcStatus?: 'LULUS' | 'GAGAL' | 'SEBAGIAN' | 'PENDING'
  qtyDiterima?: number      // bisa lebih kecil dari qtyDipesan
  qtyDitolak?: number       // barang ditolak karena QC gagal
  catatanQC?: string
}
```

3a. UI di PenerimaanFormPage:
- Per item, tambahkan field QC inline:
  - Input "Qty Diterima" (default = qtyDipesan)
  - Input "Qty Ditolak" (default = 0)
  - Dropdown status QC: LULUS / SEBAGIAN / GAGAL
  - Textarea catatan QC (opsional)
- Jika ada item QC GAGAL → tampilkan banner kuning "Ada barang ditolak — pertimbangkan Retur"
- Tombol shortcut "Buat Retur dari QC Gagal" → pre-fill ReturFormPage

3b. Happy Path:
- Staf terima barang, isi qty diterima 8 dari 10 yang dipesan
- Status otomatis menjadi SEBAGIAN
- Banner muncul, staf klik "Buat Retur" → ReturFormPage terbuka dengan qty 2

3c. Edge Cases:
- Semua item GAGAL → warning "Pertimbangkan tolak seluruh penerimaan"
- qtyDiterima > qtyDipesan → validasi error "Tidak boleh melebihi qty PO"

---

**G14 — Laporan Procurement:**

File baru: `apps/panel/src/pages/procurement/LaporanProcurementPage.tsx`

3a. UI: Halaman laporan dengan 3 tab:

**Tab 1 — Aging PO:**
Tabel PO yang belum diterima lengkap, dikelompokkan:
- 0-7 hari sejak tanggal_po: abu-abu
- 8-14 hari: kuning (terlambat)
- >14 hari: merah (sangat terlambat)
Kolom: No PO, Supplier, Total Nilai, Tanggal PO, Hari Berlalu, Status

**Tab 2 — Analisis Supplier:**
Tabel per supplier: total PO, total nilai, rata-rata rating, persentase tepat waktu
Sortable by semua kolom.

**Tab 3 — Trend Pengadaan:**
Bar chart CSS sederhana: total nilai PO per bulan (6 bulan terakhir)
Breakdown by kategori barang (jika ada data cukup)

3e. Tidak ada seed data baru — semua dari db.purchaseOrder + db.supplier existing.

---

#### BAGIAN 4 — Update File Terkait

- packages/shared/src/types/index.ts — tambah `RatingSupplier` interface, extend `BahanBaku`, `Supplier`, `PenerimaanBarangItem`
- packages/shared/src/mock/db.ts — tambah `ratingSupplier` array, update seed `bahanBaku`, tambah `ratingSupplier` ke `export const db = {}`
- packages/shared/src/lib/utils.ts — tambah `ratingSupplier` ke persistDb + loadDb
- apps/panel/src/pages/procurement/ProcurementLayout.tsx — tambah NavLink "Laporan" → `/procurement/laporan`
- apps/panel/src/App.tsx — tambah route `<Route path="/procurement/laporan" element={<LaporanProcurementPage />} />`
- apps/panel/src/layouts/PanelLayout.tsx — jika procurement sub-nav belum ada "Laporan", tambahkan

---

#### BAGIAN 5 — Constraints

- Max 400 baris per file
- 0 TypeScript error
- persistDb() setelah setiap mutasi ratingSupplier
- Array `ratingSupplier` wajib masuk 3 tempat (db.ts + export const db + persistDb/loadDb)
- JANGAN ubah alur PR → PO → Penerimaan yang sudah berfungsi
- QC tidak memblokir proses penerimaan — opsional, tidak wajib diisi
- Rating supplier tidak mengubah data Supplier di db langsung — hitung dari `db.ratingSupplier` realtime

---

---

# BATCH C — Laporan Commerce
## Tier 1 · Sub-modul missing · No DB change · Estimasi: ~10 jam

### Gap yang Dikerjakan

| ID | Masalah | File Target |
|----|---------|------------|
| G12 | Tidak ada laporan HPP vs harga jual per produk — margin tidak diketahui | buat LaporanMarginPage.tsx |
| G13 | Dashboard KDS hanya angka statis — tidak ada tren per stasiun | update DashboardHarianPage.tsx |
| G15 | Waste analysis tidak ada laporan konsolidasi | buat LaporanWastePage.tsx |
| G17 | Konsinyasi tidak ada laporan bagi hasil konsolidasi per periode | buat LaporanKonsinyasiPage.tsx |

### PROMPT BATCH C

---

#### BAGIAN 1 — Konteks & Posisi

Kerjakan Batch C dari IMPLEMENTATION_PLAN_COMMERCE_KDS_PROCUREMENT.md.
Ini adalah halaman laporan baru untuk Commerce + KDS — semua dari data existing di db.
Tidak ada array baru, tidak ada type baru. Pure agregasi dari data yang sudah ada.

Commerce sudah punya LaporanPenjualanPage, ProdukTerlarisPage di laporan section.
Batch C menambah 3 halaman baru di Commerce sidebar section "laporan" +
1 improvement di KDS DashboardHarianPage.

---

#### BAGIAN 2 — Baca Dulu (Wajib)

Selalu baca:
- CLAUDE.md
- packages/shared/src/types/index.ts (Produk, ResepProduksi, BahanBaku, WasteLogProduksi, KonsinyasiMitra)
- packages/shared/src/mock/db.ts
- apps/panel/src/App.tsx
- apps/panel/src/pages/commerce/CommerceSidebar.tsx

File yang akan DIMODIFIKASI:
- apps/panel/src/pages/commerce/CommerceSidebar.tsx — tambah sub-menu laporan baru
- apps/panel/src/pages/commerce/DashboardCommerceTab.tsx — tambah margin summary card
- apps/panel/src/pages/kds/laporan/DashboardHarianPage.tsx — tambah per-stasiun breakdown
- apps/panel/src/App.tsx — tambah route baru

File yang akan DIBUAT BARU:
- apps/panel/src/pages/commerce/laporan/LaporanMarginPage.tsx
- apps/panel/src/pages/commerce/laporan/LaporanWastePage.tsx
- apps/panel/src/pages/commerce/laporan/LaporanKonsinyasiPage.tsx

---

#### BAGIAN 3 — Spesifikasi

**G12 — Laporan Margin (HPP vs Harga Jual):**

3a. Layout: 3 section:
1. Summary cards: Total Produk Dianalisis, Margin Rata-rata %, Produk Margin Terbaik, Produk Margin Buruk (<20%)
2. Tabel per produk:
   - Nama Produk | Harga Jual | HPP (dari resepProduksi) | Margin Rp | Margin % | Status
   - Status badge: BAIK (>40%), CUKUP (20-40%), BURUK (<20%), TANPA_RESEP
   - Sortable by Margin %
3. Chart: 10 produk dengan margin tertinggi vs terendah (bar chart CSS)

3b. Logic HPP:
```
HPP per produk = sum(komponen.gramasi/1000 * bahanBaku.hargaBeli)
Margin % = (hargaJual - HPP) / hargaJual * 100
```
Jika produk tidak punya resepProduksi → badge "Tanpa Resep" + HPP = 0

3d. Cross-domain: baca `db.resepProduksi` + `db.bahanBaku` + `db.produk` langsung di komponen (Aturan #2). Tidak import commerceStore.

---

**G15 — Laporan Waste:**

3a. Layout: 4 section:
1. Summary: Total Waste (qty + nilai Rp), Waste Rate % (waste/produksi total), PENDING review, bulan ini vs bulan lalu
2. Filter: periode (bulan), status (PENDING/APPROVED/REJECTED), tipe waste
3. Tabel: Tanggal | Produk/Bahan | Qty | Nilai Rp | Tipe | Status | Disetujui oleh
4. Trend chart: waste per minggu 4 minggu terakhir

3b. Data sources: `db.wasteLogProduksi` (waste produksi) + jika ada `db.mutasiBahanBaku` dengan tipe WASTE.

---

**G17 — Laporan Konsinyasi:**

3a. Layout: 2 tab:
Tab 1 — Per Mitra:
- Tabel: Nama Mitra | Produk Titipan | Total Terjual | Komisi (Rp) | Status Pembayaran
- Filter: periode + mitra
- Tombol "Generate Tagihan Komisi" (simulasi — update status db.konsinyasi)

Tab 2 — Trend Bagi Hasil:
- Bar chart CSS: komisi per mitra per bulan 3 bulan terakhir

3b. Data sources: `db.konsinyasi` + `db.produk` + `db.transaksiPOS` (items dengan `isConsignment: true`).

---

**G13 — KDS Dashboard per Stasiun:**

3a. Update DashboardHarianPage: Setelah summary cards, tambahkan:
- Tabel "Performa Per Stasiun":
  Stasiun | Order Masuk | Selesai | Avg Waktu (menit) | Status
- Hitung dari `db.orderKDS` + `db.stasiunDapur`
- Highlight stasiun yang avg waktu > 20 menit (kuning) atau > 30 menit (merah)

---

#### BAGIAN 4 — Update File Terkait

- apps/panel/src/App.tsx — tambah 3 route:
  `/commerce/laporan/margin`, `/commerce/laporan/waste`, `/commerce/laporan/konsinyasi`
- apps/panel/src/pages/commerce/CommerceSidebar.tsx — tambah 3 sub-menu di section laporan
- Tidak ada perubahan ke types, db, utils

---

#### BAGIAN 5 — Constraints

- Max 400 baris per file
- 0 TypeScript error
- Semua perhitungan HPP dan margin dilakukan di komponen langsung, bukan di store
- Chart harus pure CSS (no library) — konsisten dengan pattern existing di codebase
- JANGAN ubah laporan yang sudah ada (PenjualanPage, ProdukTerlarisPage)
- Jika data waste kosong / konsinyasi kosong → tampilkan empty state yang informatif, bukan error

---

---

# BATCH D — KDS Per-Station Routing + Item Modifiers
## Tier 1 · Type changes + 1 array baru · Estimasi: ~8 jam

### Gap yang Dikerjakan

| ID | Masalah | File Target |
|----|---------|------------|
| G03 | Per-station routing: TampilanKoki tampilkan semua order tanpa filter stasiun (PATCH-01) | TampilanKokiPage.tsx + kdsStore + types |
| G04 | Item modifiers tidak ada: tidak bisa catat "pedas extra", "tanpa bawang" (PATCH-04) | KasirPage + TampilanKokiPage + types + db |
| G03b | KDS audio alert config tersimpan tapi tidak diimplementasikan (PATCH-02) | TampilanKokiPage.tsx |

### PROMPT BATCH D

---

#### BAGIAN 1 — Konteks & Posisi

Kerjakan Batch D dari IMPLEMENTATION_PLAN_COMMERCE_KDS_PROCUREMENT.md.
Ini adalah implementasi PATCH-01, PATCH-02, dan PATCH-04 dari PATCH_LIST.md.

KDS sudah selesai Batch 1+2 (semua halaman ada). Yang perlu diperbaiki:
1. TampilanKokiPage tidak filter per stasiunDapurId (PATCH-01) — hanya 10-15 baris fix
2. Audio alert sudah ada config tapi tidak jalan (PATCH-02) — Web Audio API
3. Item modifiers belum ada sama sekali (PATCH-04) — butuh array baru + UI changes

Perhatian: PATCH-04 (item modifiers) menyentuh 2 domain sekaligus:
- POS KasirPage: kasir input modifier per item saat order
- KDS TampilanKokiPage: koki lihat modifier per item di kartu order

---

#### BAGIAN 2 — Baca Dulu (Wajib)

Selalu baca:
- CLAUDE.md
- packages/shared/src/types/index.ts (StasiunDapur, OrderKDS, ItemOrderKDS, TransaksiPOS, ItemTransaksi, KonfigurasiKDS)
- packages/shared/src/mock/db.ts
- apps/panel/src/App.tsx
- apps/panel/src/store/kdsStore.ts
- apps/panel/src/store/commerceStore.ts

File yang akan DIMODIFIKASI:
- packages/shared/src/types/index.ts — extend StasiunDapur, ItemTransaksi, ItemOrderKDS + tambah ModifierProduk interface
- packages/shared/src/mock/db.ts — tambah `modifierProduk` array + update seed stasiunDapur
- packages/shared/src/lib/utils.ts — tambah `modifierProduk` ke persistDb/loadDb
- apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx — stasiun selector + modifier display + audio
- apps/panel/src/pages/commerce/pos/KasirPage.tsx — modifier input per item (atau PosQtyModal jika ada)

---

#### BAGIAN 3 — Spesifikasi

**G03 — Per-Station Routing (PATCH-01):**

3f. Type change di `StasiunDapur`:
```typescript
interface StasiunDapur {
  // ... existing fields ...
  kategoriProdukIds?: string[]   // produk yang dirouting ke stasiun ini
  // (opsional — jika kosong, semua produk masuk ke stasiun ini)
}
```

3a. UI di TampilanKokiPage:
- Chip selector di bagian atas: "Semua Stasiun" | "Produksi" | "Packing" (dari db.stasiunDapur yang isAktif)
- Default: stasiun pertama yang aktif (tersimpan di localStorage key `kds_selected_stasiunId`)
- Filter `db.orderKDS` by: order yang punya `stasiunId === selectedStasiun.id` (jika orderKDS sudah punya stasiunId) ATAU semua order jika "Semua Stasiun" dipilih
- Tambah count badge per chip: "Produksi (3)" "Packing (1)"

3b. Happy Path:
- Koki Stasiun Produksi pilih chip "Produksi" → hanya lihat order yang dirouting ke sana
- Auto-refresh 10 detik tetap berjalan

3c. Edge Cases:
- `order.stasiunId` belum ada (null) → muncul di "Semua Stasiun" saja
- Stasiun nonaktif → tidak muncul di chip, tapi order-nya masih bisa lihat dari "Semua"

---

**G03b — Audio Alert (PATCH-02):**

3a. Implementasi Web Audio API di TampilanKokiPage:
```typescript
// Buat beep menggunakan AudioContext — tidak butuh file audio
function playBeep(type: 'new_order' | 'urgent') {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.type = 'sine'
  osc.frequency.value = type === 'urgent' ? 880 : 440
  gain.gain.setValueAtTime(0.3, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + 0.5)
}
```

Trigger:
- Order PENDING baru masuk (deteksi via count change di polling interval) → `playBeep('new_order')` jika `konfigurasi.notifikasiSuara === true`
- Order PENDING sudah >15 menit → `playBeep('urgent')` setiap 2 menit

3c. Edge Cases:
- Browser block autoplay audio → minta user klik tombol "Aktifkan Suara" sekali (kemudian tersimpan)
- `notifikasiSuara === false` di konfigurasi → tidak ada suara sama sekali

---

**G04 — Item Modifiers (PATCH-04):**

3f. Type baru `ModifierProduk`:
```typescript
interface ModifierProduk {
  id: string
  nama: string               // "Level Pedas", "Tambahan Topping"
  tipe: 'PILIHAN' | 'TEKS_BEBAS'
  opsi?: string[]            // ["Tidak Pedas", "Sedang", "Extra Pedas"]
  wajib: boolean
  produkIds?: string[]       // kosong = berlaku untuk semua produk
}
```

3f. Type change di `ItemTransaksi`:
```typescript
interface ItemTransaksi {
  // ... existing fields ...
  modifiers?: { modifierId: string; nilai: string }[]
  catatanItem?: string       // free text catatan dari kasir
}
```

3f. Type change di `ItemOrderKDS`:
```typescript
interface ItemOrderKDS {
  // ... existing fields ...
  modifiers?: { nama: string; nilai: string }[]
  catatanItem?: string
}
```

3a. UI di KasirPage / PosQtyModal (baca PosQtyModal.tsx dulu — kemungkinan sudah ada tempat untuk ini):
- Di saat kasir adjust qty (modal atau inline), tampilkan modifier yang relevan untuk produk tersebut
- Untuk `PILIHAN`: radio button atau chip select
- Untuk `TEKS_BEBAS`: input teks kecil
- Modifier `wajib: true` → highlight merah jika belum dipilih, tidak bisa add ke cart

3a. UI di TampilanKokiPage:
- Per item di kartu order, tampilkan modifier dengan tag kecil:
  `[Extra Pedas] [Tanpa Bawang]`
- Catatan item tampil italic di bawah nama produk

3e. Seed Data `db.modifierProduk` (3 record):
```
mod-001: "Level Pedas" PILIHAN ["Tidak Pedas","Sedang","Extra Pedas"] wajib:false produkIds:[] (semua)
mod-002: "Tambahan Topping" PILIHAN ["Keju","Saus BBQ","Extra Daging"] wajib:false produkIds:[prod-001,prod-002]
mod-003: "Catatan Khusus" TEKS_BEBAS wajib:false produkIds:[]
```

---

#### BAGIAN 4 — Update File Terkait

- packages/shared/src/types/index.ts — tambah `ModifierProduk`, extend `ItemTransaksi`, `ItemOrderKDS`, `StasiunDapur`
- packages/shared/src/mock/db.ts — tambah `modifierProduk` array (3 record) + update `export const db = {}` + seed data
- packages/shared/src/lib/utils.ts — tambah `modifierProduk` ke persistDb + loadDb
- Tidak ada perubahan App.tsx atau PanelLayout (halaman tidak berubah, hanya enhancement)

---

#### BAGIAN 5 — Constraints

- Max 400 baris per file
- 0 TypeScript error
- `modifierProduk` array wajib masuk 3 tempat (Aturan #20)
- Web Audio API: gunakan feature detection, jangan crash jika browser tidak support
- PATCH-04: modifier di KasirPage hanya tampil jika `db.modifierProduk.length > 0` — backward compatible
- JANGAN ubah alur `kirimOrderPOSkeKDS` yang sudah idempoten
- Modifier tidak wajib diisi — existing transaksi tanpa modifier tetap valid

---

---

# BATCH E — POS Efficiency Features
## Tier 1 · Type change + 1 array baru · Estimasi: ~6 jam

### Gap yang Dikerjakan

| ID | Masalah | File Target |
|----|---------|------------|
| G01 | Quick-pay shortcuts tidak ada — kasir harus klik/search setiap saat | KasirPage, PosProdukGrid, db |
| G01b | Favorit produk tidak ada — tidak bisa pin produk yang sering dipesan | db.produk + KasirPage |
| G01c | Barcode scan support belum optimal — tidak ada input mode khusus barcode | KasirPage |

### PROMPT BATCH E

---

#### BAGIAN 1 — Konteks & Posisi

Kerjakan Batch E dari IMPLEMENTATION_PLAN_COMMERCE_KDS_PROCUREMENT.md.
Ini adalah efficiency improvements untuk KasirPage POS.

POS sudah berfungsi end-to-end. Yang ditambahkan adalah UX shortcuts
untuk kasir yang sudah terbiasa — sesuai Nielsen H7 (Flexibility & Efficiency)
dan benchmark Square POS + Toast POS.

---

#### BAGIAN 2 — Baca Dulu (Wajib)

Selalu baca:
- CLAUDE.md
- packages/shared/src/types/index.ts (Produk, TransaksiPOS)
- packages/shared/src/mock/db.ts
- apps/panel/src/App.tsx
- apps/panel/src/pages/commerce/pos/KasirPage.tsx
- apps/panel/src/pages/commerce/pos/PosProdukGrid.tsx

File yang akan DIMODIFIKASI:
- packages/shared/src/types/index.ts — extend `Produk`
- packages/shared/src/mock/db.ts — tambah `templateOrderFavorit` array
- packages/shared/src/lib/utils.ts — tambah ke persistDb/loadDb
- apps/panel/src/pages/commerce/pos/KasirPage.tsx
- apps/panel/src/pages/commerce/pos/PosProdukGrid.tsx

---

#### BAGIAN 3 — Spesifikasi

**G01b — Favorit Produk:**

3f. Type change di `Produk`:
```typescript
interface Produk {
  // ... existing fields ...
  isFavorit?: boolean     // di-pin kasir sebagai favorit
  favoritOrder?: number   // urutan tampil di section favorit
}
```

3a. UI di PosProdukGrid:
- Row pertama di grid: section "⭐ Favorit" dengan border berbeda
- Produk yang `isFavorit === true` muncul di section ini
- Tombol bintang (toggle) di sudut kanan atas setiap kartu produk
- Klik bintang → toggle `isFavorit`, mutate `db.produk` langsung di komponen (Aturan #2)
- Section favorit collapse/expand dengan count badge: "⭐ Favorit (5)"

3b. Happy Path:
- Kasir klik bintang di kartu "Ayam FC" → muncul di section Favorit atas
- Refresh halaman → favorit tetap ada (dari db yang sudah di-persist)

---

**G01 — Template Order Favorit (Quick Order):**

3f. Array baru `TemplateOrderFavorit`:
```typescript
interface TemplateOrderFavorit {
  id: string
  nama: string            // "Paket Makan Siang Staf"
  outlet_id: string
  items: { produkId: string; qty: number; nama: string }[]
  dibuatOleh: string      // kasir_id
  lastUsed?: string
}
```

3a. UI di KasirPage:
- Tombol "📋 Template" di atas keranjang
- Klik → dropdown / small modal daftar template yang tersimpan
- Klik template → isi keranjang sekaligus dengan semua items
- Di bawah daftar: tombol "Simpan Keranjang Ini sebagai Template" → input nama → simpan ke db

3e. Seed Data `db.templateOrderFavorit` (2 record):
```
tmpl-001: "Paket Guru Harian" outlet-001, [prod-001×1, prod-003×2]
tmpl-002: "Combo Roti + Minum" outlet-001, [prod-bakery-001×2, prod-004×1]
```

---

**G01c — Barcode Input Optimization:**

3a. Di KasirPage, input search produk sudah ada. Tambahkan:
- Mode toggle: "Cari" (normal) vs "Scan Barcode" (auto-add ke cart)
- Saat mode "Scan Barcode": setiap kali input berubah lalu tidak ada keystroke 300ms (debounce) → cari produk by `kodeBarcode`, jika ketemu langsung add ke cart + clear input
- Ikon toggle kecil di sebelah input
- Pesan feedback: "Barcode [XYZ] tidak ditemukan" jika produk tidak ada

3c. Edge Cases:
- Dua produk dengan barcode sama → tampilkan pilihan, jangan auto-add
- Input non-barcode (< 6 karakter) di mode barcode → ignore, tidak auto-add

---

#### BAGIAN 4 — Update File Terkait

- packages/shared/src/types/index.ts — tambah `TemplateOrderFavorit`, extend `Produk`
- packages/shared/src/mock/db.ts — tambah `templateOrderFavorit` (2 record) + update `export const db = {}` + seed data
- packages/shared/src/lib/utils.ts — tambah ke persistDb + loadDb
- Tidak ada perubahan App.tsx atau sidebar

---

#### BAGIAN 5 — Constraints

- Max 400 baris per file — KasirPage sudah besar, pecah template modal ke file terpisah jika perlu
- 0 TypeScript error
- `templateOrderFavorit` wajib masuk 3 tempat (Aturan #20)
- Toggle favorit: mutate `db.produk` langsung di komponen, bukan lewat store (Aturan #2)
- Barcode mode: jangan break existing search functionality

---

---

# BATCH F — Tier 2 UI Quick Wins
## Tier 2 · Semua ≤1 jam · No DB change · Estimasi: ~5 jam total

### Gap yang Dikerjakan (8 gap, semua independent)

| ID | Masalah | File | Effort |
|----|---------|------|--------|
| G18 | Empty state PosProdukGrid tidak informatif saat stok 0 semua | PosProdukGrid.tsx | 30 mnt |
| G21 | KDS TampilanKoki: urutan kartu tidak sortable oleh koki | TampilanKokiPage.tsx | 30 mnt |
| G27 | ProcurementDashboard: tidak ada ringkasan hutang jatuh tempo | ProcurementDashboardPage.tsx | 45 mnt |
| G28 | SupplierPage: tidak ada search/filter — harus scroll untuk cari | SupplierPage.tsx | 20 mnt |
| G35 | ShiftPage: konfirmasi tutup shift tidak ada warning item outstanding | ShiftPage.tsx | 30 mnt |
| G39 | PRPage/POPage: tidak ada inline preview total nilai PO saat edit | POFormPage.tsx | 30 mnt |
| G40 | KasirPage: tidak ada indicator sisa kembalian setelah user input bayar tunai | KasirPage.tsx | 30 mnt |
| G42 | IntegrasiPOSPage: tidak ada bulk select untuk kirim semua pending sekaligus | IntegrasiPOSPage.tsx | 20 mnt |

### PROMPT BATCH F

---

#### BAGIAN 1 — Konteks & Posisi

Kerjakan Batch F dari IMPLEMENTATION_PLAN_COMMERCE_KDS_PROCUREMENT.md.
Ini adalah 8 UI quick wins untuk Commerce, KDS, dan Procurement.
Semua independent, bisa dikerjakan berurutan atau paralel.
Tidak ada array baru, tidak ada type baru.

---

#### BAGIAN 2 — Baca Dulu (Wajib)

Selalu baca:
- CLAUDE.md
- packages/shared/src/types/index.ts
- packages/shared/src/mock/db.ts

File yang akan DIMODIFIKASI (baca sebelum ubah):
- apps/panel/src/pages/commerce/pos/PosProdukGrid.tsx (G18)
- apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx (G21)
- apps/panel/src/pages/procurement/ProcurementDashboardPage.tsx (G27)
- apps/panel/src/pages/procurement/SupplierPage.tsx (G28)
- apps/panel/src/pages/commerce/outlet/ShiftPage.tsx (G35)
- apps/panel/src/pages/procurement/POFormPage.tsx (G39)
- apps/panel/src/pages/commerce/pos/KasirPage.tsx (G40)
- apps/panel/src/pages/kds/integrasiPOS/IntegrasiPOSPage.tsx (G42)

---

#### BAGIAN 3 — Spesifikasi

**G18 — Empty state PosProdukGrid:**
Saat semua produk filtered/stok 0: tampilkan ilustrasi + teks "Tidak ada produk tersedia" +
tombol "Hapus Filter" jika ada filter aktif. Jangan tampilkan grid kosong tanpa penjelasan.

**G21 — Sort order di TampilanKoki:**
Tambah 2 chip toggle di atas grid KDS: "Terlama → Terbaru" (default FIFO) | "Terbaru → Terlama".
Simpan preferensi di localStorage `kds_sort_order`.

**G27 — Hutang jatuh tempo di ProcurementDashboard:**
Tambah 1 alert card berwarna merah/kuning: "3 hutang dagang jatuh tempo dalam 7 hari — Total Rp X".
Hitung dari `db.hutangDagang` filter `jatuhTempo <= today+7 && status !== 'LUNAS'`.

**G28 — Search di SupplierPage:**
Tambah input search di atas tabel. Filter by `nama` + `kota` + `kategori`. Real-time, no debounce needed untuk <50 item.

**G35 — Warning saat tutup shift:**
Sebelum konfirmasi tutup shift, tampilkan modal warning jika ada:
- Transaksi dengan `status === 'PENDING'` (belum selesai)
- Order KDS dengan `status === 'PENDING' || 'COOKING'`
Modal: "Masih ada [X] transaksi aktif. Lanjutkan tutup shift?"

**G39 — Total nilai realtime di POFormPage:**
Di bawah tabel items PO, tampilkan:
`Subtotal: Rp X · Pajak (11%): Rp Y · Total: Rp Z`
Update realtime saat qty atau harga item berubah. Tidak perlu save — hanya display.

**G40 — Kembalian di KasirPage:**
Saat kasir input nominal bayar tunai, tampilkan langsung: `Kembalian: Rp [nominal - total]`.
Warna hijau jika positif, merah jika kurang. Tombol bayar disable jika nominal < total.

**G42 — Bulk send di IntegrasiPOSPage:**
Cek apakah tombol "Kirim Semua" sudah ada (ada di summary). Jika ada, pastikan UI-nya visible dan menampilkan count: "Kirim Semua (5 pending)". Jika belum ada, tambahkan.

---

#### BAGIAN 4 — Update File Terkait

- Tidak ada perubahan ke types, db, utils, App.tsx, sidebar
- Hanya file-file yang disebutkan di Bagian 2

---

#### BAGIAN 5 — Constraints

- Max 400 baris per file
- 0 TypeScript error
- Kerjakan satu file per satu — jangan ubah file yang tidak disebutkan
- JANGAN ubah logika bisnis (kalkulasi PO, shift management)
- Perubahan harus backward compatible — data lama tetap tampil benar

---

---

# BATCH G — Tier 2 Features
## Tier 2 · Mix: new arrays + new pages + type changes · Estimasi: ~30 jam total

### Gap yang Dikerjakan (16 gap)

| ID | Masalah | Sub-Batch | Effort |
|----|---------|-----------|--------|
| G23 | Bundling produk di POS tidak tampil harga komponen — tidak transparan | G1 | 2 jam |
| G24 | Promo bisa di-stack — tidak ada limit per transaksi | G1 | 1 jam |
| G25 | Stok negatif bisa terjadi jika dua kasir proses bersamaan | G1 | 1 jam |
| G26 | Hold/recall order tidak ada expiry — hold bisa numpuk selamanya | G1 | 1 jam |
| G29 | PO tidak bisa partial receive — harus terima semua sekaligus | G2 | 3 jam |
| G30 | Tidak ada approval workflow untuk PO nilai besar | G2 | 3 jam |
| G31 | Invoice supplier tidak bisa upload — rekonsiliasi manual | G2 | 2 jam |
| G32 | Produk MTO belum punya estimasi waktu selesai | G3 | 2 jam |
| G33 | Santri bisa jajan di outlet lain yang bukan outletnya | G3 | 1 jam |
| G34 | Dashboard Commerce tidak ada alert stok menipis | G3 | 1 jam |
| G36 | Konsinyasi tidak punya auto-reconcile per periode | G3 | 2 jam |
| G37 | RekapPanel tidak bisa export ke CSV | G4 | 2 jam |
| G38 | NotaKredit dari retur tidak otomatis ke Finance jurnal | G4 | 3 jam |
| G41 | Waste log tidak bisa di-batch input — input satu-satu | G4 | 2 jam |
| G43 | BahanBaku tidak punya history harga beli — tidak bisa tracking inflasi | G4 | 2 jam |
| G44 | Laporan penjualan tidak bisa drill-down ke level transaksi | G4 | 2 jam |

### Sub-batching yang Disarankan

Kerjakan Batch G sebagai 4 sub-batch berurutan:

**G1 (G23–G26)** — POS logic fixes, no new arrays, ~5 jam
**G2 (G29–G31)** — Procurement workflow, ~8 jam
**G3 (G32–G36)** — Commerce intelligence, ~6 jam
**G4 (G37–G44)** — Export + Integration, ~11 jam

---

### PROMPT BATCH G1 — POS Logic Fixes

#### BAGIAN 1
Kerjakan Sub-batch G1 dari Batch G IMPLEMENTATION_PLAN_COMMERCE_KDS_PROCUREMENT.md.
Ini adalah logic fixes di POS — tidak ada halaman baru, tidak ada array baru.
Semua fix ada di KasirPage, commerceStore, dan tipe existing.

#### BAGIAN 2 — Baca Dulu
- CLAUDE.md, types/index.ts, db.ts, App.tsx
- apps/panel/src/pages/commerce/pos/KasirPage.tsx
- apps/panel/src/store/commerceStore.ts
- apps/panel/src/pages/commerce/pos/PosStatistikPanel.tsx

#### BAGIAN 3 — Spesifikasi

**G23 — Bundling Transparency:**
Saat produk `isBundel === true` ditambah ke cart, tampilkan tooltip/expand kecil
dengan daftar komponen bundel + harga satuan. Pure UI — tidak ubah kalkulasi.

**G24 — Promo Stack Limit:**
Di commerceStore action yang apply promo, tambahkan guard:
```typescript
// Maksimal 1 promo per transaksi (atau sesuai konfigurasi)
if (activePromos.length >= 1) return // skip promo berikutnya
```
Tambah field `maxPromoPerTransaksi?: number` ke `KonfigurasiKDS` atau buat konstanta lokal.

**G25 — Race Condition Stok:**
Di action `processCheckout` / `createTransaksiPOS`, tambahkan guard atomik:
```typescript
const stokTerkini = db.stok.find(s => s.produk_id === item.produkId)
if (stokTerkini.jumlah < item.qty) {
  throw new Error(`Stok ${item.nama} tidak cukup`)
}
// baru kurangi stok
```
Cek ini seharusnya sudah ada di beberapa tempat — verifikasi, jangan duplikasi.

**G26 — Hold Order Expiry:**
Di `db.holdOrders` (atau wherever hold disimpan di KasirPage), tambahkan `holdedAt: string`.
Saat kasir buka daftar hold → filter tampilkan warning kuning untuk hold > 30 menit,
dan badge merah untuk hold > 60 menit dengan opsi "Batalkan Hold".

#### BAGIAN 4
Tidak ada perubahan ke App.tsx, sidebar, types baru, array baru.

#### BAGIAN 5
- 0 TypeScript error
- Guard stok tidak boleh break existing happy path
- Jangan introduce breaking change ke existing hold functionality

---

### PROMPT BATCH G2 — Procurement Workflow

#### BAGIAN 1
Kerjakan Sub-batch G2 dari Batch G.
Ini adalah workflow improvements untuk Procurement:
partial receive PO, approval PO nilai besar, dan upload invoice supplier.

#### BAGIAN 2 — Baca Dulu
- CLAUDE.md, types/index.ts, db.ts, App.tsx
- apps/panel/src/pages/procurement/PenerimaanFormPage.tsx
- apps/panel/src/pages/procurement/POPage.tsx
- apps/panel/src/pages/procurement/POFormPage.tsx
- apps/panel/src/store/commerceStore.ts

#### BAGIAN 3 — Spesifikasi

**G29 — Partial Receive:**
`PenerimaanFormPage`: saat input qty diterima per item, bisa < qty PO.
Jika ada item yang qtyDiterima < qtyDipesan:
- Status PO → 'DITERIMA_SEBAGIAN' (tambah status ini ke union type)
- Tampilkan summary: "X item diterima penuh, Y item partial"
- Tombol "Buat Penerimaan Lanjutan" untuk sisa qty

3f. Type change di `StatusPO` union:
```typescript
type StatusPO = 'DRAFT' | 'DIKIRIM' | 'DIKONFIRMASI' | 'DITERIMA_SEBAGIAN' | 'SELESAI' | 'DIBATALKAN'
```

**G30 — Approval PO Nilai Besar:**
Tambah rule: PO dengan `totalNilai > 5_000_000` → status awal `MENUNGGU_APPROVAL` bukan langsung `DRAFT`.
Di POPage: tampilkan badge "Menunggu Approval" + tombol "Setujui" (hanya untuk role MANAJER_PRODUKSI/KEPALA_UNIT_USAHA).
Setelah approval → status → `DRAFT`, bisa dikirim ke supplier.

3f. Type change di `StatusPO`: tambah `'MENUNGGU_APPROVAL'`

Catatan: check role dari `useAuthStore().session.role` — tidak import store lain (Aturan #1).

**G31 — Upload Invoice Supplier:**
Di `PenerimaanFormPage`, tambahkan:
- Field `nomorInvoice?: string` (input teks)
- Field `invoiceFile?: string` (input file — simulasi, simpan nama file saja ke db)
- Field `tanggalInvoice?: string`

3f. Type change di `PenerimaanBarang`:
```typescript
interface PenerimaanBarang {
  // ... existing ...
  nomorInvoice?: string
  invoiceFile?: string    // nama file — simulasi upload
  tanggalInvoice?: string
}
```

#### BAGIAN 4
- packages/shared/src/types/index.ts — extend StatusPO + PenerimaanBarang
- Tidak ada array baru, tidak ada perubahan App.tsx

#### BAGIAN 5
- 0 TypeScript error
- Approval role check harus dari authStore panel, bukan hardcode
- Partial receive tidak boleh break existing fully-received flow

---

### PROMPT BATCH G3 — Commerce Intelligence

#### BAGIAN 1
Kerjakan Sub-batch G3 dari Batch G.
Ini adalah intelligence features untuk Commerce:
MTO estimasi waktu, wallet santri cross-outlet, stok alert di dashboard, konsinyasi reconcile.

#### BAGIAN 2 — Baca Dulu
- CLAUDE.md, types/index.ts, db.ts
- apps/panel/src/pages/commerce/DashboardCommerceTab.tsx
- apps/panel/src/pages/commerce/produksi/FCProduksiPage.tsx
- apps/panel/src/pages/commerce/konsinyasi/ (baca semua file)

#### BAGIAN 3 — Spesifikasi

**G32 — MTO Estimasi Waktu:**
Di `OrderMTO`, tambahkan `estimasiSelesai?: string` (datetime).
Di FCProduksiPage, saat operator update status order ke PROSES,
hitung estimasi: `created_at + resep.waktuProduksiMenit` (menit, tambah field ke ResepProduksi).
Tampilkan di kartu order: "Est. selesai: 14:30".

**G33 — Wallet Cross-Outlet Guard:**
Di KasirPage saat metode bayar = WALLET, tambahkan validasi:
Cek `db.outlet.find(o => o.id === currentOutletId).allowedKategoriSantri` (field baru opsional).
Jika santri dari kelas/kategori tertentu tidak boleh di outlet ini → tampilkan warning (bukan block).
Ini cukup sebagai soft warning dulu — full RBAC per santri defer ke D1.

**G34 — Stok Alert di Commerce Dashboard:**
Di DashboardCommerceTab, tambahkan section "Perhatian" jika ada:
- Produk stok < 5 (untuk produk dengan `jenisStok !== 'TIDAK_BERSTOCK'`)
- Bahan baku stok < reorderPoint (setelah Batch B selesai)
Alert card merah/kuning dengan count + link ke halaman inventori.

**G36 — Konsinyasi Auto-Reconcile:**
Di halaman konsinyasi mitra, tambahkan tombol "Rekonsiliasi Periode".
Klik → modal pilih periode (bulan) → hitung total terjual dari `db.transaksiPOS.items.filter(i => i.isConsignment)` → tampilkan summary per mitra → tombol "Konfirmasi & Buat Tagihan Komisi" (simulasi — update `db.konsinyasi` saja).

#### BAGIAN 4
- packages/shared/src/types/index.ts — extend OrderMTO (estimasiSelesai), ResepProduksi (waktuProduksiMenit)
- Tidak ada array baru
- Tidak ada perubahan App.tsx

#### BAGIAN 5
- 0 TypeScript error
- Stok alert di dashboard harus performant — jangan loop besar yang lambat
- Konsinyasi reconcile: label "Simulasi" di tombol konfirmasi

---

### PROMPT BATCH G4 — Export + Integration

#### BAGIAN 1
Kerjakan Sub-batch G4 dari Batch G.
Ini adalah export features + cross-domain integration (G38 NotaKredit ke Finance).

G38 punya special solution untuk comply CLAUDE.md Aturan #1:
- `commerceStore.createNotaKredit()` → simpan ke `db.notaKredit[]`
- Finance staf bisa baca `db.notaKredit` langsung di JurnalManualPage (cross-domain read via komponen)
- Finance staf konfirmasi → create `db.jurnalAkuntansi` (tetap di Finance domain)

#### BAGIAN 2 — Baca Dulu
- CLAUDE.md (Aturan #1 + Aturan #2)
- packages/shared/src/types/index.ts
- packages/shared/src/mock/db.ts
- apps/panel/src/pages/commerce/pos/PosRekapPanel.tsx
- apps/panel/src/pages/procurement/ReturFormPage.tsx
- apps/panel/src/pages/commerce/produksi/WasteLogProduksiPage.tsx
- apps/panel/src/pages/finance/akuntansi/JurnalManualPage.tsx

#### BAGIAN 3 — Spesifikasi

**G37 — Export CSV di RekapPanel:**
Di PosRekapPanel, tambahkan tombol "Export CSV" di header.
CSV berisi: No, NomorUrut, Metode, Total, Items (comma-separated), Status, Waktu.
Implementasi: `Blob` + `URL.createObjectURL` — sama persis dengan LaporanHarianPage KDS.

**G38 — NotaKredit → Finance (Cross-Domain via db):**

3f. Type baru `NotaKredit`:
```typescript
interface NotaKredit {
  id: string
  retur_id: string
  supplier_id: string
  nominalKredit: number
  tanggal: string
  status: 'PENDING_JURNAL' | 'SUDAH_DIJURNAL' | 'DIABAIKAN'
  catatanFinance?: string
}
```

3a. Di ReturFormPage (Commerce): setelah retur berhasil disimpan, tambahkan:
- `db.notaKredit.push({ id, retur_id, supplier_id, nominalKredit, status: 'PENDING_JURNAL' })`
- Tampilkan info: "Nota kredit dibuat. Finance akan memproses jurnal."

3a. Di JurnalManualPage (Finance): tambahkan section "Nota Kredit Pending" (baca `db.notaKredit.filter(n => n.status === 'PENDING_JURNAL')`).
Finance staf klik "Buat Jurnal" → pre-fill form jurnal manual dengan entry:
- Debit: Hutang Dagang (2xxx)
- Kredit: Persediaan (1xxx) atau Retur Pembelian (5xxx)
- Setelah jurnal tersimpan: update `db.notaKredit[].status = 'SUDAH_DIJURNAL'`

Ini comply CLAUDE.md Aturan #1: tidak ada import store lain. Finance domain yang mengambil aksi, bukan Commerce yang push ke Finance.

**G41 — Batch Input Waste:**
Di WasteLogProduksiPage, tambahkan tab "Input Batch" di samping "Input Satu Per Satu".
Form batch: bisa add multiple baris sekaligus (+ tombol tambah baris) → submit semua sekaligus.

**G43 — Histori Harga Beli BahanBaku:**
Saat `PenerimaanFormPage` commit penerimaan (update stok), juga update:
`db.bahanBaku[].riwayatHarga = [...riwayatHarga, { tanggal, hargaBeli, sumber: 'PENERIMAAN' }]`

3f. Type change di `BahanBaku`: tambah `riwayatHarga?: { tanggal: string; hargaBeli: number; sumber: string }[]`
Di BahanBakuPage: panel detail bahan baku tampilkan mini chart harga beli (sparkline CSS).

**G44 — Drill-down Laporan Penjualan:**
Di LaporanPenjualanPage, saat row tabel diklik → slide panel muncul dari kanan berisi:
daftar transaksi detail untuk periode/outlet/produk yang dipilih.
Ini pure UI enhancement — tidak butuh array baru.

#### BAGIAN 4
- packages/shared/src/types/index.ts — tambah `NotaKredit`, extend `BahanBaku`
- packages/shared/src/mock/db.ts — tambah `notaKredit` array (2 seed) + update `export const db` + seed `bahanBaku.riwayatHarga`
- packages/shared/src/lib/utils.ts — tambah `notaKredit` ke persistDb/loadDb
- apps/panel/src/pages/finance/akuntansi/JurnalManualPage.tsx — section nota kredit pending
- apps/panel/src/pages/procurement/ReturFormPage.tsx — create notaKredit setelah retur

#### BAGIAN 5
- 0 TypeScript error
- `notaKredit` wajib masuk 3 tempat (Aturan #20)
- G38: JANGAN import commerceStore di JurnalManualPage — baca `db.notaKredit` langsung (Aturan #2)
- G38: JANGAN import financeStore di ReturFormPage — mutate `db.notaKredit` langsung (Aturan #2)
- Semua perubahan Finance domain: dalam file Finance saja
- Semua perubahan Commerce domain: dalam file Commerce saja

---

---

# BATCH H — Tier 3 (Nice-to-have / Defer-ready)
## Tier 3 · Estimasi: ~13 jam · Kerjakan setelah semua batch di atas selesai

### Gap yang Dikerjakan

| ID | Masalah | Catatan |
|----|---------|---------|
| G45 | KDS WebSocket realtime — polling 10 detik tidak cukup untuk dapur sibuk | Defer ke Bobi — PATCH-11 |
| G46 | AI smart reorder recommendation dari pattern pembelian | Defer ke P4 AI |
| G47 | Multi-outlet inventory transfer (stok pindah antar outlet) | Journey map dulu sebelum coding |
| G48 | Barcode printer integration (cetak label otomatis saat produk baru) | Hardware dependency |

### STATUS

- **G45**: Defer ke Bobi. Infrastruktur WebSocket butuh Supabase Realtime.
  Frontend sudah siap (setInterval 10 detik), tinggal ganti ke subscription.
  Tidak perlu dikerjakan sekarang.

- **G46**: Defer ke P4. Butuh ML/AI yang tidak ada di frontend-only stack.

- **G47**: Perlu journey map dulu.
  Entitas baru yang kemungkinan dibutuhkan: `MutasiStokAntarOutlet` (id, dari_outlet_id, ke_outlet_id, produk_id, qty, tanggal, disetujui_oleh).
  Workflow: request transfer → approval kepala outlet → eksekusi (kurang stok A, tambah stok B).
  **Trigger journey map sebelum coding.**

- **G48**: Defer. Butuh browser WebUSB API atau native app.

### PROMPT BATCH H (G47 saja — jika journey map sudah approved)

#### BAGIAN 1
Kerjakan G47 dari Batch H setelah journey map Multi-outlet Inventory Transfer diapprove.

#### BAGIAN 2 — Baca Dulu
- CLAUDE.md (Aturan #24 — journey map wajib sebelum coding domain baru)
- Journey map G47 yang sudah diapprove (buat dulu, jangan skip)
- packages/shared/src/types/index.ts
- packages/shared/src/mock/db.ts
- apps/panel/src/pages/commerce/inventori/ (semua file)

#### BAGIAN 3 — Spesifikasi
(Akan diisi setelah journey map G47 selesai dan diapprove)

#### BAGIAN 4–5
(Akan diisi setelah journey map selesai)

---

---

## Checklist Before Coding Each Batch

Sebelum jalankan prompt setiap batch:

- [ ] Baca file yang disebutkan di Bagian 2 — jangan skip
- [ ] Verifikasi: apakah batch sebelumnya sudah selesai (jika ada dependency)?
  - Batch C membutuhkan Batch B selesai (untuk ResepProduksi.targetHPP)
  - Batch G4 membutuhkan Batch B selesai (untuk PenerimaanBarangItem type)
  - Batch G3 (G34) lebih baik setelah Batch B (reorderPoint)
- [ ] Untuk setiap array baru: cek CLAUDE.md Aturan #20 (3 tempat)
- [ ] Setelah coding selesai: verify di browser `localStorage.getItem('pesantren_os_db')` — semua array baru harus ada
- [ ] Tidak ada `alert()` di file yang disentuh

---

## Dependency Graph Antar Batch

```
A (UX fixes)  ──────────────────────────────► Tidak ada dependency keluar
B (Procurement)───► C (Laporan HPP butuh ResepProduksi.targetHPP) 
                ───► G4 (PenerimaanBarangItem type dipakai G38)
D (KDS)  ─────────────────────────────────────► Tidak ada dependency keluar  
E (POS)  ─────────────────────────────────────► Tidak ada dependency keluar
F (Quick wins) ───────────────────────────────► Tidak ada dependency keluar
G1 ───────────────────────────────────────────► Tidak ada dependency keluar
G2 ───────────────────────────────────────────► Perlu Batch B untuk context
G3 (G34) ─────────────────────────────────────► Lebih baik setelah B
G4 (G38) ─────────────────────────────────────► Perlu Batch B untuk type
H (G47)  ─────────────────────────────────────► Journey map dulu
```

**Urutan terbaik:**
```
Paralel 1: A + D + E + F
     ↓
Paralel 2: B + G1
     ↓
Paralel 3: C + G2 + G3
     ↓
Sequential: G4
     ↓
(setelah journey map approved): H
```

---

## Estimasi Total

| Batch | Gap | Estimasi |
|-------|-----|----------|
| A | 5 gap | 6 jam |
| B | 4 gap | 9 jam |
| C | 4 gap | 10 jam |
| D | 3 gap | 8 jam |
| E | 3 gap | 6 jam |
| F | 8 gap | 5 jam |
| G1 | 4 gap | 5 jam |
| G2 | 3 gap | 8 jam |
| G3 | 5 gap | 6 jam |
| G4 | 4 gap | 11 jam |
| H | 1 gap | ~5 jam |
| **TOTAL** | **44 gap** | **~79 jam** |

*Perkiraan per session Claude Code: 8–12 jam coding output. ~7–10 session untuk selesai semua.*

---

*File ini di-generate dari audit session April 2026.*
*Update file ini setiap kali batch selesai — tandai dengan ✅ di header batch.*
*Last updated: April 2026*
