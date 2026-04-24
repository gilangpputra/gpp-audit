# PATCH LIST — Pesantren OS
# Gap Analysis: World Best Practice vs Implementasi Saat Ini
# Last updated: April 2026

---

## Cara Pakai File Ini

File ini adalah briefing lengkap untuk Claude session baru.
Upload file ini + CLAUDE.md ke project knowledge, lalu minta Claude
mengerjakan patch yang dituju.

**Proses wajib:**
- PATCH-01 dan PATCH-02: langsung buat prompt coding (tidak perlu journey map)
- PATCH-03 sampai PATCH-07: wajib 3 step berurutan dulu:
  1. Step 1 — Lifecycle entitas baru → tunggu approval Gilang
  2. Step 2 — Identifikasi semua skenario → tunggu approval Gilang
  3. Step 3 — Journey map per skenario → tunggu approval Gilang
  Baru setelah itu buat prompt coding dengan format Aturan #17 CLAUDE.md.

---

## Konteks: Kenapa Patch Ini Ada

Session April 2026: dilakukan gap analysis antara 3 modul utama
(PPSB, Keuangan/BMT, Unit Usaha+KDS) dibandingkan world best practice:

| Modul | Benchmark | Score |
|-------|-----------|-------|
| PPSB | Common App, UCAS, Digischool | 75% setara |
| Keuangan/BMT | Xero, QuickBooks, Accurate Online | 80% setara |
| Unit Usaha + KDS | Toast POS, Square for Restaurants, Lightspeed | 70% setara |

Semua gap di bawah diverifikasi langsung dari codebase — bukan asumsi.

---

## Ringkasan Semua Patch

### Tier 1 — Quick Fix (Tidak perlu journey map)

| ID | Modul | Gap | File yang Diubah | Effort |
|----|-------|-----|-----------------|--------|
| PATCH-01 | KDS | Per-station routing: TampilanKokiPage tampilkan semua order tanpa filter stasiunId | `TampilanKokiPage.tsx` | XS |
| PATCH-02 | KDS | Audio alert tidak diimplementasikan meski config `notifikasiSuara` sudah tersimpan | `TampilanKokiPage.tsx` | S |

### Tier 2 — Butuh Journey Map (Workflow baru atau entitas baru)

| ID | Modul | Gap | Entitas Baru | Aktor | Journey Map Scope |
|----|-------|-----|-------------|-------|------------------|
| PATCH-03 | Keuangan | Pengeluaran tidak punya approval workflow — langsung masuk db | `StatusPengeluaran`: DRAFT → DIAJUKAN → DISETUJUI → DITOLAK → DIBAYAR | Staf (input) + Kepala Keuangan (approve) + Bendahara (bayar) | Lifecycle: Pengeluaran · Skenario: buat draft, ajukan, approve, tolak, bayar |
| PATCH-04 | POS + KDS | Item modifiers tidak ada — tidak bisa catat "tanpa bawang", "pedas extra" per item | `CartItemModifier` + `ItemOrderKDSModifier` | Kasir (input modifier) + Koki (lihat modifier di KDS) | Lifecycle: CartItem + ItemOrderKDS · Skenario: kasir tambah modifier, koki lihat di TampilanKoki |
| PATCH-05 | POS | Table management tidak ada — DINE_IN tanpa nomor meja | `Meja` (id, nomor, kapasitas, status: KOSONG/TERISI/RESERVED) | Kasir (pilih meja) + Kepala (lihat floor plan) | Lifecycle: Meja · Skenario: pilih meja saat buka order, selesai order → meja kosong kembali |
| PATCH-06 | Keuangan + POS | Wallet hanya untuk santri — staf/guru tidak bisa pakai | `WalletStaf` terpisah dari `WalletSantri` | Staf (lihat saldo), Bendahara (top-up), Kasir POS (potong saat transaksi) | Lifecycle: WalletStaf · Skenario: top-up oleh bendahara, potong di POS, lihat mutasi |
| PATCH-07 | PPSB | Template surat per lembaga tidak ada — tidak bisa cetak surat penerimaan/penolakan resmi | `TemplateSurat` (tipe: PENERIMAAN/PENOLAKAN/PANGGILAN_UJIAN, per lembaga) | Koordinator PPSB (kelola template), Panitia (cetak surat) | Lifecycle: TemplateSurat · Skenario: buat template, preview, cetak per pendaftar |

### Tier 3 — Defer (Butuh backend / infrastruktur)

| ID | Modul | Gap | Dependency |
|----|-------|-----|------------|
| PATCH-08 | PPSB | Notifikasi otomatis email/WA saat status berubah | D8 Notifikasi P3 |
| PATCH-09 | Keuangan | Real-time bank sync (Open Banking) | Bobi — Supabase + bank API |
| PATCH-10 | Keuangan | AI anomaly detection pengeluaran | P4 AI |
| PATCH-11 | POS | Hardware bump bar / WebSocket KDS realtime | Bobi — Supabase Realtime |

### Prioritas Actionable Sekarang (tanpa Bobi)

| # | Gap | Effort | Impact |
|---|-----|--------|--------|
| 1 | Expenditure approval (PATCH-03) | Medium | Tinggi — risiko finansial |
| 2 | KDS per-station routing (PATCH-01) | XS | Tinggi — 10 baris filter |
| 3 | KDS audio alert (PATCH-02) | S | Medium — Web Audio API |
| 4 | Item modifiers di POS/KDS (PATCH-04) | Medium | Medium |
| 5 | Table management (PATCH-05) | Medium-Large | Medium |
| 6 | Wallet staf/guru (PATCH-06) | Medium-Large | Medium |
| 7 | Template surat PPSB (PATCH-07) | Medium | Medium — P3 CMS |

---

## TIER 1 — Quick Fix
### Tidak perlu journey map. Langsung bisa buat prompt coding.

---

### PATCH-01 | KDS — Per-Station Order Routing

**Gap:**
TampilanKokiPage menampilkan SEMUA order dari semua stasiun sekaligus.
Tidak ada filter per `stasiunDapurId`. Koki di Stasiun Packing
melihat order yang seharusnya hanya untuk Stasiun Produksi, dan sebaliknya.

**Bukti di kode:**
`apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx`
Query: `db.orderKDS.filter(o => ...)` — tidak ada filter `stasiunDapurId`.
`kdsStore.ts` → `kirimOrderPOSkeKDS` menerima `stasiunId` sebagai param,
tapi TampilanKokiPage tidak menggunakannya untuk filter tampilan.

**World class punya:**
Toast POS dan Lightspeed: setiap stasiun hanya melihat order yang
diarahkan ke stasiunnya. Routing bisa by kategori produk atau by manual
assign saat order masuk.

**Fix yang dibutuhkan:**
- Tambah selector stasiun di TampilanKokiPage (dropdown atau chip)
  supaya koki bisa memilih stasiun mana yang sedang mereka jaga
- Filter `db.orderKDS` by `stasiunDapurId === selectedStasiun.id`
- Default ke stasiun pertama yang `isAktif === true`
- Simpan pilihan stasiun di localStorage supaya tidak perlu pilih ulang

**File yang diubah:**
- `apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx`

**Effort:** XS (< 1 jam)

---

### PATCH-02 | KDS — Audio Alert

**Gap:**
`KonfigurasiKDSPage.tsx` sudah ada form untuk mengaktifkan
`notifikasiSuara` (boolean), config tersimpan di `db.konfigurasiKDS`.
Tapi di `TampilanKokiPage.tsx`: **zero kode audio playback**.
Config disimpan tapi tidak pernah dibaca untuk memicu suara apapun.

**Bukti di kode:**
`apps/panel/src/pages/kds/KonfigurasiKDSPage.tsx` — menyimpan `notifikasiSuara`
`apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx` — tidak ada `Audio()`,
tidak ada `AudioContext`, tidak ada Web Audio API call.

**World class punya:**
Toast KDS: suara berbeda untuk setiap event:
- Order baru masuk → pendek 1x beep
- Order mendekati batas waktu (>10 mnt) → 2x beep medium
- Order kritis (>15 mnt) → berulang setiap 30 detik sampai diproses

**Fix yang dibutuhkan:**
- Implementasi Web Audio API (tidak butuh file audio eksternal,
  generate suara programmatically via `OscillatorNode`)
- Baca `konfigurasiKDS.notifikasiSuara` di TampilanKokiPage
- Trigger beep saat:
  1. Order baru masuk (deteksi dari length `db.orderKDS` yang berubah
     di auto-refresh 10 detik)
  2. Order status PENDING/COOKING sudah > 15 menit (highlight merah
     sudah ada, tinggal tambah audio)
- Tambah tombol mute/unmute di TampilanKokiPage untuk koki

**File yang diubah:**
- `apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx`

**Effort:** S (1–2 jam)

---

## TIER 2 — Butuh Journey Map
### Wajib selesaikan lifecycle + skenario + journey map sebelum coding.

---

### PATCH-03 | Keuangan — Expenditure Approval Workflow

**Gap:**
`PengeluaranTab.tsx` melakukan direct push ke `db.pengeluaran` tanpa
status, tanpa review, tanpa approval. Siapapun yang punya akses ke Finance
bisa catat pengeluaran berapa pun tanpa persetujuan Kepala Keuangan.

**Bukti di kode:**
`apps/panel/src/pages/finance/tabs/PengeluaranTab.tsx`
Action "Catat Pengeluaran": langsung `db.pengeluaran.push({...})` → `persistDb()`.
Tidak ada `StatusPengeluaran`, tidak ada approval chain.

**World class punya:**
Xero dan QuickBooks: setiap pengeluaran melewati:
DRAFT → SUBMITTED → APPROVED → PAID
Kepala Keuangan receive notifikasi dan bisa approve/reject.
Riwayat approval tersimpan di audit trail.

**Risiko saat ini:** Pengeluaran bisa diinput tanpa pengawasan — ini
risiko finansial nyata, bukan sekadar UX improvement.

**Entitas baru yang dibutuhkan:**
```
StatusPengeluaran: 'DRAFT' | 'DIAJUKAN' | 'DISETUJUI' | 'DITOLAK' | 'DIBAYAR'

Pengeluaran (update dari yang sudah ada):
+ status: StatusPengeluaran
+ diajukanOleh: string (staf_id)
+ diajukanPada: string (ISO datetime)
+ disetujuiOleh?: string (staf_id Kepala Keuangan)
+ disetujuiPada?: string
+ alasanTolak?: string
+ nomorBukti?: string (nomor kwitansi/invoice)
```

**Aktor:**
- Staf Keuangan / Bendahara: buat draft, ajukan
- Kepala Keuangan: review, setujui, atau tolak dengan alasan
- Bendahara: tandai sudah dibayar + input nomor bukti

**Journey map scope:**
- Lifecycle: Pengeluaran (semua state transitions)
- Skenario minimal:
  1. Staf buat draft pengeluaran
  2. Staf ajukan ke Kepala Keuangan
  3. Kepala Keuangan setujui
  4. Kepala Keuangan tolak + alasan → staf revisi
  5. Bendahara tandai dibayar
  6. Pengeluaran rutin (recurring) — apakah auto-approve?
  7. Edge case: Kepala Keuangan tidak ada, siapa yang approve?

**Effort:** Medium (setelah journey map selesai)

---

### PATCH-04 | POS + KDS — Item-Level Modifiers

**Gap:**
`CartItem` type tidak memiliki field modifiers. Kasir tidak bisa mencatat
instruksi spesifik per item ("tanpa bawang", "pedas extra", "matang well-done").
Di KDS, koki tidak mendapat informasi ini — semua item terlihat sama.
Hanya ada `catatanPengiriman` di level order, itupun hanya untuk mode DIANTAR.

**Bukti di kode:**
`packages/shared/src/types/index.ts` — CartItem:
tidak ada field `modifiers`, `catatan`, `instruksi`, atau sejenisnya.
`apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx` — ItemOrderKDS
ditampilkan tanpa modifier/catatan per item.

**World class punya:**
Toast POS: setiap item bisa punya modifier group (contoh: "Tingkat Kepedasan"
dengan pilihan Tidak Pedas/Sedang/Extra) + free-text note per item.
Di KDS, modifier tampil jelas di bawah nama produk dengan highlight.

**Entitas baru yang dibutuhkan:**
```
CartItemModifier:
  id: string
  label: string        // "Tanpa Bawang", "Extra Pedas"
  tipe: 'PILIHAN' | 'CATATAN_BEBAS'

CartItem (update):
+ modifiers?: CartItemModifier[]
+ catatanItem?: string

ItemOrderKDS (update):
+ modifiers?: string[]   // snapshot saat order dikirim
+ catatanItem?: string
```

**Aktor:**
- Kasir: tambah modifier saat input item di POS
- Koki: lihat modifier per item di TampilanKoki

**Journey map scope:**
- Lifecycle: CartItemModifier, flow dari POS → KDS
- Skenario minimal:
  1. Kasir pilih produk → tambah modifier dari preset
  2. Kasir pilih produk → tambah catatan bebas
  3. Order dikirim ke KDS → modifier tampil di TampilanKoki
  4. Edge case: modifier tidak tersedia untuk produk tertentu

**Cross-domain:** Modifier perlu tersimpan di produk master
(D6 Commerce) sebagai template, tapi kasir bisa juga input bebas.

**Effort:** Medium

---

### PATCH-05 | POS — Table Management

**Gap:**
DINE_IN hanya sebuah flag di `tipeOrder`. Tidak ada entitas `Meja`.
Kasir tidak bisa assign order ke nomor meja tertentu. Kepala tidak bisa
lihat meja mana yang sedang terisi. Tidak ada floor plan.

**Bukti di kode:**
`apps/panel/src/pages/commerce/pos/KasirPage.tsx` — `tipeOrder`
hanya string 'DINE_IN' | 'TAKE_AWAY' | 'DIANTAR'. Zero referensi
ke `meja`, `table_id`, atau `nomorMeja` di seluruh codebase POS.

**World class punya:**
Square for Restaurants: floor plan visual, status meja realtime
(KOSONG/TERISI/RESERVED/PERLU_DIBERSIHKAN), merge table, split bill per meja.

**Entitas baru yang dibutuhkan:**
```
StatusMeja: 'KOSONG' | 'TERISI' | 'RESERVED' | 'PERLU_DIBERSIHKAN'

Meja:
  id: string
  outletId: string
  nomor: number
  label?: string       // "A1", "VIP-1", "Outdoor-3"
  kapasitas: number
  status: StatusMeja
  orderAktifId?: string  // link ke TransaksiPOS yang sedang berjalan

TransaksiPOS (update):
+ mejaId?: string
```

**Aktor:**
- Kasir: pilih meja saat buka order DINE_IN, tutup meja saat order selesai
- Kepala / Supervisor: lihat floor plan semua meja + statusnya

**Journey map scope:**
- Lifecycle: Meja (KOSONG → TERISI → KOSONG; edge: meja perlu dibersihkan)
- Skenario minimal:
  1. Kasir pilih meja kosong saat buka order DINE_IN
  2. Order selesai (bayar) → meja otomatis kembali KOSONG
  3. Supervisor mark meja PERLU_DIBERSIHKAN setelah tamu pergi
  4. Floor plan view untuk supervisor
  5. Edge case: meja sudah TERISI tapi kasir coba assign order baru

**Effort:** Medium-Large

---

### PATCH-06 | Keuangan + POS — Wallet Staf / Guru

**Gap:**
`WalletSantri` sudah ada lengkap dengan mutasi, top-up, limit transaksi.
Tapi guru dan staf tidak punya wallet — semua transaksi mereka di kantin
masih cash. Ini juga pain point yang dikonfirmasi langsung dari discovery
session Pesantren Madinatunnajah (Pain Point K6).

**Bukti di kode:**
`packages/shared/src/types/index.ts` — hanya ada `WalletSantri`.
`apps/panel/src/pages/finance/tabs/WalletTab.tsx` — hanya query
`db.walletSantri`, tidak ada referensi wallet untuk staf.
`apps/panel/src/pages/commerce/pos/KasirPage.tsx` — metode pembayaran
'WALLET' hanya terhubung ke `db.walletSantri`.

**World class punya:**
Sistem yang matang memungkinkan semua civitas menggunakan wallet
yang sama untuk transaksi internal — staf, guru, santri dalam satu ekosistem.

**Entitas baru yang dibutuhkan:**
```
WalletStaf:
  id: string
  karyawanId: string
  saldo: number
  isBlokir: boolean
  mutasi: MutasiWalletStaf[]

MutasiWalletStaf:
  id: string
  walletStafId: string
  tipe: 'MASUK' | 'KELUAR'
  nominal: number
  keterangan: string
  createdAt: string
```

**Aktor:**
- Staf/Guru (via Portal Karyawan): lihat saldo, lihat mutasi
- Bendahara (Panel Finance): top-up wallet staf, lihat semua wallet staf
- Kasir POS: pilih metode 'WALLET_STAF' saat staf belanja di kantin

**Cross-domain:**
[DEPENDENCY: D6 HR/SDM] — `karyawanId` harus valid dari `db.karyawan`
[DEPENDENCY: D6 Commerce POS] — kasir harus bisa pilih WALLET_STAF sebagai metode bayar

**Journey map scope:**
- Lifecycle: WalletStaf (buat saat onboarding karyawan, top-up, mutasi, blokir)
- Skenario minimal:
  1. Bendahara top-up wallet staf
  2. Staf bayar di kantin via wallet
  3. Staf lihat saldo + mutasi di Portal Karyawan
  4. Bendahara blokir wallet staf
  5. Edge case: saldo tidak cukup saat transaksi di POS

**Effort:** Medium-Large

---

### PATCH-07 | PPSB — Template Surat Per Lembaga

**Gap:**
Tidak ada fitur cetak surat resmi. Setelah panitia menyetujui atau
menolak pendaftar, tidak ada cara menghasilkan dokumen resmi dengan
kop surat dan format berbeda per lembaga (MI / MTs / MA / RA).
Saat ini staf masih buat surat di Word secara manual.

**Bukti di kode:**
Zero referensi ke `TemplateSurat`, `cetakSurat`, atau PDF generation
di seluruh codebase PPSB. `PembatalanPage.tsx` ada tombol refund
tapi tidak ada tombol cetak surat pembatalan.

**World class punya:**
Common App: surat keputusan digenerate otomatis dengan branding
institusi, bisa didownload PDF, dikirim via email.

**Entitas baru yang dibutuhkan:**
```
TipeSurat: 'PENERIMAAN' | 'PENOLAKAN' | 'PANGGILAN_UJIAN' | 'PEMBATALAN'

TemplateSurat:
  id: string
  tipe: TipeSurat
  lembagaId: string    // MI / MTs / MA / RA
  judul: string
  konten: string       // HTML/markdown dengan placeholder {{nama}}, {{lembaga}}, dll
  isAktif: boolean
  updatedAt: string
```

**Aktor:**
- Koordinator PPSB / Super Admin: kelola template per lembaga
- Panitia PPSB: preview + cetak surat per pendaftar

**Journey map scope:**
- Lifecycle: TemplateSurat (buat, edit, preview, aktifkan/nonaktifkan)
- Skenario minimal:
  1. Koordinator buat template surat penerimaan untuk MTs
  2. Koordinator preview template dengan data dummy
  3. Panitia cetak surat penerimaan untuk satu pendaftar
  4. Panitia cetak surat penolakan massal
  5. Edge case: template belum ada untuk lembaga tertentu

**Catatan implementasi:**
Gunakan browser `window.print()` dengan CSS `@media print` untuk
simulasi PDF — tidak butuh library tambahan untuk MVP.

**Effort:** Medium

---

## TIER 3 — Defer (Butuh Backend / Infrastruktur)

| ID | Modul | Gap | Alasan Defer | Dependency |
|----|-------|-----|-------------|------------|
| PATCH-08 | PPSB | Notifikasi otomatis email/WA saat status berubah | Butuh event system + webhook | D8 Notifikasi P3 |
| PATCH-09 | Keuangan | Real-time bank sync (Open Banking) | Butuh koneksi API bank real | Bobi — Supabase + bank API |
| PATCH-10 | Keuangan | AI anomaly detection pengeluaran | Butuh data historis + ML model | P4 AI |
| PATCH-11 | POS | Hardware bump bar / WebSocket KDS realtime | Butuh WebSocket server | Bobi — Supabase Realtime |

---

## Urutan Pengerjaan

```
Session ini → PATCH-01 + PATCH-02  (quick wins, 1 session, langsung coding)
              ↓
Session berikutnya → PATCH-03 journey map → approve → coding
              ↓
              PATCH-04 + PATCH-05 journey map → approve → coding
              ↓
              PATCH-06 journey map → approve → coding
              ↓
              PATCH-07 journey map → approve → coding
```

---

## File Wajib Dibaca Sebelum Apapun

**Selalu baca:**
- `CLAUDE.md` — kontrak arsitektur, store ownership, semua aturan
- `packages/shared/src/types/index.ts`
- `packages/shared/src/mock/db.ts`
- `apps/panel/src/App.tsx`
- `apps/panel/src/layouts/PanelLayout.tsx`

**Untuk PATCH-01 + PATCH-02:**
- `apps/panel/src/store/kdsStore.ts`
- `apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx`
- `apps/panel/src/pages/kds/KonfigurasiKDSPage.tsx`

**Untuk PATCH-03:**
- `apps/panel/src/pages/finance/tabs/PengeluaranTab.tsx`
- `apps/panel/src/store/financeStore.ts`

**Untuk PATCH-04 + PATCH-05:**
- `apps/panel/src/pages/commerce/pos/KasirPage.tsx`
- `apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx`
- `apps/panel/src/store/commerceStore.ts`

**Untuk PATCH-06:**
- `apps/panel/src/pages/finance/tabs/WalletTab.tsx`
- `apps/panel/src/pages/commerce/pos/KasirPage.tsx`
- `apps/portal/src/pages/karyawan/` (semua file portal karyawan)

**Untuk PATCH-07:**
- `apps/panel/src/pages/ppsb/PembatalanPage.tsx`
- `apps/panel/src/components/ppsb/DetailPendaftarModal.tsx`

---

## Instruksi untuk Claude

Kerjakan satu patch dalam satu session.
Untuk PATCH-01 dan PATCH-02: langsung buat prompt coding dengan
format 5 bagian (Aturan #17 CLAUDE.md).

Untuk PATCH-03 sampai PATCH-07: mulai dari Step 1 Lifecycle,
BERHENTI dan tunggu approval Gilang sebelum lanjut ke Step 2.
Ikuti panduan journey map di bagian bawah CLAUDE.md secara ketat.

Jangan skip step. Jangan gabungkan step 1+2+3 dalam satu output.
```
