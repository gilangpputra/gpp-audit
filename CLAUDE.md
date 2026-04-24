# CLAUDE.md — Pesantren OS
# Kontrak Arsitektur untuk Claude Code
# Baca ini sebelum generate atau modifikasi APAPUN.

---

## Agenda Aktif (update tiap session)
> Last updated: 22 April 2026 (session 13)

### Immediate — lakukan sekarang
- [x] ✅ Hapus 3 orphan + cleanup App.tsx
- [x] ✅ Fix bug bundling di POS (PosProdukGrid + KasirPage)
- [x] ✅ Fix bug promo di POS (KasirPage)
- [x] ✅ Fix Commerce revenue hardcode 0 di SumberPendapatanPage
- [x] ✅ D4 Akademik Batch 1 — Master Data (TahunAjaran, Kalender, Kelas, Mapel, PengajaranManager)
- [x] ✅ D4 Akademik Batch 2 — Jadwal Pelajaran + Absensi (JadwalPage, AbsensiInput, RekapAbsensi, KoreksiAbsensi)
- [x] ✅ D4 Akademik Batch 3 — Nilai & Remedial (InputNilai, RekapNilai, RemedialPage)
- [x] ✅ D4 Akademik Batch 4 — Jurnal, Rapor, Ujian, Tahfidz, Ekskul
- [x] ✅ D4 Akademik Batch 5 — Laporan, Kenaikan Kelas, Ekspor Dapodik
- [x] ✅ D6 Commerce Produksi Batch 1+2 (Bahan Baku, Resep, Bakery, FC, Waste Produksi)
- [x] ✅ D6 Procurement Batch 1 — Supplier, PR, PO
- [x] ✅ D6 Procurement Batch 2 — Penerimaan, Retur, Hutang, Pembayaran Supplier
- [x] ✅ Payment Gateway Batch 1+2 — simulasi penuh (Metode, Transaksi, Rekonsiliasi, Laporan)
- [x] ✅ D2 PPSB Backlog Batch 1–3 — Waiting List, Audit Trail, Helpdesk, Task, Pembatalan, Ekspor Dapodik
- [x] ✅ D9 Portal Ortu Batch 1+2 — Login, Dashboard, Tagihan, Wallet, Izin, Akademik, Boarding, Beasiswa, Laporan
- [x] ✅ D9 Student Portal Batch 1+2 — Auth, Dashboard, Nilai, Absensi, Wallet, LMS, Izin, Boarding, Pengumuman, Kalender
- [x] ✅ D3 Finance Lanjutan Batch 1–4 — Beasiswa, Anggaran+Donasi+KasKecil, Piutang+Denda, JadwalLaporan+DashboardUpdate
- [x] ✅ Executive Dashboard — 8 KPI cards, approval queue, alerts, tren chart, ringkasan 6 domain
- [x] ✅ Admin Config — 5 tab: Pesantren, Pengguna & Akses, Keuangan, Akademik, Info Sistem
- [x] ✅ RoleStaf diperluas 16 → 25 role, seed staf 12 → 21 record
- [x] ✅ D5 Boarding Batch 1–6 — Asrama, Kamar, Inventaris, Alokasi, Izin+GatePass, Kedisiplinan, Kegiatan, UKS, Paket, Cross Domain, Store Split, Laporan+Admin (Batch 6)
- [x] ✅ D6 HR/SDM Batch 1–4 — Master Data Karyawan, Portal Karyawan (Login/Dashboard/Profil/Dokumen), Absensi+Cuti, Payroll, Resign, Laporan HR
- [ ] Verifikasi semua modul baru di browser
- [x] ✅ Manajemen Aset Batch 1–3 — Dashboard, Daftar Aset, Kategori, Work Order, Booking, Penyusutan, Laporan
- [x] ✅ Sidebar Refactor — Main sidebar accordion+minimize (slim mode), semua module sidebar accordion (Finance/Akademik/Commerce/Boarding/Aset)
- [x] ✅ KDS Batch 1+2 — Dashboard, Tampilan Koki, Monitor Kepala, Konfigurasi, Dashboard Harian, Laporan Harian, Integrasi POS
- [x] ✅ Commit semua perubahan session ini
- [x] ✅ Gap analysis world best practice — 3 modul (PPSB, Keuangan, Unit Usaha+KDS) → PATCH_LIST.md
- [x] ✅ Workshop slides diverifikasi ulang ke codebase → workshop-ppsb.md, workshop-keuangan.md, workshop-unit-usaha.md
- [x] ✅ KDS PATCH-01 per-station routing — chip selector stasiun, filter order, localStorage persistence
- [x] ✅ KDS PATCH-02 audio alert — Web Audio API OscillatorNode, beep 1× order baru, 2× >15 mnt, mute/unmute
- [x] ✅ MasterSantri / Buku Induk revamp — extend interface (GolonganDarah, StatusMasterSantri + LULUS, Fase 2+3 fields, prestasi[], catatan_kesehatan[]), 4-tab modal detail (Profil/Dokumen/Kesehatan/Riwayat), badge kelengkapan per baris, filter LULUS, tombol WhatsApp
- [x] ✅ AuditTrailSantriPage — log semua mutasi master santri (reads db.auditLog target MasterSantri)
- [x] ✅ Portal Ortu DaftarUlangOrtuPage — konfirmasi daftar ulang dengan form + aksi (backlog "tombol belum ada aksi" selesai)
- [x] ✅ Fix Boarding Alokasi Santri menampilkan ID mentah (santri-akd-001/002)
- [x] ✅ Session 10 — POS refactor modular (KasirPage dipecah 8 komponen), Commerce Laporan baru (Margin/Waste/Konsinyasi), Procurement Laporan + rating supplier, partial receive, DB arrays baru (modifierProduk/ratingSupplier/templateOrderFavorit/notaKredit/posCounter)
- [x] ✅ Session 11 Batch G1-G4 — POS logic fixes (guard stok, batas promo, expiry hold), Procurement workflow (partial receive, approval PO + RBAC, upload invoice), Commerce intel (estimasi MTO, stok alert, rekon konsinyasi), Export+Integration (CSV export semua laporan, NotaKredit bridge, batch waste, histori harga sparkline, drill-down penjualan)
- [x] ✅ Finance — JurnalOtomatisPage (baru, aktif), CoA modal edit nama akun, KasKecilPage ganti alert()→toast, PengeluaranTab audit trail dari session, printLaporan() utility, tombol Cetak di Laporan/Neraca/ArusKas
- [x] ✅ CMS Batch 1–3 — Artikel+Pengumuman+Approval, Media Library, Galeri (panel+portal), Banner, Halaman Statis+Redirects+Revisi, Dashboard CMS (6 KPI+chart+log), Export CSV artikel, Log Aktivitas CMS (filter+export), Guard concurrent approval. DB: logAktivitasCMS (6 seed). Portal: /galeri /halaman. Panel: /cms/*

### P1 — Next
- [x] ✅ D5 Boarding selesai (Batch 1–6)
- [x] ✅ D6 HR/SDM selesai (Batch 1–4)

### Urutan setelah P1 selesai
- P3: D1 IAM, ~~CMS~~ ✅, Alumni, Library, ~~Aset~~ ✅, Notifikasi, ~~KDS~~ ✅, Offline Mode
- P4: Multi-tenant, AI

### UX Audit Track
> Referensi lengkap: UX_AUDIT.md
> Benchmark: Nielsen's 10 Heuristics + konteks aktor pesantren

**Status audit per modul:**

| Modul | Audit | Issues Kritis | Issues Minor |
|-------|-------|---------------|--------------|
| KDS | ✅ Selesai (session 8) | 0 | 4 (KDS-01–04) |
| Commerce Dashboard | ✅ Selesai (session 8) | 0 | 1 (COM-01) |
| POS / Kasir | ✅ Selesai (session 8) | 1 (POS-01) | 2 (POS-02–03) |
| Finance Dashboard | ✅ Selesai (session 8) | 0 | 0 |
| Finance Tagihan | ✅ Selesai (session 8) | 0 | 0 |
| Finance Pengeluaran | ✅ Selesai (session 8) | 0 | 1 (FIN-01) |
| PPSB Data Pendaftar | ✅ Selesai (session 8) | 0 | 1 (PPSB-01) |
| PPSB Seleksi & Nilai | ✅ Selesai (session 8) | 0 | 1 (PPSB-02) |
| Executive Dashboard | ✅ Selesai (session 8) | 1 (EXEC-01) | 2 (EXEC-02–03) |
| Akademik | 🔲 Belum | — | — |
| Boarding | 🔲 Belum | — | — |
| HR/SDM | 🔲 Belum | — | — |
| Procurement | 🔲 Belum | — | — |
| Aset | 🔲 Belum | — | — |
| Payment Gateway | 🔲 Belum | — | — |
| Portal Ortu | 🔲 Belum | — | — |
| Student Portal | 🔲 Belum | — | — |

**Issues kritis yang harus difix:**

| ID | Modul | Issue |
|----|-------|-------|
| ~~EXEC-01~~ | ~~Executive Dashboard~~ | ~~`TODAY` & `THIS_MONTH` hardcoded '2026-03-20' — dashboard tidak live~~ ✅ Fixed |
| ~~POS-01~~ | ~~POS / Kasir~~ | ~~Error handling pakai native `alert()`~~ ✅ Fixed session 11 — semua alert() di KasirPage sudah dihapus |

---

### Patch Track — World Best Practice Gaps
> Referensi lengkap: PATCH_LIST.md
> Gap analysis baru dilakukan untuk 3 modul. Modul lain belum dianalisis.

**Status gap analysis per modul:**

| Modul | Gap Analysis | Patch Tersedia |
|-------|-------------|----------------|
| D2 PPSB | ✅ Selesai (session 8) | PATCH-07 (template surat) |
| D3 Keuangan | ✅ Selesai (session 8) | PATCH-03 (expenditure approval), PATCH-06 (wallet staf) |
| D6 Unit Usaha + KDS | ✅ Selesai (session 8) | PATCH-01 (per-station routing), PATCH-02 (audio alert), PATCH-04 (item modifiers), PATCH-05 (table management) |
| D4 Akademik | 🔲 Belum | — |
| D5 Boarding | 🔲 Belum | — |
| D6 HR/SDM | 🔲 Belum | — |
| D6 Procurement | 🔲 Belum | — |
| Manajemen Aset | 🔲 Belum | — |
| D9 Portal Ortu | 🔲 Belum | — |
| D9 Student Portal | 🔲 Belum | — |
| Executive Dashboard | 🔲 Belum | — |
| Payment Gateway | 🔲 Belum | — |

**Status patch (dari modul yang sudah dianalisis):**

| Patch | Modul | Deskripsi | Status |
|-------|-------|-----------|--------|
| PATCH-01 | KDS | Per-station order routing | ✅ Done session 9 — chip selector, localStorage, filter order per stasiun |
| PATCH-02 | KDS | Audio alert | ✅ Done session 9 — Web Audio API OscillatorNode, beep 1×/2×, mute/unmute |
| PATCH-03 | Keuangan | Expenditure approval workflow | 🔲 Journey map belum dibuat |
| PATCH-04 | POS + KDS | Item-level modifiers | ✅ Done session 10 — modifierProduk array di db.ts, PosQtyModal handle modifier |
| PATCH-05 | POS | Table management | 🔲 Journey map belum dibuat |
| PATCH-06 | Keuangan + POS | Wallet staf / guru | 🔲 Journey map belum dibuat |
| PATCH-07 | PPSB | Template surat per lembaga | 🔲 Journey map belum dibuat |
| PATCH-08 | PPSB | Notifikasi otomatis | ⏳ Defer — D8 P3 |
| PATCH-09 | Keuangan | Real-time bank sync | ⏳ Defer — Bobi |
| PATCH-10 | Keuangan | AI anomaly detection | ⏳ Defer — P4 |
| PATCH-11 | POS | WebSocket KDS realtime | ⏳ Defer — Bobi |

---

## Tentang Project Ini

Pesantren OS adalah sistem manajemen terpadu untuk Pesantren Madinatunnajah.
Dibangun sebagai **monorepo** dengan dua aplikasi terpisah dan satu shared package.

```
pesantren-os/
├── apps/portal/        ← Publik. Calon santri daftar, upload, bayar, cek status.
├── apps/panel/         ← Internal. Staf verifikasi, nilai, commit, tagihan, POS.
└── packages/shared/    ← Types, Mock DB, Utils. JANGAN duplikasi di tempat lain.
```

**Stack:** React + TypeScript + Zustand + Tailwind + Vite  
**Auth:** Dua konteks terpisah — portal (calon santri) dan panel (staf)  
**Data:** Mock DB sekarang → Supabase nanti. Hanya `packages/shared/src/mock/db.ts` yang diganti.

---

## Aturan #1 — Store Ownership

Setiap entitas data HANYA boleh dimiliki oleh SATU store.
Tidak boleh ada store yang menyimpan data milik domain lain.

| Data | Store yang Memiliki | Lokasi |
|------|--------------------|----|
| `CalonSantri`, `Pendaftaran`, `DokumenPendaftaran`, `HasilUjian`, `Kelulusan`, `KonfigurasiGelombang`, `Jalur` | `admissionStore` | `apps/panel/src/store/` |
| `MasterSantri`, `OrangTuaSantri`, `RiwayatKelas` | `masterSantriStore` | `apps/panel/src/store/` |
| `Tagihan`, `Pembayaran`, `WalletSantri`, `TransaksiWallet`, `JurnalAkuntansi` | `financeStore` | `apps/panel/src/store/` |
| `Outlet`, `Produk`, `Stok`, `TransaksiPOS`, `Konsinyasi`, `Resep`, `BahanBaku`, `PurchaseOrder`, `ResepProduksi`, `MutasiBahanBaku`, `BatchProduksi`, `OrderMTO`, `WasteLogProduksi` | `commerceStore` | `apps/panel/src/store/` — implementasi dipecah ke `commerceStoreProduksi.ts` (bukan store terpisah, di-spread ke `useCommerceStore`) |
| `TahunAjaran`, `KalenderAkademik`, `Kelas`, `MataPelajaran`, `JadwalPelajaran`, `Absensi`, `Nilai`, `Remedial`, `JurnalKelas`, `CatatanAnekdot`, `Rapor`, `BankSoal`, `Ujian`, `Ekskul`, `PengajaranAssignment`, `SlotJadwal`, `AbsensiRecord`, `NilaiSantri`, `NilaiAkhir`, `RemedialRecord`, `StatusRapor`, `RekorKenaikanKelas`, `SetoranHafalan`, `NilaiEkskul`, `JobImportNilai`, `JobEkspor` | `academicStore` | `apps/panel/src/store/` |
| `Asrama`, `Kamar`, `InventarisKamar`, `Izin`, `QRGatePass`, `Pelanggaran`, `Reward`, `KegiatanAsrama`, `PresensiKegiatan`, `KunjunganUKS`, `StokObat`, `RujukanEksternal`, `PaketKiriman`, `DataKesehatanDasar`, `LaporanKerusakan` | `boardingStore` | `apps/panel/src/store/` |
| `KategoriAset`, `Aset`, `MutasiAset`, `WorkOrderAset`, `BookingFasilitas`, `PenyusutanAset`, `LaporanKerusakanBoarding` | `asetStore` | `apps/panel/src/store/asetStore.ts` |
| `KoleksiBuku`, `Peminjaman` | `libraryStore` (belum dibuat) | P3 |
| `Staf`, `DataGuru`, `Payroll`, `AbsensiStaf`, `Cuti` | `hrStore` | `apps/panel/src/store/` |
| `Alumni`, `DonasiAlumni` | `alumniStore` | `apps/panel/src/store/` |
| `UserStaf`, `SessionStaf` | `authStore` (panel) | `apps/panel/src/store/` |
| `AkunCalonSantri`, `SessionCalonSantri` | `authStore` (portal) | `apps/portal/src/store/` |
| `AkunOrtu`, `SessionOrtu`, `PengajuanBeasiswa` | `authOrtuStore` | `apps/portal/src/store/` — context TERPISAH dari authStore calon santri, key localStorage: `pesantren_os_ortu_session` |
| `MetodePembayaranPGConfig`, `TransaksiPG`, `ReconciliationLog` | no store — baca/tulis `db` langsung dari komponen | `apps/panel/src/pages/payment-gateway/` |

**Kalau butuh data dari domain lain di dalam sebuah store:** TIDAK BOLEH import store lain.
Gunakan parameter fungsi, atau baca dari `db` langsung di komponen, lalu pass sebagai argumen.

---

## Aturan #2 — Cara Akses Data yang Benar

```typescript
// ✅ BENAR — baca dari db langsung di komponen untuk join/query
import { db } from '@shared/index'
const santri = db.masterSantri.find(s => s.id === tagihan.santri_id)

// ✅ BENAR — store hanya mengelola domain-nya sendiri
const { createTagihan } = useFinanceStore()
createTagihan({ santri_id, nominal, tipe })

// ❌ SALAH — store mengakses store lain
// financeStore TIDAK BOLEH import useAdmissionStore

// ❌ SALAH — duplikasi data
// financeStore TIDAK BOLEH menyimpan nama_santri di dalam objek Tagihan
```

---

## Aturan #3 — Mock DB adalah Single Source of Truth

File: `packages/shared/src/mock/db.ts`

- Semua seed data ada di sini.
- Store TIDAK BOLEH punya seed data sendiri (array hardcoded di initialState).
- Store hanya boleh **query** dan **mutate** array dari db.ts.
- Ketika Supabase siap, HANYA file ini yang diganti. Store tidak perlu disentuh.

```typescript
// ✅ BENAR — store query dari db
import { db } from '@shared/index'
const getPendaftaran = () => db.pendaftaran.filter(p => p.status === 'SUBMITTED')

// ❌ SALAH — data hardcoded di store
const useAdmissionStore = create(() => ({
  pendaftaran: [{ id: 'pend-001', ... }] // JANGAN ini
}))
```

---

## Aturan #4 — Cross-Domain Contract (Domain 7)

Satu-satunya titik di mana data berpindah antar domain adalah **Onboarding ke Buku Induk**.
Ini adalah operasi ATOMIK — semua atau tidak sama sekali.

```
admissionStore.commitSantri(pendaftaranId)
  → buat MasterSantri (masuk ke masterSantriStore / db.masterSantri)
  → update Pendaftaran.status → 'AKTIF' (tetap di admissionStore)
  → buat Tagihan SPP pertama (masuk ke financeStore / db.tagihan)
  → buat WalletSantri (masuk ke financeStore / db.wallet)
  → tulis AuditLog
```

Fungsi ini ada di `PpsbOnboardingPage.tsx`.
Jangan pindahkan logika ini ke store manapun tanpa diskusi dulu.

---

## Aturan #5 — Shared Package

`packages/shared/src/` berisi:
- `types/index.ts` — semua TypeScript types/interfaces
- `mock/db.ts` — semua seed data
- `lib/utils.ts` — formatRupiah, formatTanggal, generateId, dll

**Aturan:**
- Kalau butuh type baru → tambah di `packages/shared/src/types/index.ts`
- Kalau butuh utility baru → tambah di `packages/shared/src/lib/utils.ts`
- JANGAN buat file types lokal di dalam `apps/portal` atau `apps/panel`
- JANGAN duplikasi interface yang sudah ada di shared

Import path yang benar:
```typescript
import type { MasterSantri } from '@shared/types'
import { db, formatRupiah } from '@shared/index'
```

**PENTING — cara export db yang benar di `packages/shared/src/index.ts`:**
```typescript
export { db } from './mock/db'   // ✅ BENAR
export * as db from './mock/db'  // ❌ SALAH — membungkus jadi namespace, bukan named export
```

**PENTING — cara import di dalam `utils.ts` atau file lain dalam shared package:**
```typescript
// db.ts mengeksport individual const, BUKAN export const db = {...}
// Jadi import langsung per-array yang dibutuhkan:
import { akunCalonSantri, calonSantri, pendaftaran, dokumenPendaftaran } from '../mock/db'

// JANGAN:
import { db } from '../mock/db'  // ❌ tidak ada named export 'db' di db.ts
```

---

## Aturan #6 — Dua Auth Context, Jangan Campur

Portal dan Panel punya auth yang benar-benar terpisah.

| | Portal | Panel |
|--|--------|-------|
| Store | `apps/portal/src/store/authStore.ts` | `apps/panel/src/store/authStore.ts` |
| Session type | `SessionCalonSantri` | `SessionStaf` |
| Role | Tidak ada role | `RoleStaf` (RBAC) |
| Login page | `/masuk` | `/login` |

**JANGAN** import authStore portal di panel, atau sebaliknya.

---

## Aturan #7 — Komponen

- Komponen UI generik (Button, Input, Badge, dll) → `packages/shared/src/ui/`
- Komponen spesifik portal → `apps/portal/src/components/`
- Komponen spesifik panel → `apps/panel/src/components/`
- Page-level component → `apps/[app]/src/pages/[domain]/`

Satu file = satu komponen utama. Jangan taruh 3 komponen besar di satu file.

---

## Aturan #8 — Jangan Pernah

```
❌ (window as any).useAnyStore?.getState()   — pernah ada, jangan ulangi
❌ Store import store lain secara langsung
❌ Seed data hardcoded di dalam store
❌ Type yang sama didefinisikan di dua tempat
❌ File yang melebihi 400 baris — pecah jadi komponen lebih kecil
❌ Tambah fitur ke halaman yang belum selesai (domain belum berfungsi end-to-end)
❌ Copy-paste dari codebase lama (pesantrenos-main) tanpa review dulu
❌ Mulai coding domain baru tanpa journey map yang diapprove (Aturan #24)
❌ DoD journey map hanya bilang "tersimpan di database" — harus verifiable di browser (Aturan #25)
❌ Membiarkan fitur dependency kosong tanpa dummy/placeholder (Aturan #27)
❌ Mulai coding domain baru tanpa baca IMPLEMENTATION_PLAN_v2.md — scope bisa meleset (Aturan #31)
❌ Konfirmasi "sudah selesai" tanpa cross-check ke IMPLEMENTATION_PLAN_v2.md terlebih dahulu
❌ Fix modul existing tanpa Step R0-R4 — gunakan retroactive audit, bukan Step 1-3 (Aturan #32)
❌ Hard delete entitas master — selalu gunakan soft delete (Aturan #28)
❌ Membuat journey map untuk fitur infrastruktur teknis murni (Aturan #29)
```

---

## Aturan #9 — 3 Level Konfigurasi

Setiap kali membuat konfigurasi baru, tentukan dulu levelnya. Jangan taruh config di tempat yang salah.

### Level 1 — System Settings (Super Admin only)
*"Kalau ini salah, lebih dari satu domain bisa rusak atau angkanya tidak konsisten."*

Contoh: metode HPP (FIFO/AVG), metode penyusutan aset, mapping CoA default, kebijakan password, durasi sesi, zona waktu, nama/logo pesantren, ambang blokir layanan karena tunggakan, aturan kenaikan kelas global.

**Aturan:** Disimpan di satu tempat terpusat. Semua modul READ dari sini.

### Level 2 — Module Config (Kepala Departemen per domain)
*"Ini keputusan operasional yang hanya berdampak ke satu domain."*

| Domain | Contoh konfigurasi |
|--------|-------------------|
| Finance | Tanggal generate SPP, nominal denda per jenis tagihan, metode cicilan |
| Academic | KKM per mapel per lembaga, bobot nilai per komponen, format rapor |
| Boarding | Poin per kategori pelanggaran, ambang sanksi, jam malam per asrama |
| Commerce | Stok minimum per outlet, persentase bagi hasil konsinyasi |
| Library | Durasi peminjaman, nominal denda per hari |
| Admission | Kuota per gelombang, bobot komponen ujian |

### Level 3 — Operational / Data per-record (User saat bekerja)
*"Ini bukan konfigurasi — ini data atau state transaksi."*

Contoh: limit harian wallet per-santri, preferensi metode bayar per-orang tua, outlet yang dipilih kasir saat buka shift.

### Cara Cepat Menentukan Level

1. Berapa domain terdampak kalau nilai ini berubah? → >1 domain = Level 1
2. Seberapa sering berubah? → Jarang = Level 1 | Per semester = Level 2 | Per transaksi = Level 3
3. Siapa yang paling tahu kalau ini salah? → Super Admin = Level 1 | Kepala dept = Level 2 | User = Level 3

---

## Aturan #10 — Batasan Mock Data (PENTING)

Portal dan panel adalah **dua Vite app yang jalan di port berbeda** (biasanya 5173 dan 5174).

**Konsekuensi yang harus dipahami:**
- `localStorage` TIDAK shared antar port — data yang disimpan di port 5173 tidak terbaca di port 5174
- `db.ts` adalah in-memory ES module — setiap app punya instance sendiri di runtime browser
- Data yang disubmit di portal **tidak akan otomatis muncul di panel** selama masih mock

**Cara yang benar untuk demo:**
- Seed data realistis langsung di `db.ts` — ini yang dibaca kedua app saat build
- Portal = showcase experience calon santri (simulasi journey)
- Panel = operasional nyata dengan data seed yang kaya

**Koneksi realtime portal → panel** hanya bisa dengan Supabase. Ini tugas Bobi.

**JANGAN** coba fix ini dengan `localStorage`, `BroadcastChannel`, atau workaround apapun — melanggar Aturan #3 dan menambah complexity tanpa nilai.

---

## Aturan #11 — Progressive Data Collection (Data Santri)

Data santri dikumpulkan bertahap sesuai fase, tidak sekaligus di awal.

| Fase | Konteks | Data yang Dikumpulkan |
|------|---------|----------------------|
| Pendaftaran | Portal, calon santri isi sendiri | Nama, NIK, TTL, jenis kelamin, asal sekolah, data ortu, alamat |
| Onboarding | Setelah LULUS + konfirmasi daftar ulang | Foto formal, akta verified, KK, data wali selain ortu |
| Masuk Pesantren | Santri aktif, staf yang isi | Riwayat penyakit, golongan darah, alergi, kontak darurat, ukuran seragam |
| Berjalan | Sepanjang aktif | Prestasi, pelanggaran, catatan kesehatan, perkembangan akademik |

**Aturan:**
- Tab Profil di DetailPendaftarModal hanya tampilkan data fase Pendaftaran
- Form data lengkap fase Onboarding masuk D2 PpsbOnboardingPage
- Catatan kesehatan masuk D5 Boarding
- Field untuk fase 2-3 boleh didefinisikan di types sekarang, tapi tidak wajib diisi

---

## Aturan #12 — Modal Detail Pendaftar Scalable per Domain

`apps/panel/src/components/ppsb/DetailPendaftarModal.tsx` adalah komponen yang akan terus berkembang seiring domain baru selesai dibangun.

**Aturan:**
- Setiap domain baru yang punya relasi ke data santri/pendaftar WAJIB menambahkan tab baru ke modal ini setelah domain tersebut selesai end-to-end
- Jangan tambahkan tab sebelum domain-nya benar-benar berfungsi — tab kosong atau data dummy tidak diizinkan
- Progres selalu di posisi tab terakhir

**Roadmap tab:**
| Tab | Domain | Kapan ditambahkan |
|-----|--------|------------------|
| Keuangan | D3 Finance | Setelah tagihan + pembayaran berfungsi |
| Asrama | D5 Boarding | Setelah kamar + izin berfungsi |
| Akademik | D4 Academic | Setelah nilai + absensi berfungsi |
---

### Keputusan Produk — D2 PPSB

**DetailPendaftarModal:**
- 4 tab: Profil, Berkas, Ujian & Nilai, Progres
- Fixed height `max-w-3xl h-[85vh]`, dipecah ke BerkasTab + UjianTab
- Navigasi Prev/Next hanya di Tab Progres (bukan di header)
- WhatsApp kontekstual per tab: Tab Profil (data perlu dilengkapi), Tab Berkas (dokumen ditolak), Header (umum)
- Tab Berkas: split view list + preview placeholder, 3 aksi per dokumen (Terima / Tolak & Revisi / Diskualifikasi), catatan per dokumen wajib jika tolak
- Tab Ujian & Nilai: read-only untuk panitia, penguji input via halaman Penilaian terpisah, Finalkan & Tidak Hadir

**PpsbPenilaianPage:**
- Assignment penguji ke komponen ujian: via seed data (low friction)
- UI assign penguji → masuk backlog D1 System Settings / Module Config
- Komponen ujian configurable per gelombang (`db.komponenUjian`)
- Penguji hanya lihat komponen tugasnya, tidak bisa lihat nilai penguji lain
- Nilai bisa diedit sebelum panitia finalisasi, semua perubahan dicatat di `editLog`
- Finalisasi parsial diizinkan dengan warning — nilai kosong dianggap 0
- Panitia mode: read-only monitor semua komponen + warning jika ada nilai kosong
- RBAC: PENGUJI / PANITIA_PPSB / KOORDINATOR_PPSB / SUPER_ADMIN — role lain redirect ke Dashboard

**LoginPage:**
- Demo box chip-based dengan grouping Staf / Penguji
- Klik chip otomatis isi field email, chip aktif highlight biru
- Grup Staf: Super Admin, Koordinator PPSB, Bendahara, Tim Validasi
- Grup Penguji: Baca Quran, Akademik, Wawancara

**Seed penguji baru:**
- `staf-005`: Ustaz Mansur — PENGUJI Baca Quran (bobot 40%)
- `staf-008`: Ustaz Rasyid — PENGUJI Akademik (bobot 40%)
- `staf-009`: Ustaz Hambali — PENGUJI Wawancara (bobot 20%)

---

### Keputusan Produk — D3 Finance

**Struktur navigasi:** Sub-navigasi berjenjang (sidebar kiri + konten kanan). URL sync via `?section=X&sub=Y`. Bukan flat tab — terlalu banyak fitur.

**Route:** Satu halaman `/finance`. Legacy `?tab=` masih didukung via `legacyTabToSection()`.

**Metode pembayaran:** Tunai, Transfer, Wallet, QRIS

**Pro-rata SPP:** tgl 1-10 = 100% · tgl 11-20 = 66% · tgl 21-31 = 33%

**Akuntansi:** Accrual basis. COA 36 akun standar pesantren (1xxx Aset, 2xxx Liabilitas, 3xxx Ekuitas, 4xxx Pendapatan, 5xxx HPP/Beban Langsung, 6xxx Beban Operasional). Jurnal double-entry otomatis di background, tersimpan di `db.jurnalAkuntansi`.

**Periode akuntansi:** 12 periode per tahun ajaran (Juli–Juni). Status: Buka / Ditutup. Closing wajib run checklist sebelum periode bisa ditutup.

**Cash vs Accrual toggle (Laporan):** Cash = hanya pembayaran diterima. Accrual = Cash + outstanding piutang (tagihan UNPAID/PARTIAL). Label "Demo" — logika accrual penuh tunggu Bobi.

**Wakaf:** Per program (nama, target, progress bar, donatur). Buat program baru. Catat donasi. Status otomatis Selesai jika terkumpul ≥ target.

**Rekonsiliasi bank:** Upload CSV mutasi → auto-detect format (BCA/BSI/Mandiri/BNI) → auto-match ±Rp 1.000 toleransi → selisih → exception workflow. Semua demo berbasis `db.mutasiBankDummy`.

**Fitur demo (bukan full):**
- Anggaran tahunan: tanpa workflow approval
- Cash vs Accrual toggle: estimasi, bukan akrual penuh
- Rekonsiliasi bank: mock CSV, bukan koneksi rekening nyata
- Export laporan: simulasi download file teks
- Filter syariah: toggle ubah presentasi saja
- Zakat mal: estimasi berbasis total pendapatan vs nisab Rp 85jt (85g emas)
- Cash Flow Forecast: proyeksi rata-rata 3 bulan × growth 2%/bln

**Fitur waiting list D3 Fase 2 (bersama Bobi):**
- Payment gateway / Virtual Account
- Rekonsiliasi bank koneksi rekening nyata
- Cash basis vs accrual proper (engine akuntansi)
- Laporan terjadwal via email
- Cicilan / paylater uang pangkal
- Donasi/wakaf via portal ortu
- Kepatuhan syariah penuh
- Konfigurasi kategori dynamic (D1)

**Aktor D3:** Bendahara · Teller · Kepala Keuangan · Pimpinan (laporan & variance)

---

## Color Theme Panel

File config: `apps/panel/tailwind.config.js`

| Token | Hex | Kegunaan |
|-------|-----|---------|
| `primary` | `#2563EB` | Tombol utama, link, highlight |
| `secondary` | `#7C3AED` | Badge, aksen ungu |
| `accent` | `#F59E0B` | Warning, highlight orange |

Setelah update tailwind.config.js, wajib: stop dev server → `npm run dev` ulang → hard refresh browser (`Cmd+Shift+R`).

---

## Aturan #13 — Pre-Build Validation

Sebelum build fitur apapun yang menyangkut workflow,
status, atau integrasi antar domain:

Claude WAJIB menyajikan terlebih dahulu:
- Workflow lengkap (happy path + edge cases)
- Dependensi domain yang terdampak
- Potensi logic gap
- Pertanyaan konfirmasi yang butuh keputusan Gilang

Gilang cukup review dan approve — tidak perlu menjawab
dari nol. Prompt ke Claude Code hanya dibuat setelah
pre-build validation disetujui.

---

## Aturan #14 — Demo-First Development

Semua fitur frontend dikerjakan sebagai demo version yang fungsional, terlepas dari apakah butuh backend atau tidak. Stakeholder harus bisa melihat dan merasakan sistem secara utuh.

**Prinsip:**
- UI/UX dibuat sedekat mungkin dengan versi produksi
- Data menggunakan mock/dummy yang realistis
- Fitur yang butuh backend diberi label eksplisit: badge `"Simulasi"` atau `"Demo"` di komponen terkait
- Logika bisnis yang kompleks (rekon bank, akrual, payment gateway) boleh disederhanakan asal jujur
- Saat Bobi masuk, yang diubah hanya lapisan data (`db.ts` → API call), bukan UI/UX

**Yang TIDAK boleh:**
```
❌ Tombol yang tidak berfungsi sama sekali tanpa label
❌ Placeholder kosong tanpa konten demo
❌ Fitur yang over-promise (terlihat production-ready padahal logic salah)
```

---

## Aturan #15 — Feature Definition Protocol

Sebelum membangun fitur apapun, Claude harus mendefinisikan 8 poin berikut. Jika informasi belum cukup, Claude bertanya ke user sampai semua poin terjawab. Jawaban tidak perlu ringkas — lebih detail lebih baik, konteks tidak boleh hilang.

1. **Deskripsi**
   Apa fitur ini secara keseluruhan? Apa masalah yang diselesaikan dan bagaimana cara kerjanya secara umum?

2. **Siapa yang pakai**
   Bukan nama role teknisnya, tapi konteks orangnya. Siapa, dalam situasi apa, dengan tujuan apa mereka membuka halaman ini?

3. **Apa yang bisa dilakukan**
   Apakah ini halaman untuk lihat saja, atau ada aksi? Kalau ada aksi, apa saja aksinya dan bagaimana alurnya dari awal sampai selesai?

4. **Informasi utama**
   Kalau halaman ini dibuka pertama kali oleh pimpinan atau stakeholder, data atau angka apa yang harus langsung terlihat dan bermakna?

5. **Alur antar orang**
   Apakah ada workflow yang melibatkan lebih dari satu orang? Misalnya A input → B approve → C eksekusi? Atau satu orang bisa selesaikan sendiri dari awal sampai akhir?

6. **Kalau data kosong**
   Kalau fitur ini dibuka dan belum ada data sama sekali, apakah masih berguna? Atau hanya bermakna setelah ada data dari proses lain?

7. **Bergantung ke data mana**
   Fitur ini butuh data dari mana? Data santri aktif? Tagihan? Staf? Atau berdiri sendiri tanpa bergantung ke fitur lain?

8. **Versi demo**
   Bagian mana yang bisa disimulasikan sepenuhnya tanpa backend? Bagian mana yang perlu disederhanakan dengan label "Simulasi" atau "Demo"? Bagian mana yang defer ke Bobi?

---

## Aturan #16 — Domain Boundary Checklist

Sebelum memasukkan fitur ke domain manapun, Claude wajib verifikasi 3 hal berikut:

1. **Store ownership**
   Data yang dibutuhkan fitur ini dimiliki store mana? Kalau butuh data dari store domain lain, fitur ini tidak boleh dieksekusi sebelum domain tersebut selesai — atau dibatasi scope-nya supaya tidak menyentuh data domain lain.

2. **Aktor yang tepat**
   Siapa yang menggunakan fitur ini? Kalau aktornya adalah orang tua atau calon santri → masuk Portal (D9), bukan Panel. Kalau aktornya adalah pimpinan yang membutuhkan lintas domain → pertimbangkan D11 Analytics. Kalau aktornya adalah staf operasional satu domain → masuk domain tersebut.

3. **Data dependency**
   Kalau fitur ini butuh data dari domain lain yang belum selesai, ada 3 pilihan:
   a. Defer sampai domain tersebut selesai
   b. Buat preview dengan badge "Segera Hadir — menunggu modul [X] selesai"
   c. Batasi scope ke data yang sudah tersedia, tambahkan sisanya setelah domain lain selesai

### Aturan #17 — Struktur Prompt ke Claude Code

Setiap prompt yang dikirim ke Claude Code wajib 
mengandung 5 bagian berikut secara berurutan. 
Jangan kirim prompt tanpa salah satu bagian ini.

---

#### Bagian 1 — Konteks & Posisi
Jelaskan posisi batch/fitur ini dalam keseluruhan 
project. Batch mana yang sudah selesai, apa yang 
sedang dikerjakan, dan apa keterkaitannya dengan 
yang sudah ada.

Contoh:
"Kerjakan D3 Finance Batch 2. Batch 1 sudah 
selesai — struktur navigasi berjenjang sudah ada, 
COA sudah ada, Periode Akuntansi sudah ada."

---

#### Bagian 2 — Perintah Baca Dulu (Wajib)
Sebelum menulis satu baris kode pun, Claude Code 
wajib membaca file-file berikut:

Selalu baca:
- CLAUDE.md
- packages/shared/src/types/index.ts
- packages/shared/src/mock/db.ts
- apps/panel/src/App.tsx
- apps/panel/src/layouts/PanelLayout.tsx

Tambahkan juga file spesifik yang akan 
dimodifikasi. Contoh:
- apps/panel/src/pages/finance/FinancePage.tsx
  (kalau akan diubah)
- apps/panel/src/pages/finance/tabs/TagihanTab.tsx
  (kalau akan diubah)

---

#### Bagian 3 — Spesifikasi Fitur
Untuk setiap fitur yang dikerjakan, jelaskan:
- Nama file baru yang dibuat (path lengkap)
- Tampilan UI: layout, komponen utama, kolom 
  tabel, field form, modal
- Logika bisnis: kalkulasi, validasi, 
  kondisi yang perlu ditangani
- Seed data: array baru di db.ts, nama field, 
  contoh data minimal 3-5 item yang realistis
- TypeScript type baru: nama interface, 
  field lengkap dengan tipe data

---

#### Bagian 4 — Perintah Update File Terkait
Setelah fitur selesai, wajib update:
- packages/shared/src/index.ts
  → export type dan util baru
- apps/panel/src/App.tsx
  → tambah route baru
- apps/panel/src/layouts/PanelLayout.tsx
  → tambah menu baru sesuai struktur navigasi
- packages/shared/src/types/index.ts
  → tambah type baru (kalau belum ada di 
    Bagian 3)
- packages/shared/src/mock/db.ts
  → tambah seed data baru (kalau belum ada 
    di Bagian 3)

---

#### Bagian 5 — Constraints
Selalu sertakan constraints berikut di setiap 
prompt:
- Max 400 baris per file — pecah jika perlu 
  (Aturan #8)
- 0 TypeScript error sebelum selesai
- persistDb() setelah setiap perubahan data
- Semua type baru di 
  packages/shared/src/types/index.ts
- Semua seed data di 
  packages/shared/src/mock/db.ts
- Jangan ubah fitur yang sudah berfungsi
- Jangan hardcode data di komponen atau store
- Jurnal otomatis wajib referensikan kode 
  akun dari db.chartOfAccounts (khusus D3)

### Aturan #18 — Standar Kualitas Prompt ke Claude Code

Setiap prompt wajib punya 5 bagian (Aturan #17) 
DAN memenuhi standar kualitas berikut di setiap bagian:

---

#### Bagian 1 — Konteks & Posisi
Wajib menyebutkan:
- Batch/fitur apa yang sudah selesai sebelumnya
- File mana yang akan disentuh dan kenapa
- Apa kaitannya dengan fitur yang sudah ada
- Apakah ada pelajaran dari OS v1 yang relevan
  (jika ada fitur serupa di v1, sebutkan apa yang 
  bermasalah di v1 dan bagaimana v2 menghindarinya)

---

#### Bagian 2 — Baca Dulu
Wajib menyebutkan:
- File yang akan DIMODIFIKASI (bukan cuma dibaca)
- File yang menjadi DEPENDENSI data
- Tidak boleh ada file yang dimodifikasi tanpa 
  masuk di daftar ini

---

#### Bagian 3 — Spesifikasi Fitur
Untuk setiap fitur, wajib ada:

3a. UI & Layout
- Struktur halaman, komponen utama
- Kolom tabel, field form, modal

3b. Happy Path — WAJIB dalam format Interaction Script, bukan feature checklist

Untuk setiap fitur, deskripsikan sebagai urutan interaksi per klik:
- User melakukan X di komponen Y
  → sistem merespons Z
  → user melihat/merasakan W

DILARANG menulis feature checklist:
  ❌ "toolbar: H1, H2, H3, Bold, Italic, Image"

WAJIB tulis interaction script:
  ✅ "User klik tombol Image di toolbar
      → modal MediaPickerModal terbuka (2 tab: Library / Upload)
      → user klik gambar di tab Library
      → modal tutup, gambar diinsert di posisi kursor dengan syntax ![nama](url)
      → state konten diupdate"

Sedetail mungkin — per klik, per modal yang terbuka, per validasi yang terjadi.
Setiap langkah yang jawabannya masih vague = spec yang belum selesai.

3c. Edge Cases & Error Handling
- Apa yang terjadi kalau data kosong?
- Apa yang terjadi kalau validasi gagal?
- Apa yang terjadi kalau ada konflik data?
- Pesan error yang ditampilkan ke user

3d. Relasi ke fitur/modul lain
- Data apa yang dibaca dari domain lain?
- Perubahan di fitur ini berdampak ke mana?
- Interface contract apa yang perlu disiapkan 
  untuk domain yang belum selesai?

3e. Seed Data
- Array baru di db.ts
- Minimal 3–5 item realistis dengan variasi status
- Foreign key harus konsisten antar array

3f. TypeScript Types
- Interface baru lengkap dengan semua field
- Union types untuk status/enum

3g. Cross-file Dependencies — WAJIB diisi sebelum coding dimulai
Checklist yang harus di-trace manual sebelum prompt dikirim:
□ Route baru → sudah terdaftar di App.tsx
□ Store method baru → sudah dipanggil dari komponen UI (bukan hanya dibuat)
□ Status/state baru → ada tombol/aksi UI untuk mengeksekusinya
□ Log entry → ditulis di SEMUA action yang relevan, bukan hanya satu titik
□ Constraint bisnis (limit, max, min) → validasi ada di store DAN di UI
□ Field di TypeScript type → ada di form UI
□ window.open / navigate ke route → route tujuan terdaftar di App.tsx

3h. Role Variations — untuk setiap form/halaman utama
Sebutkan UI apa yang berbeda berdasarkan role:
  "Jika session.role === 'X': tampilkan [tombol/panel Y] yang tidak tersedia untuk role lain"
Kalau tidak ada perbedaan UI per role → tulis eksplisit "UI sama untuk semua role".

---

#### Bagian 4 — Update File Terkait
Wajib menyebutkan:
- packages/shared/src/index.ts (export baru)
- apps/panel/src/App.tsx (route baru)
- apps/panel/src/layouts/PanelLayout.tsx (menu baru)
- File lain yang terdampak perubahan data/type

---

#### Bagian 5 — Constraints
Selalu sertakan:
- Max 400 baris per file (Aturan #8)
- 0 TypeScript error sebelum selesai
- persistDb() setelah setiap perubahan data
- Semua type baru di types/index.ts
- Semua seed data di mock/db.ts
- Jangan ubah fitur yang sudah berfungsi
- Jangan hardcode data di komponen atau store
- Jurnal otomatis wajib referensikan COA (khusus D3)

Tambahkan constraints spesifik per fitur jika ada
aturan bisnis yang tidak boleh dilanggar.

---

### Aturan #19 — Verifikasi Browser Wajib Setelah Setiap Fix

Setiap fix yang diklaim "selesai" oleh Claude Code
wajib diverifikasi langsung di browser sebelum
dianggap done. Verifikasi minimal:

- **persistDb:** cek `localStorage.getItem('pesantren_os_db')`
  via DevTools — pastikan semua array domain yang baru
  masuk tersimpan
- **Routing/halaman:** navigasi langsung ke URL,
  screenshot hasilnya
- **Tombol/modal:** klik tombolnya, lihat apakah modal
  muncul dan berfungsi

Jangan percaya laporan Claude Code tanpa verifikasi —
Claude Code bisa bilang "selesai" tapi ada yang terlewat
(contoh: persistDb Commerce tidak include array baru).

---

### Aturan #20 — Setiap Array Baru di db.ts Wajib Masuk 3 Tempat

Setiap kali domain baru menambahkan array ke db.ts,
wajib cek 3 tempat sekaligus:

1. **db.ts** — array-nya ada dan berisi seed data
2. **`export const db = {...}` di db.ts** — array baru
   masuk ke object db
3. **`persistDb()` dan `loadDb()` di utils.ts** — array
   baru di-serialize dan di-restore

Kalau salah satu terlewat, data hilang saat refresh.
Ini yang terjadi di D6 Commerce.

---

### Aturan #21 — Sub-menu Sidebar Harus Mencerminkan Realitas

Sub-menu di sidebar hanya boleh ada jika ada halaman
atau aksi yang bisa diakses. Dilarang membuat sub-menu
yang mengarah ke placeholder "Segera Hadir" untuk fitur
yang sudah diimplementasikan di tempat lain
(misalnya sebagai modal).

Kalau fitur sudah ada sebagai modal yang dipanggil
dari halaman lain:
- Hapus sub-menu-nya dari sidebar, ATAU
- Redirect sub-menu ke halaman induknya dengan info
  konteks yang jelas

---

### Aturan #22 — Cek Duplikat Sebelum Membuat Halaman Baru

Sebelum membuat halaman baru, wajib tanya:

> "Apakah fitur ini sudah ada di halaman lain,
> atau seharusnya menjadi bagian dari halaman
> yang sudah ada?"

Contoh kasus yang terjadi:
- Catat Pembayaran → seharusnya modal di Daftar
  Tagihan, bukan halaman standalone
- Konfirmasi Transfer → idem
- Bank Statement Import → seharusnya fitur di dalam
  Upload Mutasi CSV, bukan halaman terpisah

Prompt ke Claude Code wajib menyebutkan apakah ini
**halaman baru** atau **fitur tambahan di halaman
yang sudah ada**.

---

### Aturan #23 — Filter UI Harus Sinkron dengan Data yang Ada

Setiap filter dropdown/select wajib mencakup semua
kemungkinan nilai yang ada di data. Kalau ada status
baru di db.ts, filter di UI harus diupdate bersamaan —
bukan belakangan.

Checklist saat menambah status/enum baru di
`packages/shared/src/types/index.ts`:

- [ ] Seed data di db.ts sudah pakai nilai baru
- [ ] Filter dropdown di semua halaman yang relevan
  sudah include nilai baru
- [ ] Badge/label di tabel sudah handle nilai baru
  (tidak blank/undefined)

---

### Aturan #24 — Journey Map Wajib Sebelum Coding Domain Baru

Sebelum mulai coding domain apapun, wajib selesaikan 3 step berikut
secara berurutan dan sudah diapprove Gilang:

**Step 1 — Lifecycle:** Petakan lifecycle semua entitas utama domain.
Setiap entitas harus punya: state awal, transisi, state akhir/arsip.

**Step 2 — Identifikasi Skenario:** Dari lifecycle, list SEMUA skenario
potensial. Setiap transisi state kritis = satu skenario. Jangan batasi
jumlah. Output: daftar bernomor per cluster. Tunggu approval sebelum lanjut.

**Step 3 — Journey Map:** Tulis journey map untuk semua skenario approved.
Format per skenario: Aktor Utama, Trigger, Langkah (A-Z), State Akhir,
Edge Case Internal, Edge Case Cross-Domain, Definition of Done.

**DILARANG:** Lompat ke coding tanpa 3 step ini selesai dan diapprove.

---

### Aturan #25 — 4 Aturan Wajib di Setiap Skenario Journey Map

Setiap skenario wajib memenuhi 4 hal:

1. **Tandai dependency cross-domain** dengan format `[DEPENDENCY: Domain X P-sekian]`
   Contoh: `[DEPENDENCY: Asset P3]`, `[DEPENDENCY: HR/SDM P2]`

2. **Edge case cross-domain harus eksplisit** — bukan hanya happy path.
   Apa yang terjadi kalau domain lain belum ada / koneksi gagal?

3. **Definition of Done harus verifiable di browser** — bukan "tersimpan di database".
   ✅ Benar: "Status izin berubah jadi 'Disetujui' dan muncul di dashboard musyrif"
   ❌ Salah: "Data tersimpan di db.izin"

4. **Skenario ditulis dari sudut pandang aktor spesifik** — bukan sudut pandang sistem.
   Mulai dari: siapa yang melakukan apa, dalam kondisi apa, dengan tujuan apa.

---

### Aturan #26 — Volume Per Step Diperbesar, Tapi Jangan Digabung

Saat mengerjakan journey map, tingkatkan volume per step:
- Step 1: Minta semua entitas sekaligus dalam satu output
- Step 2: Minta semua skenario sekaligus, kelompokkan per cluster
- Step 3: Tulis 10–15 skenario per batch, approval setelah tiap cluster

**Yang tidak boleh:** Gabungkan Step 1 + 2 + 3 dalam satu perintah.
Setiap step butuh review dan koreksi sebelum lanjut ke step berikutnya.

---

### Aturan #27 — Fitur dengan Dependency Wajib Ada Dummy di Dashboard

Fitur yang butuh domain lain yang belum selesai tidak boleh dibiarkan kosong.
Wajib implementasikan versi dummy/placeholder:

- Tombol atau fitur yang bisa diklik di dashboard domain yang sedang dikerjakan
- Data tersimpan di domain sendiri dulu (hardcode / mock di db.ts)
- Label/badge: `"Menunggu modul [X] — integrasi penuh di P-sekian"`

**Contoh penerapan:**
- D5 Boarding "Laporkan Kerusakan" → [DEPENDENCY: Asset P3]
  → Tombol tetap ada, form bisa disubmit, data masuk ke `db.laporanKerusakan`
  → Badge: "Akan terintegrasi dengan modul Asset saat selesai"
- D5 Boarding "Inventaris Kamar" → [DEPENDENCY: Asset P3]
  → Tampilkan tabel dari data lokal, badge "Sync dengan Asset (P3)"

Jangan pernah menghilangkan fitur hanya karena dependency-nya belum ada.

---

### Aturan #28 — Soft Delete untuk Semua Entitas Master

Semua entitas master menggunakan soft delete — bukan hard delete.

```typescript
// ✅ BENAR — soft delete
interface Asrama {
  id: string
  nama: string
  isActive: boolean  // false = nonaktif, data tetap ada
}

// ❌ SALAH — hard delete
db.asrama = db.asrama.filter(a => a.id !== targetId)
```

Berlaku untuk: Asrama, Kamar, Produk, Bahan Baku, Resep, Guru, Staf, Mapel,
Kelas, Program Wakaf, Jenis Tagihan, dan semua entitas master lainnya.

Data historis yang sudah mengacu ke entitas yang dinonaktifkan tetap valid
dan tidak boleh hilang.

---

### Aturan #29 — Fitur Infrastruktur Teknis Skip dari Journey Map

Fitur infrastruktur murni tidak perlu journey map bisnis:

**SKIP dari journey map:**
- Backup data periodik
- Reset password (milik D1 IAM, bukan domain lain)
- Sinkronisasi server / database migration / deployment pipeline

**HARUS punya journey map (bukan infrastruktur):**
- Migrasi data tahun ajaran baru (proses bisnis dengan aktor nyata)
- Sinkronisasi data antar domain (alur bisnis cross-domain)
- Export Dapodik/EMIS (proses bisnis dengan aktor dan trigger jelas)

---

### Aturan #30 — Skenario Dependency Lintas Domain: Tulis, Tandai, Jangan Skip

Saat skenario punya dependency ke domain lain yang belum selesai,
jangan skip. Tulis dari sudut pandang domain yang sedang dikerjakan.

Format:
```
AKTOR UTAMA: [aktor di domain ini]
[DEPENDENCY: Domain X P-sekian]

Langkah:
A. [apa yang terjadi di domain ini]
B. Sistem kirim/terima data ke/dari [Domain X] → [DEPENDENCY: belum tersedia]
   Sementara: data mock/dummy digunakan.
C. [lanjutan alur di domain ini]

DEFINITION OF DONE:
☐ [hal yang verifiable di domain ini sekarang]
☐ [hal yang pending setelah Domain X selesai — tandai (pending)]
```

Contoh: D5 Boarding Skenario 88 (sinkronisasi musyrif dari HR/SDM)
→ Tulis dari sudut pandang Boarding: apa yang terjadi di Boarding
  saat data musyrif masuk/berubah? Bukan dari sudut pandang HR/SDM.

---

### Aturan #31 — Wajib Baca 4 Dokumen Sebelum Bikin Prompt Coding

Setiap kali akan membuat prompt coding untuk domain/batch
baru ke Claude Code, wajib baca dulu secara berurutan:

1. **CLAUDE.md** — kontrak arsitektur, store ownership, semua aturan
2. **IMPLEMENTATION_PLAN_v2.md** — scope batch yang harus dikerjakan.
   Semua item yang tertulis di sana WAJIB masuk ke prompt — tidak boleh sebagian.
3. **Journey map skenario** — untuk domain yang akan dikerjakan.
   Pastikan happy path, edge case, dan DoD dari journey map tercermin di prompt.
4. **packages/shared/src/types/index.ts** dan **db.ts** — untuk
   menghindari duplikasi type dan seed data yang sudah ada.

**DILARANG:** membuat prompt hanya dari memori atau ringkasan percakapan.
Selalu baca dokumen aslinya.

**Konsekuensi jika dilanggar:** Scope akan meleset — ada fitur yang
terlewat dari implementation plan dan baru ketahuan setelah coding selesai.

---

### Aturan #32 — Retroactive Audit untuk Modul Existing

Modul yang sudah selesai dikoding tetap bisa punya gap karena:
- Prosedur Step 1-3 belum ada atau belum sempurna saat modul dibuat
- Best practice berevolusi seiring project berkembang

Untuk modul existing yang perlu diperbaiki, ikuti Step R (bukan Step 1-3):

- **Step R0 — Audit**: 10-question framework + Explore agent membaca kode
- **Step R1 — Delta**: Bandingkan current state vs ideal (hanya yang berbeda)
- **Step R2 — Patch List**: Daftar skenario yang hilang/salah (bukan semua skenario)
- **Step R3 — Patch Map**: Journey map hanya untuk gap, format CURRENT/IDEAL/DELTA per patch
- **Step R4 — Patch Prompt**: Prompt surgical — hanya menyentuh file yang ada di gap list

**Format Step R3 per patch:**
```
### PATCH [ID]: [Judul]

CURRENT STATE (kode sekarang):
  - [deskripsi apa yang ada sekarang]
  - File: [nama file:baris]

IDEAL STATE (seharusnya):
  - [deskripsi yang seharusnya ada]

DELTA (yang perlu berubah):
  A. [perubahan konkret 1]
  B. [perubahan konkret 2]

AKTOR: [siapa yang terlibat]
RISIKO REGRESI: [fitur yang bisa kena dampak]

DEFINITION OF DONE:
  ☐ [verifiable di browser 1]
  ☐ [verifiable di browser 2]
```

**Gap Matrix output Step R0** harus dikategorisasi per modul/sub-modul/fitur dengan kolom:
`Fitur | Plan | Best Practice | Code | Prioritas (🔴/🟡/🟢)`

**DILARANG:** Menulis ulang seluruh journey map modul existing — hanya delta.
**DILARANG:** Refactor hal yang sudah benar dalam session yang sama dengan patch.
**DILARANG:** Menulis patch prompt tanpa Step R3 selesai dan diapprove.

**Prioritas patch:**
- 🔴 CRITICAL — harus ada sebelum demo / presentasi ke stakeholder
- 🟡 MAJOR — harus ada sebelum go-live
- 🟢 MINOR — backlog, tidak blocking

---

## D3 Finance — Rencana Eksekusi (35 Fitur)

### Struktur Navigasi

FinancePage dipecah ke sub-navigasi berjenjang. Bukan tab flat — terlalu banyak fitur untuk ditampung dalam satu baris tab.

```
Keuangan
├── Dashboard
├── Tagihan
│   ├── Daftar Tagihan
│   ├── Jenis Tagihan
│   ├── Beasiswa & Keringanan
│   └── Aging Piutang
├── Pembayaran
│   ├── Catat Pembayaran
│   └── Konfirmasi Transfer
├── Wallet
│   ├── Daftar Wallet
│   ├── Top-up
│   └── Limit Transaksi (sisi staf)
├── Akuntansi
│   ├── Chart of Accounts
│   ├── Periode Akuntansi
│   ├── Jurnal Otomatis
│   ├── Jurnal Manual
│   ├── Buku Besar
│   └── Closing Period
├── Laporan
│   ├── Laba Rugi
│   ├── Neraca
│   ├── Arus Kas
│   ├── Per Sumber Pendapatan *
│   ├── Drill-down
│   ├── Syariah
│   ├── Anggaran & Realisasi
│   ├── Budget vs Actual
│   └── Variance Analysis
├── Donasi & Wakaf
│   ├── Program Wakaf
│   ├── Pencatatan Donasi
│   └── Penyaluran Donasi
└── Rekonsiliasi Bank
    ├── Upload Mutasi CSV
    ├── Matching Otomatis
    ├── Selisih & Penyesuaian
    ├── Exception Handling
    └── Bank Statement Import
```

*) Per Sumber Pendapatan: SPP + Donasi/Wakaf sudah aktif. Commerce ditampilkan dengan badge "Segera Hadir — menunggu modul Commerce selesai"

### Batch Eksekusi

**Batch 1 — Fondasi & Restrukturisasi (kerjakan dulu)**
- Restrukturisasi navigasi FinancePage ke sub-navigasi berjenjang
- Pecah FinancePage.tsx supaya tidak ada file yang melebihi 400 baris (Aturan #8)
- Jenis Tagihan (konfigurasi, bukan hardcoded)
- Chart of Accounts (struktur akun standar pesantren, ~30-40 akun default)
- Periode Akuntansi (buka/tutup periode)
- Migrasi db.jurnalAkuntansi agar referensikan akun dari COA

**Batch 2 — Tagihan & Pembayaran**
- Pembuatan Tagihan Otomatis (pro-rata, jadwal)
- Beasiswa & Keringanan
- Aging Piutang
- Konfirmasi Otomatis simulasi (update status Lunas tanpa trigger notifikasi)
- Collection Management

**Batch 3 — Wallet**
- Limit Transaksi (sisi staf saja)
- Rekonsiliasi Harian Wallet
- Defer: Analisis Pola Belanja, Parental Control sisi ortu — tunggu D6 dan D9 selesai

**Batch 4 — Akuntansi**
- Jurnal Manual dengan Audit Trail
- Buku Besar
- Closing Period dengan Checklist
- Audit Trail dengan Visualisasi
- Neraca
- Laporan Arus Kas

**Batch 5 — Laporan**
- Per Sumber Pendapatan (preview, badge Commerce)
- Drill-down Laporan
- Laporan Keuangan Syariah Otomatis
- Penyusunan Anggaran Tahunan
- Budget vs Actual dengan Drill-down
- Variance Analysis (aktor: Bendahara + Kepala Keuangan + Pimpinan)
- Cash Flow Forecasting Demo

**Batch 6 — Rekonsiliasi Bank**
- Upload Mutasi Bank CSV
- Matching Otomatis
- Selisih dan Penyesuaian
- Exception Handling Workflow
- Bank Statement Import Berbagai Format

### Fitur yang Dipindahkan / Defer

- Pembayaran di Unit Usaha → D6 Commerce
- Analisis Pola Belanja Santri → defer ke D6
- Parental Control sisi ortu → defer ke D9
- Collection Management → Batch 2 D3
- Rekonsiliasi Harian Wallet → Batch 3 D3
- Selisih dan Penyesuaian → Batch 6 D3
- Exception Handling Workflow → Batch 6 D3

### Aktor D3 (Verified Clean)
- Bendahara
- Teller
- Kepala Keuangan
- Pimpinan (khusus laporan & variance analysis)

---

## Keputusan Produk yang Sudah Dikunci

### Target Produk (diupdate Session 4)

> Bukan lagi hanya untuk Pesantren Madinatunnajah.
> Target: **Best of the best se-Indonesia** — bisa dipakai pesantren,
> sekolah umum, dan boarding school.
> Roadmap ke multi-tenant SaaS di P4.

### Scope & Domain

- **Lembaga pesantren:** MTs, MA, MI, RA.
- **Scope:** Single-pesantren multi-lembaga. Scalable ke multi-tenant.

**20 Domain/Modul Resmi OS v2:**

| Fase | Domain |
|------|--------|
| Now/P1 | D2 PPSB, D3 Finance, D6 Commerce (POS + Produksi + Procurement) |
| P1 | D4 Akademik, D5 Boarding |
| P2 | D9 Portal Orang Tua, D9 Student Portal, D6 HR/SDM, Payment Gateway |
| P3 | Executive Dashboard ✅, D1 IAM, CMS, Alumni Management, Library, Manajemen Aset ✅, Notifikasi, KDS, Offline Mode |
| P4 | Multi-tenant/SaaS, AI/Smart Features |

Referensi detail scope per domain: lihat `SINKRONISASI_MVP_FINAL.md`
Referensi urutan pengerjaan: lihat `IMPLEMENTATION_PLAN_v2.md`

### Aktor

22 aktor resmi — 20 internal, 2 eksternal. Daftar lengkap ada di Master Blueprint v2.1.

### Keputusan Bisnis — Finance

- Akuntansi: **accrual basis**.
- CoA standar Kemenag sebagai default.
- SPP **auto-generate** di tanggal yang dikonfigurasi tiap bulan.
- **Pro-rata SPP:** tgl 1-10 = 100%, tgl 11-20 = 66%, tgl 21-31 = 33%.
- Jenis tagihan bisa ditambah tanpa developer (via Module Config).
- Cicilan uang pangkal didukung.
- Diskon/beasiswa: pimpinan approve → tagihan nilai 0 tetap dikirim dengan keterangan beasiswa.
- **Transfer wallet antar santri: TIDAK diizinkan.**

### Keputusan Bisnis — Boarding

- Izin dua jenis: orang tua → kepala asrama; wali kelas → orang tua + kepala asrama.
- Izin disetujui → otomatis update absensi akademik sebagai "Izin".
- Poin pelanggaran → nilai sikap rapor.
- Pelanggaran berat → blokir wallet santri.

### Keputusan Bisnis — Academic

- Dua jenis rapor per santri: rapor umum + rapor diniyah.
- KKM berbeda per mapel per lembaga.
- Blokir cetak rapor jika santri menunggak SPP.
- Absensi guru wajib offline mode.

### Keputusan Bisnis — Commerce

- POS wajib offline mode.
- Alur pengadaan: PR → PO → Penerimaan Barang → Faktur ke Keuangan.
- Konsinyasi: bagi hasil dihitung harian.
- Wallet santri berbasis kartu NFC.
- **NFC reader untuk POS:** MASUK scope — tap kartu santri di POS → potong wallet. Ini BERBEDA dari "Absensi NFC" yang sudah dicoret. NFC untuk POS: ya. NFC untuk absensi/boarding: tidak.
- **Barcode management:** MASUK scope Commerce — barcode per produk master, scan barcode di POS.

### Keputusan Bisnis — Boarding (Session 4)

- **Poin pelanggaran → nilai sikap rapor:** Logika dikelola di Boarding (bukan D4).
  Akhir semester, Boarding kirim data poin ke D4 sebagai komponen nilai sikap.
  [DEPENDENCY: D4 Akademik P1]
- **Sinkronisasi musyrif dari HR/SDM:** [DEPENDENCY: HR/SDM P2],
  skenario ditulis dari sudut pandang Boarding.
- **Laporkan kerusakan fasilitas:** [DEPENDENCY: Asset P3],
  sementara data tersimpan di Boarding (dummy di db.laporanKerusakan).
- **Inventaris kamar:** MASUK P1 D5. Tampilkan data lokal dulu
  dengan badge "Sync dengan Asset saat P3 selesai".
  [DEPENDENCY: Asset P3 untuk sinkronisasi penuh]
- **Poin reward tukar voucher kantin:** DEFER — waiting list, belum dikerjakan.

### Keputusan Produk — D4 Akademik

**Struktur navigasi:** Sub-navigasi berjenjang sama seperti FinancePage
dan CommercePage. URL sync via `?section=X&sub=Y`.

**Multi-kurikulum per lembaga:** K13, Merdeka, Kurikulum Pesantren —
bisa kombinasi per lembaga (MI/MTs/MA).

**Dua jenis rapor per santri:** Rapor umum + rapor diniyah/tahfidz.

**KKM per mapel per lembaga** — bisa berbeda antar lembaga.

**Komponen nilai fleksibel:** Tugas, UTS, UAS, Praktik —
bobot dikonfigurasi di MataPelajaran, total harus = 100%.

**Kenaikan kelas semi-otomatis:** Sistem evaluasi syarat,
admin konfirmasi, baru eksekusi.

**Blokir rapor jika tunggak SPP:**
Cross-domain Finance. Baca `db.tagihan` langsung di komponen —
JANGAN import financeStore.
Threshold: tagihan BELUM_BAYAR yang jatuh tempo > 3 bulan.

**Absensi sinkronisasi izin boarding:**
Cross-domain Boarding. Cek `db.izin` langsung di komponen
AbsensiInputPage — JANGAN import boardingStore.
Izin approved dari Boarding → otomatis isi absensi "IZIN",
guru tidak bisa mengubah status tersebut.

**Offline mode absensi:** [DEPENDENCY: Offline Mode P3].
Saat ini asumsikan online. Tandai fitur terkait dengan badge "Demo".

**Import nilai massal via Excel:**
Template default, tidak perlu konfigurasi custom untuk MVP.
Job import dicatat di `db.jobImportNilai`.

**Ekspor Dapodik/EMIS:**
Format default, tidak perlu konfigurasi custom untuk MVP.
Job ekspor dicatat di `db.jobEkspor`.

**Laporan progres kurikulum:**
Berbasis jurnal kelas — tidak butuh entitas baru.
Progres = (jurnal terisi / target pertemuan) × 100%.
Target = jam/minggu × minggu efektif (dikurangi hari libur
dari `db.eventKalender` yang `isLibur: true`).

**Fitur defer ke P2/P3:**
- Offline mode absensi → P3
- Sinkronisasi guru dari HR/SDM → [DEPENDENCY: HR/SDM P2]
- Notifikasi email ke orang tua → [DEPENDENCY: D8 P3]

**Aktor D4:**
Guru · Wali Kelas · Admin Akademik/Kurikulum · Kepala Sekolah ·
Pembina Ekskul · Guru Tahfidz · Santri (via portal) · Orang Tua (via portal, P2)

### Keputusan Infrastruktur

- Deployment: cloud-first — Supabase + Vercel/Netlify.
- Tidak ada deadline eksternal.

### Advanced Analytics (Fase 4+)

Urutan prioritas AI:
1. Prediksi jumlah pendaftar per gelombang
2. Deteksi anomali keuangan
3. Prediksi tunggakan SPP
4. Rekomendasi penempatan asrama
5. Prediksi santri berisiko drop out

### Fitur Waiting List & Tambahan
Lihat bagian "Status Sprint Saat Ini → ⏳ Waiting List" untuk daftar lengkap.

---

## Cross-Domain Reference Table

Tabel ini wajib dicek setiap kali menulis journey map atau prompt coding
yang menyentuh lebih dari satu domain. Setiap baris: aksi di domain kiri
→ efek otomatis di domain kanan.

| Trigger (Domain Asal) | Efek (Domain Tujuan) | Keterangan |
|----------------------|---------------------|------------|
| Izin disetujui (Boarding) | Presensi otomatis "Izin" (Akademik) | [DEPENDENCY: D4 P1] |
| Tunggak SPP > 3 bln (Finance) | Rapor terkunci (Akademik) | [DEPENDENCY: D4 P1] |
| Pelanggaran berat (Boarding) | Wallet diblokir (Finance) | Sudah dikunci |
| Poin pelanggaran akhir semester (Boarding) | Nilai sikap rapor (Akademik) | [DEPENDENCY: D4 P1] |
| Santri onboarding (PPSB) | Kelas terisi (Akademik) + Kamar terisi (Boarding) | Sudah dikunci (Aturan #4) |
| Upload bukti transfer (Portal Ortu) | Antrian konfirmasi (Finance) | [DEPENDENCY: D9 P2] |
| Top-up wallet (Portal Ortu) | Saldo bertambah (Finance) | [DEPENDENCY: D9 P2] |
| Rapor terbit (Akademik) | Bisa diunduh (Portal Ortu + Student Portal) | [DEPENDENCY: D9 P2] |
| Jurnal kelas + anekdot (Akademik) | Bahan generator deskripsi rapor | Internal D4 |
| Pengajaran Manager assign guru (Akademik) | Dasar jadwal pelajaran | Internal D4 |
| Produksi selesai (Commerce) | Bahan baku berkurang otomatis (Commerce Inventori) | Internal D6 |
| Anggaran besar (Finance) | Approval queue (Executive Dashboard) | [DEPENDENCY: D11 P3] |
| Denda perpustakaan (Library) | Tagihan santri (Finance) | [DEPENDENCY: Library P3] |
| Nilai ekskul (Akademik) | Komponen rapor | Internal D4 |
| Laporkan kerusakan (Boarding) | Manajemen aset (Asset) | ✅ Terintegrasi — WOBoardingPage sync laporanKerusakanBoarding → workOrderAset |

**Cara pakai:**
Saat menulis journey map atau prompt coding, cek tabel ini.
Jika ada aksi yang memicu efek di domain lain → tambahkan
`[→ DOMAIN: efek]` di langkah tersebut.
Jika domain tujuan belum selesai → tambahkan
`[DEPENDENCY: Domain X P-sekian]` dan buat dummy/placeholder sesuai Aturan #27.

---

## Alur Kerja yang Benar

Sebelum menulis kode baru, jawab 3 pertanyaan ini:

1. **Data apa yang dibutuhkan?** → Cek `packages/shared/src/types/`
2. **Store mana yang memiliki data itu?** → Lihat tabel Store Ownership
3. **Fitur baru atau ekstensi?** → Kalau baru, buat halaman baru

Kalau tidak bisa jawab salah satu → **stop, diskusi dulu**.

---

## Strategi Development

### Urutan Kerja: Frontend Dulu, Backend Belakangan

**Gilang (frontend/product)** menyelesaikan semua 11 domain di frontend sampai tuntas — semua pakai mock data, semua journey bisa diklik end-to-end. Baru setelah semua domain selesai, Bobi masuk.

**Bobi (backend)** masuk paling terakhir — tugasnya replace `db.ts` dengan Supabase. Tidak perlu menyentuh store, komponen, atau types.

### Aturan Selama Fase Frontend

- Semua perubahan data harus lewat `db.ts` — tidak boleh ada data hardcoded di komponen atau store
- Jangan buat workaround yang bypass `db.ts` meskipun "cuma sementara"

### Yang Diberikan ke Bobi Saat Gilirannya Tiba

1. `CLAUDE.md`
2. `packages/shared/src/types/index.ts`
3. Master Blueprint v2.1

---

## Status Domain

| Domain | Status | Catatan |
|--------|--------|---------|
| D1 IAM | 🔲 Belum | P3 — setelah semua domain lain selesai |
| D2 PPSB | ✅ Core + Backlog selesai | Backlog selesai: Tab Keuangan, Waiting List, Audit Trail, Helpdesk, Task Assignment, Pembatalan+Refund, Ekspor Dapodik/EMIS |
| D3 Finance | ✅ Batch 1-6 + Lanjutan Batch 1-4 selesai | Lanjutan selesai: Beasiswa, Anggaran Operasional, Donasi Terstruktur, Kas Kecil, Piutang Non-Santri, Denda, Jadwal Laporan Otomatis |
| D4 Akademik | ✅ Batch 1–5 selesai | P1 — Semua batch selesai: Master Data, Jadwal+Absensi, Nilai+Remedial, Jurnal+Rapor+Ujian+Tahfidz+Ekskul, Laporan+KenaikanKelas+Ekspor. |
| D5 Boarding | ✅ Batch 1–6 selesai | Asrama+Kamar+Inventaris+Alokasi, Izin+GatePass, Kedisiplinan+Kegiatan, UKS+Paket, Cross Domain (NilaiSikap, LaporanDarurat), Laporan Pengasuhan, Store Split, Tamu+Okupansi+Disiplin+Kesehatan, Administrasi (Migrasi+Konfigurasi+AuditLog) |
| D6 Commerce | ✅ Core + Produksi + Procurement + Session 10-11 selesai | Selesai: Dashboard, POS (refactor modular), Inventori, Konsinyasi, Outlet, Pelanggan, Promo, Laporan (Penjualan+Margin+Waste+Konsinyasi+Terlaris), Produksi, Procurement (Supplier+rating, PR, PO+approval, Penerimaan+partial, Retur, Hutang, Pembayaran, Laporan). DB: modifierProduk, ratingSupplier, templateOrderFavorit, notaKredit, posCounter. |
| D6 HR/SDM | ✅ Batch 1–4 selesai | Master Data Karyawan + Portal Karyawan (auth/dashboard/profil/dokumen) + Absensi+Cuti + Payroll + Resign + Laporan HR. Auth context ke-4 (authKaryawanStore). Route panel: /hr/*, portal: /karyawan/* |
| D9 Portal Ortu | ✅ Batch 1+2 + DaftarUlang selesai | Login, Dashboard, Tagihan (bayar sim), Wallet (topup sim), Izin, Akademik, Boarding, Beasiswa, Laporan, Daftar Ulang (form + aksi). Auth context terpisah via authOrtuStore. Route: /ortu/* |
| D9 Student Portal | ✅ Batch 1+2 selesai | Auth (authSantriStore), Dashboard, Nilai, Absensi, Wallet, LMS skeleton, Izin (QR gate pass), Boarding (placeholder D5), Pengumuman, Kalender. Route: /santri/* |
| Executive Dashboard | ✅ Selesai | 8 KPI cards, approval queue, alert section, bar chart tren 6 bln, ringkasan 6 domain. Route: /exec-dashboard |
| CMS | ✅ Batch 1–3 selesai | Artikel+Pengumuman+Approval (Batch 1), Media Library+Galeri+Banner+Halaman Statis+Redirects (Batch 2), Dashboard (6 KPI+chart+log), Export CSV, Log Aktivitas (Batch 3). Route: /cms/* · Portal: /galeri/* /halaman/* |
| Alumni Management | 🔲 Belum | P3 — domain baru |
| Library | 🔲 Belum | P3 |
| Manajemen Aset | ✅ Batch 1–3 selesai | Dashboard, Daftar Aset+Kategori, Work Order+Boarding Sync, Booking Fasilitas+Kalender, Penyusutan Garis Lurus, Laporan Aset+Pemeliharaan. Route: /aset |
| Notifikasi | 🔲 Belum | P3 |
| KDS | ✅ Batch 1+2 selesai | Dashboard, Tampilan Koki, Monitor Kepala, Konfigurasi Stasiun, Dashboard Harian, Laporan Harian+Export CSV, Integrasi POS (kirim order idempoten). Route: /kds |
| Payment Gateway | ✅ Simulasi selesai | Konfigurasi 7 metode (VA/QRIS/e-wallet), alur transaksi, simulasi konfirmasi manual, rekonsiliasi, laporan. Tanpa integrasi real. Route: /payment-gateway/* |
| Offline Mode | 🔲 Belum | P3 — infrastruktur |
| Multi-tenant/SaaS | 🔲 Belum | P4 |
| AI/Smart Features | 🔲 Belum | P4 |

---

## Status Sprint Saat Ini

### ✅ D2 PPSB — Selesai
- Portal: Form daftar 5 langkah, Upload dokumen, Bayar DP, Status pendaftaran
- Panel: Pendaftar, Verifikasi Dokumen, Seleksi & Nilai, Penilaian, Onboarding
- DetailPendaftarModal: 4 tab (Profil/Berkas/Ujian&Nilai/Progres), WA buttons, split view berkas, 3 aksi dokumen, nilai read-only untuk panitia, Finalkan, Tandai Tidak Hadir
- PpsbPenilaianPage: split view penguji (input) vs panitia (monitor), RBAC, editLog per nilai
- LoginPage: chip-based demo box, grouping Staf/Penguji

### ✅ D3 Finance — Batch 1–6 + Lanjutan Batch 1–4 Selesai
- Sub-navigasi berjenjang (sidebar + konten), URL sync `?section=X&sub=Y`
- Tagihan: Daftar, Jenis Tagihan, Beasiswa & Keringanan, Aging Piutang
- Pengeluaran: split view list + detail
- Wallet: split view santri + mutasi, Top-up, Limit Transaksi, Rekonsiliasi Harian
- Akuntansi: COA 36 akun, Periode Akuntansi, Jurnal Manual, Buku Besar, Audit Trail
- Laporan: Laba Rugi (drill-down + Cash/Accrual toggle), Neraca, Arus Kas, Per Sumber Pendapatan, Anggaran Tahunan, Budget vs Actual, Variance Analysis, Cash Flow Forecast, Syariah + zakat
- Donasi & Wakaf: program + donasi + daftar donasi
- Rekonsiliasi Bank: Upload CSV, Auto-Match ±Rp 1.000, Selisih+Jurnal, Exception Workflow
- **Finance Lanjutan Batch 1:** Beasiswa (Program CRUD, Pengajuan review/approve/tolak, Penerimaan + auto-create)
- **Finance Lanjutan Batch 2:** Anggaran Operasional (pos + status transitions + salin tahun lalu), Donasi Terstruktur (donatur + workflow konfirmasi + update totalTerkumpul), Kas Kecil (saldo realtime + validasi saldo)
- **Finance Lanjutan Batch 3:** Piutang Non-Santri (aging + write-off workflow), Denda Keterlambatan (aturan + batch hitung simulasi + log + batalkan), Notifikasi Wallet
- **Finance Lanjutan Batch 4:** Jadwal Laporan Otomatis (CRUD + simulasi kirim + riwayat), Dashboard Finance update (4 cards baru + beasiswa pending + top denda)
- db: jenisTagihan, chartOfAccounts, periodeAkuntansi, anggaranTahunan, mutasiBankDummy, rekonException + semua array lanjutan

### ✅ D6 Commerce — Core + Produksi + Procurement + Session 10-11 Selesai
- POS: Mode Kantin/Mart, Split Payment, Hold/Recall (expiry+konfirmasi recall), Tipe Pesanan, Statistik POS, NFC POS, Barcode, Template Order Favorit, guard stok, batas promo max 2
- **POS Refactor Session 10**: KasirPage dipecah jadi 8 komponen modular (PosOrderlinePanel, PosOutletSelector, PosQtyModal, PosReceiptView, PosRekapPanel, PosVoidModal, PosWalletSearch, PosTemplateDropdown)
- Produk: CRUD + flag Konsinyasi + Bundling + Kategorisasi + Modifier (PATCH-04)
- Inventori: Stok & Mutasi, Waste Log (+ batch input), Bahan Baku (+ histori harga sparkline)
- Konsinyasi: Mitra, Produk Titipan, Hutang Komisi, Rekon Komisi (RekonsModal)
- Outlet: CRUD + Shift Management, X-Read/Z-Read, Rekonsiliasi Kas Shift
- Customer Management: profil pelanggan, riwayat beli
- Laporan: Penjualan (drill-down slide panel) + Margin + Waste + Konsinyasi + Produk Terlaris, semua export CSV
- Promo & Diskon: manajemen promo
- Dashboard Commerce: stok alert banner, filter cross-outlet wallet
- **Produksi: Resep, Bakery (batch mode + atomic stok), FC MTO (estimasi selesai leadTime), Waste Log Produksi (batch input)**
- **Procurement: Supplier (rating per PO, histori rating), PR, PO (approval MENUNGGU_APPROVAL→DIKIRIM + RBAC MANAJER_PRODUKSI), Penerimaan Barang (partial receive + DITERIMA_SEBAGIAN), Retur, Hutang Dagang (aging), Pembayaran Supplier, Laporan Procurement**
- **NotaKredit**: bridge Commerce→Finance (pending jurnal di JurnalManualPage G38)
- db baru: modifierProduk (3), ratingSupplier (6), templateOrderFavorit, notaKredit (1 PENDING_JURNAL), posCounter, riwayatKelas (3)

### ✅ Payment Gateway — Simulasi Selesai
- Metode: 7 provider (VA BCA/Mandiri/BRI, QRIS, GoPay, OVO, DANA), CRUD, test koneksi
- Transaksi: daftar + simulasi konfirmasi bayar/gagal + konfirmasi massal
- Rekonsiliasi: log + retry manual + dashboard success rate
- Laporan: per periode, per metode, tren harian
- db: metodePembayaranPG (7), transaksiPG (3), reconciliationLog (2)
- Semua label bayar: "Simulasi Pembayaran" — tidak ada integrasi real

### ✅ D2 PPSB Backlog Batch 1–3 Selesai
- Waiting List: antrian + promosi manual + audit log otomatis
- Audit Trail: semua aksi panitia + diff sebelum/sesudah
- Helpdesk: split panel tiket + thread percakapan bubble + eskalasi
- Task Assignment: penugasan panitia + subtask + progress tracking
- Pembatalan: approve/tolak + refund flow simulasi (badge SIMULASI)
- Ekspor Dapodik/EMIS/Excel: pratinjau data + riwayat job
- db: waitingList (4), ppsbAuditLog (5), supportTicket (4), ticketPercakapan (4), taskAssignment (3), taskSubtask (2), pengajuanPembatalan (3), logEkspor (2)

### ✅ D9 Portal Ortu Batch 1+2 + DaftarUlang Selesai
- Auth: authOrtuStore (terpisah dari calon santri), demo box 3 akun di LoginOrtuPage
- Dashboard: 4 widget cards per santri, selector multi-santri
- Tagihan: list + bayar online simulasi (VA/QRIS/e-wallet) + upload bukti
- Wallet: mutasi + top-up simulasi + toggle blokir
- Izin: ajukan/pantau/histori (push ke db.izinSantri dengan pengaju 'ORANG_TUA')
- Akademik: jadwal, nilai, absensi, rapor (read-only dari db)
- Boarding, Beasiswa, Laporan
- **DaftarUlangOrtuPage**: form konfirmasi daftar ulang dengan aksi (backlog selesai)
- db: akunOrtu (3), pengajuanBeasiswa (0)
- Login URL: /ortu/masuk | Dashboard: /ortu/dashboard

### ✅ D4 Akademik — Semua Batch Selesai
- Batch 1: Master Data (TahunAjaran, Kalender, Kelas, Mapel, PengajaranManager)
- Batch 2: Jadwal Pelajaran (grid visual + konflik guru) + Absensi (Input/Rekap/Koreksi)
- Batch 3: Nilai (InputNilai + RekapNilai) + Remedial (list/jadwal/input nilai remedial)
- Batch 4: Jurnal Kelas + Catatan Anekdot + Generate Rapor + Bank Soal PG/Essay + Daftar Ujian + Setoran Hafalan + Daftar Ekskul
- Batch 5: Laporan Progres + Analisis Nilai + Ekspor Dapodik/EMIS + Kenaikan Kelas
- store: `academicStore.ts` + `academicStoreLanjutan.ts` (spread pattern seperti commerceStoreProduksi)

### ✅ D9 Student Portal — Batch 1+2 Selesai
- Auth: authSantriStore (auth context ke-3, localStorage key `pesantren_os_santri_session`), demo box 3 akun
- Layout: SantriLayout (navbar + sidebar 9 menu)
- Batch 1: Login, Dashboard (jadwal/saldo/kehadiran/hafalan), Nilai (per semester + remedial + rapor), Absensi (rekap + detail), Wallet (mutasi + belanja), LMS skeleton (4 section badge "Segera")
- Batch 2: Izin (ajukan/status/QR gate pass), Boarding (4 tab: kamar/kegiatan/disiplin/kesehatan, placeholder D5), Pengumuman (dummy hardcode), Kalender (dari db.eventKalender)
- db: akunSantri (3 record)
- Routes: /santri/masuk, /santri/dashboard, /santri/nilai, /santri/absensi, /santri/wallet, /santri/lms, /santri/izin, /santri/boarding, /santri/pengumuman, /santri/kalender

### ✅ Executive Dashboard — Selesai
- 8 KPI cards: Santri Aktif, Kehadiran, Pendaftar, Hafalan, Tunggakan, Pendapatan, Pengeluaran, Saldo Wallet
- Approval Queue: pembatalan pending, dokumen pending, helpdesk baru + placeholder beasiswa/anggaran
- Alert Section: tagihan overdue, kehadiran <80%, stok menipis, tiket eskalasi
- Tren Pendapatan: bar chart pure CSS 6 bulan terakhir, highlight bulan ini
- Ringkasan 6 Domain: PPSB, Keuangan, Akademik, Commerce, Procurement, Payment Gateway
- Route: /exec-dashboard | Menu sidebar: "Exec Dashboard"

### ✅ Admin Config — Selesai
- Tab Pesantren: info pesantren (edit state lokal) + CRUD lembaga + link tahun ajaran + link gelombang
- Tab Pengguna & Akses: CRUD staf (tambah/nonaktifkan) + info 25 role dengan deskripsi + placeholder IAM
- Tab Keuangan: jenis tagihan + periode aktif + COA summary + placeholder Finance Lanjutan
- Tab Akademik: kelas aktif + jumlah santri per kelas + link ke modul akademik
- Tab Info Sistem: stats DB (total array + records) + roadmap integrasi + Tombol Reset Demo Data
- Route: /admin/config | Menu sidebar: "Admin Config"

### ✅ D6 HR/SDM — Batch 1–4 Selesai (25 Maret 2026)
- Auth context ke-4 (authKaryawanStore, localStorage key `pesantren_os_karyawan_session`)
- Portal Karyawan: Login (demo chip 4 akun), Dashboard, Profil (3 tab), Dokumen (upload sim), Absensi (check-in/out sim), Cuti & Izin (2 jenis), Slip Gaji (riwayat FINAL + preview)
- Panel HR/SDM: Dashboard (5 KPI), Data Karyawan (CRUD+search+detail), Absensi (catat), Cuti & Izin (approve/tolak), Payroll (generate slip+bayar), Resign (approve/tolak+update status), Laporan HR (4 tab)
- 16 array baru di db.ts, terdaftar di persistDb/loadDb, 0 TypeScript error
- Routes panel: /hr/dashboard, /hr/karyawan, /hr/absensi, /hr/cuti, /hr/payroll, /hr/resign, /hr/laporan
- Routes portal: /karyawan/masuk, /karyawan/dashboard, /karyawan/profil, /karyawan/dokumen, /karyawan/absensi, /karyawan/cuti, /karyawan/slip-gaji

### ✅ Manajemen Aset — Batch 1–3 Selesai (7 April 2026)
- 10 TypeScript types baru di types/index.ts (StatusAset, KategoriAset, Aset, MutasiAset, StatusWorkOrder, WorkOrderAset, LaporanKerusakanBoarding, StatusBooking, BookingFasilitas, PenyusutanAset)
- 7 array baru di db.ts + terdaftar di persistDb/loadDb
- asetStore.ts: addAset (auto kodeAset [kode]-[seq]), updateAset (auto MutasiAset saat mutasi), state machine WO, conflict check booking, generatePenyusutan idempotent
- Halaman: Dashboard, Daftar Aset, Kategori, Daftar WO, WO Boarding Sync, Kalender Booking, Daftar Booking, Penyusutan, Laporan Aset (CSV export), Laporan Pemeliharaan
- Integrasi Boarding: WO SELESAI/DIBATALKAN → sync `db.laporanKerusakanBoarding[].status` (tanpa import boardingStore — Aturan #1)
- Route: /aset | Sidebar: menu "Aset" di PanelLayout

### ✅ KDS — Batch 1+2 Selesai (11 April 2026)
- 8 TypeScript types baru di types/index.ts: StatusOrderKDS, StatusItemKDS, TipeOrderKDS, StatusStasiunKDS, StasiunDapur, KonfigurasiKDS, OrderKDS, ItemOrderKDS, LogAktivitasKDS
- 5 array baru di db.ts + terdaftar di persistDb/loadDb: stasiunDapur (2), konfigurasiKDS (1), orderKDS (5), itemOrderKDS (8), logAktivitasKDS (4)
- kdsStore.ts: addOrderKDS (nomorAntrian auto-increment per hari), mulaiMasak, selesaiMasak, completeOrder, cancelOrder (hanya PENDING/COOKING — throw Error jika READY/COMPLETED), kirimOrderPOSkeKDS (idempoten), kirimSemuaPOSBelumDikirim
- Auto-refresh setInterval 10 detik (bukan WebSocket)
- Batch 2: Dashboard Harian (6 KPI + grafik CSS per jam + top 5 produk), Laporan Harian (filter tanggal/status + modal detail + export CSV), Integrasi POS (kirim order idempoten dari transaksiPOS)
- Route: /kds | Sidebar: menu "KDS" di PanelLayout dengan icon ChefHat

### ✅ RoleStaf Update (20 Maret 2026)
- Diperluas dari 16 → 25 role
- Role baru: ADMIN_KEUANGAN, MANAJER_PRODUKSI, KEPALA_UNIT_USAHA, MUSYRIF, KEPALA_ASRAMA, SATPAM, PETUGAS_UKS, ADMIN_HR, PIMPINAN (dipindah ke group Sistem)
- Seed staf: 12 → 21 record (staf-013 s/d staf-021)
- PenggunaConfigTab.tsx diupdate: ROLE_DESC mencakup semua 25 role

### 🔲 Backlog Umum
- [x] ✅ Konfirmasi daftar ulang di Portal — DaftarUlangOrtuPage sudah berfungsi (session 9)
- [ ] Seed data 20+ calon santri realistis di `db.ts`
- [ ] RBAC enforcement per halaman (PpsbPenilaianPage sudah, halaman lain belum)
- [ ] Deploy portal + panel ke Netlify
- [ ] Error states + loading states yang konsisten
- [x] ✅ Fix EXEC-01: TODAY & THIS_MONTH hardcoded '2026-03-20' di ExecDashboardPage.tsx:8-9
- [ ] Bersihkan 10 file `.DS_Store` dari git tracking
- [x] ✅ D4 Akademik — Batch 1–4 selesai

### 🚫 Jangan Dikerjakan Dulu
- Notifikasi email/WhatsApp (tunggu D8 Communication)
- Integrasi payment gateway real (tunggu Bobi)
- Laporan akuntansi lengkap (tunggu Bobi)

### ⏳ Waiting List — Fase Produksi Tambahan
- E-voting pengurus asrama (D5)
- Logistik laundry + paket kiriman santri (D5)
- Waste log produksi (D6 Commerce, sub-modul Inventory/Produksi)
- D3 Fase 2: rekonsiliasi bank, payment gateway, cicilan uang pangkal, wakaf via portal ortu, kepatuhan syariah penuh

### 🚫 Fitur yang Dicoret dari Scope (Session 4)
- ~~Chat/Messaging internal~~ → terlalu besar, defer indefinitely
- ~~Jadwal piket musyrif~~ → manual dulu
- ~~Evaluasi kinerja musyrif~~ → [DEPENDENCY: HR/SDM P2]
- ~~Poin reward tukar voucher kantin~~ → defer, waiting list
- ~~Backup data periodik~~ → infrastruktur, skip dari journey map
- ~~Absensi NFC~~ → hardware dependency, QR cukup untuk MVP
- ~~Transfer antar wallet santri~~ → terlalu berisiko
- ~~SK Generator~~ → digantikan PDF sederhana + notifikasi lulus

---

## Bug Teridentifikasi (belum difix)

| # | Lokasi | Bug | Status |
|---|--------|-----|--------|
| 1 | `PosProdukGrid.tsx` | Bundling tidak muncul di POS | ✅ Fixed |
| 2 | `KasirPage.tsx` | Promo tidak teraplikasi | ✅ Fixed |
| 3 | `SumberPendapatanPage.tsx` | Commerce revenue hardcode 0 | ✅ Fixed |
| 4 | `portal/DaftarPage.tsx` | `simulatePay` hanya setTimeout | 🟡 By design — fix saat Supabase |
| 5 | `ExecDashboardPage.tsx:8-9` | `TODAY='2026-03-20'` & `THIS_MONTH='2026-03'` hardcoded — dashboard KPI tidak live | ✅ Fixed — live dari `new Date()` |
| 6 | `KasirPage.tsx` | Error handling pakai native `alert()` | ✅ Fixed session 11 |
| 7 | `KasKecilPage.tsx` | `alert()` saat validasi saldo gagal | ✅ Fixed session 11 → inline toast |

---

## Orphan Files

✅ Tidak ada file .tsx yatim (semua di-route atau diimport parent).
✅ Tidak ada array db.ts yatim (semua masuk `export const db` dan `persistDb/loadDb`).

⚠️ **10 file `.DS_Store` ter-commit di git** (macOS metadata, tidak berbahaya tapi harus dikeluarkan):
Lokasi: `.DS_Store`, `apps/.DS_Store`, `apps/panel/.DS_Store`, `apps/panel/src/pages/.DS_Store`, `apps/portal/.DS_Store`, `apps/portal/src/.DS_Store`, `apps/portal/src/pages/.DS_Store`, `packages/.DS_Store`, `packages/shared/.DS_Store`, `packages/shared/src/.DS_Store`

Cara bersihkan:
```bash
git rm --cached .DS_Store apps/.DS_Store apps/panel/.DS_Store apps/panel/src/pages/.DS_Store apps/portal/.DS_Store apps/portal/src/.DS_Store apps/portal/src/pages/.DS_Store packages/.DS_Store packages/shared/.DS_Store packages/shared/src/.DS_Store
```
Pastikan `.gitignore` sudah ada entry `**/.DS_Store` sebelum commit.
App.tsx sudah bersih dari import dan route yang tidak terpakai.

---

## Cara Benar Minta Claude Code Generate Sesuatu

```
"Saya ingin menambahkan fitur [X] di halaman [Y].
Data yang dibutuhkan: [sebutkan entitas].
Store yang bertanggung jawab: [nama store].
Tidak boleh membuat store baru atau mengubah types yang sudah ada."
```

---

## Referensi File Penting

| File | Fungsi |
|------|--------|
| `packages/shared/src/types/index.ts` | Semua TypeScript types — cek sebelum buat type baru |
| `packages/shared/src/mock/db.ts` | Semua data — cek sebelum buat state baru di store |
| `packages/shared/src/lib/utils.ts` | formatRupiah, formatTanggal, generateId, persistDb, loadDb |
| `apps/panel/src/store/authStore.ts` | Session staf, hasRole, hasAnyRole |
| `apps/portal/src/store/authStore.ts` | Session calon santri |
| `apps/portal/src/store/authOrtuStore.ts` | Session orang tua — JANGAN campur dengan authStore calon santri |
| `apps/portal/src/store/authSantriStore.ts` | Session santri aktif — auth context ke-3, TERPISAH dari calon santri & ortu |
| `apps/panel/src/layouts/PanelLayout.tsx` | Sidebar nav — tambah menu baru di sini |
| `apps/panel/src/App.tsx` | Route panel — tambah route baru di sini |
| `apps/portal/src/App.tsx` | Route portal — tambah route baru di sini |
| `apps/panel/tailwind.config.js` | Color theme panel |

### File Registry — D2 PPSB
| File | Fungsi |
|------|--------|
| `apps/panel/src/components/ppsb/DetailPendaftarModal.tsx` | Modal 4 tab, navigasi Prev/Next, WA buttons |
| `apps/panel/src/components/ppsb/BerkasTab.tsx` | Tab Berkas: split view, 3 aksi dok, WA kontekstual |
| `apps/panel/src/components/ppsb/UjianTab.tsx` | Tab Ujian: view-only, Draft/Final, Finalkan, Tidak Hadir |
| `apps/panel/src/pages/ppsb/PpsbPenilaianPage.tsx` | Halaman penilaian: split view, RBAC guard |
| `apps/panel/src/pages/ppsb/components/PenilaianListPanel.tsx` | List peserta ujian dengan badge status |
| `apps/panel/src/pages/ppsb/components/PenilaianFormPanel.tsx` | Form input nilai penguji / monitor panitia |

### File Registry — D3 Finance
| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/finance/FinancePage.tsx` | Router utama: section+sub → komponen, legacy tab compat |
| `apps/panel/src/pages/finance/FinanceSidebar.tsx` | Sidebar navigasi berjenjang, URL sync `?section=X&sub=Y` |
| `apps/panel/src/pages/finance/tabs/DashboardTab.tsx` | KPI cards, BarChart arus kas, PieChart pengeluaran, tabel jatuh tempo |
| `apps/panel/src/pages/finance/tabs/TagihanTab.tsx` | Accordion per santri, Generate SPP, Catat Bayar, Konfirmasi Transfer |
| `apps/panel/src/pages/finance/tabs/PengeluaranTab.tsx` | Split view list + detail, Catat Pengeluaran |
| `apps/panel/src/pages/finance/tabs/WalletTab.tsx` | Split view santri + mutasi, Top-up modal |
| `apps/panel/src/pages/finance/tabs/WakafTab.tsx` | Grid program, detail donatur, Catat Donasi, Buat Program |
| `apps/panel/src/pages/finance/tabs/LaporanTab.tsx` | Laba Rugi drill-down, Cash vs Accrual toggle, Syariah + zakat, export |
| `apps/panel/src/pages/finance/tabs/PengaturanTab.tsx` | Manajemen kategori + anggaran bulanan |
| `apps/panel/src/pages/finance/components/CatatPembayaranModal.tsx` | Modal bayar tagihan: multi-metode, validasi wallet |
| `apps/panel/src/pages/finance/components/KonfirmasiTransferModal.tsx` | Split view konfirmasi/tolak bukti transfer |
| `apps/panel/src/pages/finance/tagihan/JenisTagihanPage.tsx` | Konfigurasi jenis tagihan (CRUD) |
| `apps/panel/src/pages/finance/tagihan/BeasiswaPage.tsx` | Beasiswa & keringanan per santri |
| `apps/panel/src/pages/finance/tagihan/AgingPiutangPage.tsx` | Aging piutang: 0-30, 31-60, 61-90, >90 hari |
| `apps/panel/src/pages/finance/akuntansi/CoaPage.tsx` | Chart of Accounts 36 akun, CRUD akun |
| `apps/panel/src/pages/finance/akuntansi/PeriodeAkuntansiPage.tsx` | Buka/tutup periode akuntansi dengan checklist |
| `apps/panel/src/pages/finance/akuntansi/JurnalManualPage.tsx` | Input jurnal manual double-entry |
| `apps/panel/src/pages/finance/akuntansi/BukuBesarPage.tsx` | Buku besar per akun dengan filter periode |
| `apps/panel/src/pages/finance/akuntansi/AuditTrailPage.tsx` | Log semua mutasi keuangan + filter |
| `apps/panel/src/pages/finance/laporan/NeracaPage.tsx` | Neraca per tanggal: Aset vs Liabilitas+Ekuitas |
| `apps/panel/src/pages/finance/laporan/ArusKasPage.tsx` | Arus kas: Operasional, Investasi, Pendanaan |
| `apps/panel/src/pages/finance/laporan/SumberPendapatanPage.tsx` | Per sumber: SPP/UP/Donasi/Commerce, drill-down, bar chart |
| `apps/panel/src/pages/finance/laporan/AnggaranTahunanPage.tsx` | Input anggaran tahunan per TA, finalisasi → distribusi 12 bln |
| `apps/panel/src/pages/finance/laporan/BudgetVsActualPage.tsx` | Perbandingan anggaran vs realisasi, badge over/under |
| `apps/panel/src/pages/finance/laporan/VarianceAnalysisPage.tsx` | Top-3 variance cards, narasi otomatis, trend chart |
| `apps/panel/src/pages/finance/laporan/CashFlowForecastPage.tsx` | Proyeksi arus kas 3 bln ke depan berbasis tren historis |
| `apps/panel/src/pages/finance/wakaf/DaftarDonasiPage.tsx` | Daftar semua donasi lintas program |
| `apps/panel/src/pages/finance/wallet/LimitTransaksiPage.tsx` | Konfigurasi limit transaksi wallet per santri |
| `apps/panel/src/pages/finance/wallet/RekonHarianPage.tsx` | Rekonsiliasi harian saldo wallet |
| `apps/panel/src/pages/finance/rekon-bank/UploadMutasiPage.tsx` | Drag-drop CSV, auto-detect format bank, preview |
| `apps/panel/src/pages/finance/rekon-bank/MatchingPage.tsx` | Split view mutasi vs transaksi, auto-match animasi |
| `apps/panel/src/pages/finance/rekon-bank/SelisihPage.tsx` | Buat jurnal penyesuaian untuk selisih unmatched |
| `apps/panel/src/pages/finance/rekon-bank/ExceptionPage.tsx` | Exception workflow: InReview → Resolved / Diabaikan |

### File Registry — D3 Finance Lanjutan

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/finance/beasiswa/ProgramBeasiswaPage.tsx` | CRUD program beasiswa + cek kuota + aktivasi/nonaktif |
| `apps/panel/src/pages/finance/beasiswa/PengajuanBeasiswaPage.tsx` | Review pengajuan: setujui/tolak/minta ulang + auto-create penerimaan |
| `apps/panel/src/pages/finance/beasiswa/PenerimaanBeasiswaPage.tsx` | Daftar penerima aktif + edit masa berlaku + nonaktifkan |
| `apps/panel/src/pages/finance/AnggaranPage.tsx` | Anggaran operasional: CRUD pos + status transitions + salin tahun lalu |
| `apps/panel/src/pages/finance/DonasiPage.tsx` | Shell — import dari DonasiPageParts |
| `apps/panel/src/pages/finance/DonasiPageParts.tsx` | 3 tab: Program (progress bar), Donatur (total donasi), Transaksi (konfirmasi workflow) |
| `apps/panel/src/pages/finance/KasKecilPage.tsx` | Saldo realtime + pengisian (setujui/batal) + pengeluaran (validasi saldo) |
| `apps/panel/src/pages/finance/PiutangPage.tsx` | Daftar + aging report + terima bayar + write-off workflow |
| `apps/panel/src/pages/finance/DendaPage.tsx` | Aturan denda + log + batalkan + batch hitung simulasi + notifikasi wallet |
| `apps/panel/src/pages/finance/JadwalLaporanPage.tsx` | CRUD jadwal laporan + simulasi kirim + riwayat pengiriman |

### File Registry — D9 Student Portal

| File | Fungsi |
|------|--------|
| `apps/portal/src/store/authSantriStore.ts` | Auth store santri aktif — key `pesantren_os_santri_session` |
| `apps/portal/src/layouts/SantriLayout.tsx` | Navbar + sidebar 9 menu student portal |
| `apps/portal/src/pages/santri/auth/LoginSantriPage.tsx` | Login santri + demo box 3 chip |
| `apps/portal/src/pages/santri/DashboardSantriPage.tsx` | 4 widget: jadwal, saldo, kehadiran, hafalan |
| `apps/portal/src/pages/santri/NilaiSantriPage.tsx` | Nilai per semester + remedial + rapor |
| `apps/portal/src/pages/santri/AbsensiSantriPage.tsx` | Rekap bulanan + progress bar + detail per slot |
| `apps/portal/src/pages/santri/WalletSantriPage.tsx` | Saldo + tab mutasi + tab riwayat belanja |
| `apps/portal/src/pages/santri/LMSSantriPage.tsx` | Skeleton 4 section dengan badge "Segera Hadir" |
| `apps/portal/src/pages/santri/IzinSantriPage.tsx` | 3 tab: ajukan, pantau status, QR gate pass |
| `apps/portal/src/pages/santri/BoardingSantriPage.tsx` | 4 tab: kamar, kegiatan, disiplin, kesehatan (placeholder D5) |
| `apps/portal/src/pages/santri/PengumumanSantriPage.tsx` | Skeleton + 5 dummy item (hardcode di komponen) |
| `apps/portal/src/pages/santri/KalenderSantriPage.tsx` | List view kalender dari db.eventKalender |

### File Registry — Executive Dashboard & Admin Config

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/ExecDashboardPage.tsx` | Router utama exec dashboard (sub-komponen di exec/) |
| `apps/panel/src/pages/admin/AdminConfigPage.tsx` | Router 5 tab admin config |
| `apps/panel/src/pages/admin/config/PesantrenConfigTab.tsx` | Info pesantren + CRUD lembaga + link tahun ajaran |
| `apps/panel/src/pages/admin/config/PenggunaConfigTab.tsx` | CRUD staf + info 25 role + placeholder IAM |
| `apps/panel/src/pages/admin/config/KeuanganConfigTab.tsx` | Jenis tagihan + COA summary + link ke Finance |
| `apps/panel/src/pages/admin/config/AkademikConfigTab.tsx` | Kelas aktif + jumlah santri + link ke Akademik |
| `apps/panel/src/pages/admin/config/SistemInfoTab.tsx` | Stats DB + roadmap + tombol Reset Demo Data |

### File Registry — Payment Gateway

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/payment-gateway/PGDashboardPage.tsx` | 4 KPI cards, widget kadaluarsa, rekap per metode, aktivitas terkini |
| `apps/panel/src/pages/payment-gateway/MetodePGPage.tsx` | CRUD 7 metode, test koneksi, aktifkan/nonaktifkan |
| `apps/panel/src/pages/payment-gateway/TransaksiPGPage.tsx` | Daftar + simulasi konfirmasi bayar/gagal + konfirmasi massal |
| `apps/panel/src/pages/payment-gateway/ReconciliationPage.tsx` | Log rekonsiliasi + retry manual + dashboard success rate |
| `apps/panel/src/pages/payment-gateway/LaporanPGPage.tsx` | Laporan per periode, per metode, tren harian |

### File Registry — D2 PPSB Backlog

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/ppsb/WaitingListPage.tsx` | Antrian waiting list + promosi manual + audit log otomatis |
| `apps/panel/src/pages/ppsb/AuditTrailPPSBPage.tsx` | Log semua aksi panitia + diff sebelum/sesudah |
| `apps/panel/src/pages/ppsb/HelpdeskPage.tsx` | Split panel tiket + thread percakapan bubble + eskalasi |
| `apps/panel/src/pages/ppsb/TaskAssignmentPage.tsx` | Penugasan panitia + subtask + progress tracking |
| `apps/panel/src/pages/ppsb/PembatalanPage.tsx` | Alur pembatalan + refund flow simulasi |
| `apps/panel/src/pages/ppsb/EksporDapodikPage.tsx` | Ekspor Dapodik/EMIS/Excel + pratinjau + riwayat job |

### File Registry — D9 Portal Ortu

| File | Fungsi |
|------|--------|
| `apps/portal/src/store/authOrtuStore.ts` | Auth context ortu — terpisah dari authStore calon santri |
| `apps/portal/src/layouts/OrtuLayout.tsx` | Navbar + sidebar portal ortu |
| `apps/portal/src/pages/ortu/auth/LoginOrtuPage.tsx` | Login ortu + demo box 3 akun |
| `apps/portal/src/pages/ortu/DashboardOrtuPage.tsx` | 4 widget cards, selector santri multi-anak |
| `apps/portal/src/pages/ortu/TagihanOrtuPage.tsx` | Tagihan + bayar online simulasi + upload bukti |
| `apps/portal/src/pages/ortu/WalletOrtuPage.tsx` | Mutasi + top-up simulasi + toggle blokir |
| `apps/portal/src/pages/ortu/IzinOrtuPage.tsx` | Ajukan/pantau/histori izin |
| `apps/portal/src/pages/ortu/AkademikOrtuPage.tsx` | Jadwal, nilai, absensi, rapor (read-only) |
| `apps/portal/src/pages/ortu/BoardingOrtuPage.tsx` | Info kamar + placeholder DEPENDENCY D5 |
| `apps/portal/src/pages/ortu/BeasiswaOrtuPage.tsx` | Ajukan + pantau beasiswa |
| `apps/portal/src/pages/ortu/LaporanOrtuPage.tsx` | Ringkasan kehadiran + nilai + tagihan per santri |
| `apps/portal/src/pages/ortu/DaftarUlangOrtuPage.tsx` | Form konfirmasi daftar ulang santri — aksi submit ke db.pendaftaran |

### File Registry — Master Santri / Buku Induk

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/master/MasterSantriPage.tsx` | List buku induk + filter status (incl. LULUS) + badge kelengkapan + search |
| `apps/panel/src/pages/master/MasterSantriDetailModal.tsx` | Modal detail 4-tab (Profil/Dokumen/Kesehatan/Riwayat) + WhatsApp button |
| `apps/panel/src/pages/master/MasterSantriEditModals.tsx` | Modal edit per grup field (Kontak Ortu, Data Wali, Kesehatan, Kamar) |
| `apps/panel/src/pages/master/MasterSantriFormModals.tsx` | Modal tambah santri baru (multi-step form) |
| `apps/panel/src/pages/master/AuditTrailSantriPage.tsx` | Audit log mutasi master santri — reads db.auditLog (target_tipe=MasterSantri) |

### File Registry — D6 Commerce Produksi

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/commerce/inventori/BahanBakuPage.tsx` | Split view CRUD bahan baku + riwayat mutasi stok + histori harga sparkline |
| `apps/panel/src/pages/commerce/inventori/AdjustStokModal.tsx` | Modal penyesuaian stok (split dari BahanBakuPage, session 11) |
| `apps/panel/src/pages/commerce/inventori/BahanBakuFormModal.tsx` | Modal tambah/edit bahan baku (split dari BahanBakuPage, session 11) |
| `apps/panel/src/pages/commerce/produksi/ResepProduksiPage.tsx` | Daftar resep + detail komponen + HPP otomatis realtime |
| `apps/panel/src/pages/commerce/produksi/BakeryProduksiPage.tsx` | Batch produksi, validasi stok realtime, konfirmasi atomic |
| `apps/panel/src/pages/commerce/produksi/FCProduksiPage.tsx` | Made-to-order FC: antrian order + estimasi selesai (leadTime), stok dikurangi saat selesai |
| `apps/panel/src/pages/commerce/produksi/WasteLogProduksiPage.tsx` | Waste produksi terpisah dari inventori, approve/reject workflow |
| `apps/panel/src/pages/commerce/produksi/BatchWasteModal.tsx` | Modal batch input waste (multi-row, split dari WasteLogProduksiPage, session 11) |
| `apps/panel/src/store/commerceStoreProduksi.ts` | Action implementations produksi (plain object, di-spread ke useCommerceStore — bukan store terpisah) |

### File Registry — D6 Commerce POS (Modular, Session 10)

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/commerce/pos/KasirPage.tsx` | Router utama POS — orchestrate semua komponen modular |
| `apps/panel/src/pages/commerce/pos/PosOrderlinePanel.tsx` | Panel order lines (daftar item di keranjang) |
| `apps/panel/src/pages/commerce/pos/PosOutletSelector.tsx` | Selector outlet aktif di header POS |
| `apps/panel/src/pages/commerce/pos/PosQtyModal.tsx` | Modal input qty + pilih modifier produk |
| `apps/panel/src/pages/commerce/pos/PosReceiptView.tsx` | Preview + print struk transaksi |
| `apps/panel/src/pages/commerce/pos/PosRekapPanel.tsx` | Panel rekap harian kasir (omzet, transaksi, produk terlaris) |
| `apps/panel/src/pages/commerce/pos/PosVoidModal.tsx` | Modal void/batal transaksi dengan alasan |
| `apps/panel/src/pages/commerce/pos/PosWalletSearch.tsx` | Search + input pembayaran wallet santri |
| `apps/panel/src/pages/commerce/pos/PosTemplateDropdown.tsx` | Dropdown template order favorit |
| `apps/panel/src/pages/commerce/pos/PosRecallModal.tsx` | Modal recall hold order (+ konfirmasi expiry, session 11) |

### File Registry — D6 Commerce Laporan (Session 10-11)

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/commerce/laporan/PenjualanPage.tsx` | Laporan penjualan per outlet + drill-down slide panel detail transaksi+item |
| `apps/panel/src/pages/commerce/laporan/LaporanMarginPage.tsx` | Laporan margin per produk — HPP vs harga jual + export CSV |
| `apps/panel/src/pages/commerce/laporan/LaporanWastePage.tsx` | Laporan waste produksi — jumlah/nilai + export CSV |
| `apps/panel/src/pages/commerce/laporan/LaporanKonsinyasiPage.tsx` | Laporan konsinyasi — penjualan mitra + komisi + export CSV |
| `apps/panel/src/pages/commerce/laporan/ProdukTerlarisPage.tsx` | Laporan produk terlaris per periode/outlet |
| `apps/panel/src/pages/commerce/konsinyasi/RekonsModal.tsx` | Modal rekon komisi konsinyasi per mitra |
| `apps/panel/src/pages/commerce/konsinyasi/BayarKomisiModal.tsx` | Modal bayar komisi dari RekonsKomisiHarian DISETUJUI — proportional per mitra, auto-jurnal debit 2102 → kredit 1001/1002 |
| `apps/panel/src/pages/commerce/outlet/BukaShiftModal.tsx` | Modal buka shift kasir — selector kasir + saldo awal (extracted dari ShiftPage, session 14) |
| `apps/panel/src/pages/commerce/outlet/generateRekonsKomisi.ts` | Pure function: sweep konsinyasi items dari transaksi shift → push RekonsKomisiHarian MENUNGGU_APPROVAL (extracted dari ShiftPage, session 14) |
| `apps/panel/src/pages/commerce/produksi/TemplateProduksiPage.tsx` | Template produksi harian: CRUD template, jalankan hari ini (validasi stok atomic → BatchProduksi → stok update → LogEksekusiTemplate) |

### File Registry — D6 Procurement (Session 10-11)

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/procurement/LaporanProcurementPage.tsx` | Laporan pengadaan 4 tab: Ringkasan, PR, PO, Supplier performance |
| `apps/panel/src/pages/procurement/PenerimaanItemRow.tsx` | Row component penerimaan barang (split dari PenerimaanFormPage, session 11) |

### File Registry — D3 Finance (Session 11)

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/finance/akuntansi/JurnalOtomatisPage.tsx` | Tampilkan db.jurnalAkuntansi — 4 summary cards per refType, filter tipe+periode+search |

---

### File Registry — D4 Akademik (diisi bertahap setelah tiap batch selesai)

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/akademik/AkademikPage.tsx` | Router utama: section+sub → komponen |
| `apps/panel/src/pages/akademik/AkademikSidebar.tsx` | Sidebar navigasi berjenjang |
| `apps/panel/src/pages/akademik/DashboardAkademikPage.tsx` | KPI cards, jadwal hari ini, reminder input nilai |
| `apps/panel/src/pages/akademik/master/TahunAjaranPage.tsx` | CRUD tahun ajaran + semester |
| `apps/panel/src/pages/akademik/master/KalenderAkademikPage.tsx` | Event kalender akademik (libur, ujian, kegiatan) |
| `apps/panel/src/pages/akademik/master/KelasPage.tsx` | CRUD kelas + wali kelas |
| `apps/panel/src/pages/akademik/master/MataPelajaranPage.tsx` | CRUD mapel + KKM + bobot nilai |
| `apps/panel/src/pages/akademik/master/PengajaranManagerPage.tsx` | Assign guru ke mapel+kelas per semester |
| `apps/panel/src/pages/akademik/jadwal/JadwalPage.tsx` | Susun jadwal per kelas, deteksi konflik guru |
| `apps/panel/src/pages/akademik/absensi/AbsensiInputPage.tsx` | Input absensi harian + sinkronisasi izin boarding |
| `apps/panel/src/pages/akademik/absensi/RekapAbsensiPage.tsx` | Rekap kehadiran per santri, badge < 80% |
| `apps/panel/src/pages/akademik/absensi/KoreksiAbsensiPage.tsx` | Log koreksi absensi dengan audit trail |
| `apps/panel/src/pages/akademik/nilai/InputNilaiPage.tsx` | Input nilai per komponen per santri (inline edit, highlight < KKM, finalisasi) |
| `apps/panel/src/pages/akademik/nilai/RekapNilaiPage.tsx` | Rekap nilai akhir per kelas + distribusi + statistik |
| `apps/panel/src/pages/akademik/nilai/RemedialPage.tsx` | Daftar remedial + jadwal + input nilai remedial + tandai lulus |
| `apps/panel/src/pages/akademik/jurnal/JurnalKelasPage.tsx` | Input jurnal kelas per pertemuan + progress bar kurikulum |
| `apps/panel/src/pages/akademik/jurnal/CatatanAnekdotPage.tsx` | Catatan anekdot per santri (split view, timeline, badge negatif bulan ini) |
| `apps/panel/src/pages/akademik/rapor/GenerateRaporPage.tsx` | Generate + preview rapor, cek blokir SPP via db.tagihan langsung |
| `apps/panel/src/pages/akademik/ujian/BankSoalPage.tsx` | Bank soal PG/Essay (CRUD + expand detail + pilihan jawaban) |
| `apps/panel/src/pages/akademik/ujian/DaftarUjianPage.tsx` | Buat ujian dari bank soal + kelola status + lihat soal detail |
| `apps/panel/src/pages/akademik/tahfidz/SetoranHafalanPage.tsx` | Input setoran hafalan + approve/tolak + rekap capaian (split view) |
| `apps/panel/src/pages/akademik/ekskul/DaftarEkskulPage.tsx` | CRUD ekskul + input nilai ekskul per santri per semester |
| `apps/panel/src/store/academicStoreLanjutan.ts` | Action Batch 3+4 (plain exported functions, bukan store — spread pattern seperti commerceStoreProduksi) |
| `apps/panel/src/pages/akademik/KenaikanKelasPage.tsx` | Evaluasi + approval + eksekusi kenaikan kelas (Batch 5) |
| `apps/panel/src/pages/akademik/laporan/LaporanProgresPage.tsx` | % progres kurikulum per mapel per kelas (Batch 5) |
| `apps/panel/src/pages/akademik/laporan/LaporanAnalisisNilaiPage.tsx` | Distribusi nilai, rekap, perbandingan kelas (Batch 5) |
| `apps/panel/src/pages/akademik/laporan/EksporDapodikPage.tsx` | Ekspor Dapodik/EMIS simulasi + riwayat job (Batch 5) |

### File Registry — D6 Procurement

| File | Fungsi |
|------|--------|
| `apps/panel/src/pages/procurement/ProcurementLayout.tsx` | Sidebar layout procurement dengan NavLink active state |
| `apps/panel/src/pages/procurement/ProcurementDashboardPage.tsx` | 4 KPI cards + tabel PR/PO terbaru |
| `apps/panel/src/pages/procurement/SupplierPage.tsx` | CRUD supplier, soft-delete proteksi jika ada PO |
| `apps/panel/src/pages/procurement/PRPage.tsx` | Daftar PR + actions sesuai status (kirim/setujui/tolak/buat PO) |
| `apps/panel/src/pages/procurement/PRFormPage.tsx` | Form buat/edit PR, auto-generate noPR, item dinamis |
| `apps/panel/src/pages/procurement/POPage.tsx` | Daftar PO + actions (kirim/konfirmasi/batal) |
| `apps/panel/src/pages/procurement/POFormPage.tsx` | Form buat/edit PO, auto-fill dari PR, total nilai otomatis |
| `apps/panel/src/pages/procurement/PenerimaanPage.tsx` | Daftar GRN + link ke retur |
| `apps/panel/src/pages/procurement/PenerimaanFormPage.tsx` | Form penerimaan, auto-fill dari PO, proses: update stok+hutang |
| `apps/panel/src/pages/procurement/ReturPage.tsx` | Daftar retur supplier |
| `apps/panel/src/pages/procurement/ReturFormPage.tsx` | Form retur: pilih penerimaan → kurangi stok + kurangi hutang |
| `apps/panel/src/pages/procurement/HutangPage.tsx` | Hutang dagang dengan aging badge + Aging Report tab |
| `apps/panel/src/pages/procurement/PembayaranPage.tsx` | Bayar hutang: pilih supplier → alokasi per hutang → update sisa |

### File Registry — D6 HR/SDM

| File | Fungsi |
|------|--------|
| `apps/portal/src/store/authKaryawanStore.ts` | Auth context ke-4 karyawan — key `pesantren_os_karyawan_session` |
| `apps/portal/src/layouts/KaryawanLayout.tsx` | Navbar + sidebar 6 menu portal karyawan (Dashboard/Profil/Dokumen/Absensi/Cuti/Slip Gaji) |
| `apps/portal/src/pages/karyawan/auth/LoginKaryawanPage.tsx` | Login karyawan + demo box 4 chip, blue theme |
| `apps/portal/src/pages/karyawan/DashboardKaryawanPage.tsx` | Welcome card, notif dok pending, masa kerja, info jabatan, quick links |
| `apps/portal/src/pages/karyawan/ProfilKaryawanPage.tsx` | 3 tab: Data Diri, Riwayat Jabatan, Pelatihan |
| `apps/portal/src/pages/karyawan/DokumenKaryawanPage.tsx` | Summary cards, daftar dokumen + status, modal upload simulasi |
| `apps/portal/src/pages/karyawan/AbsensiPortalPage.tsx` | Check-In/Check-Out simulasi, auto-detect TERLAMBAT (>07:30), riwayat |
| `apps/portal/src/pages/karyawan/CutiPortalPage.tsx` | 3 tab: Cuti (saldo+ajukan), Izin Harian (ajukan), Saldo Cuti cards |
| `apps/portal/src/pages/karyawan/SlipGajiPage.tsx` | Riwayat slip gaji FINAL + summary total, modal preview komponen |
| `apps/panel/src/pages/hr/HRDashboardPage.tsx` | 5 KPI cards (aktif/baru/dokPending/pelatihan/resignPending), distribusi dept+kontrak, tabel karyawan |
| `apps/panel/src/pages/hr/KaryawanPage.tsx` | List karyawan + search/filter + detail panel 4 tab + modal tambah |
| `apps/panel/src/pages/hr/AbsensiKaryawanPage.tsx` | Filter tanggal+karyawan, summary cards, tabel absensi, modal catat |
| `apps/panel/src/pages/hr/CutiKaryawanPage.tsx` | 3 tab: Pengajuan Cuti (approve/tolak), Izin Harian (approve/tolak), Saldo Cuti |
| `apps/panel/src/pages/hr/PayrollPage.tsx` | Split view periode+slip, generate slip dari komponenGajiKaryawan, tandai dibayar, preview slip |
| `apps/panel/src/pages/hr/ResignPage.tsx` | Split view daftar+detail, approve/tolak resign, update statusKaryawan → RESIGN |
| `apps/panel/src/pages/hr/LaporanHRPage.tsx` | 4 tab: Ringkasan (KPI+distribusi+tabel), Absensi (filter bulan), Payroll (riwayat+komponen), Turnover |

### File Registry — Manajemen Aset

| File | Fungsi |
|------|--------|
| `apps/panel/src/store/asetStore.ts` | Zustand store: addAset (auto kodeAset), updateAset (auto mutasi), updateStatusWO (state machine), buatWOdariBoardingLaporan, addBookingFasilitas (conflict check), generatePenyusutan (idempotent garis lurus) |
| `apps/panel/src/pages/aset/AsetPage.tsx` | Router utama: `?section=X&sub=Y` → komponen |
| `apps/panel/src/pages/aset/AsetSidebar.tsx` | Sidebar navigasi berjenjang (Dashboard, Master Aset, Work Order, Booking, Penyusutan, Laporan) |
| `apps/panel/src/pages/aset/DashboardAsetPage.tsx` | 5 KPI cards, per-kategori table, 5 aset terbaru, alert TIDAK_LAYAK >30 hari |
| `apps/panel/src/pages/aset/master/DaftarAsetPage.tsx` | Tabel + filter + slide panel detail + modal tambah/edit/ubah status. Auto-kodeAset saat tambah |
| `apps/panel/src/pages/aset/master/KategoriAsetPage.tsx` | CRUD kategori + toggle aktif/nonaktif (soft delete). Validasi kodeKategori unik |
| `apps/panel/src/pages/aset/workorder/DaftarWOPage.tsx` | Daftar WO + filter + modal aksi sesuai status (terima/mulai/selesai/verifikasi/batalkan) |
| `apps/panel/src/pages/aset/workorder/WOBoardingPage.tsx` | Laporan kerusakan dari Boarding → buat WO. Sync status WO → laporanKerusakanBoarding |
| `apps/panel/src/pages/aset/booking/KalenderBookingPage.tsx` | Kalender bulan + grid per-hari + list booking per tanggal. Modal buat booking + conflict check |
| `apps/panel/src/pages/aset/booking/DaftarBookingPage.tsx` | Tabel semua booking + filter status/fasilitas + setujui/tolak/batalkan |
| `apps/panel/src/pages/aset/PenyusutanPage.tsx` | Summary 3 cards + tabel penyusutan + modal Generate (idempotent, preview aset yang akan dihitung) |
| `apps/panel/src/pages/aset/laporan/LaporanAsetPage.tsx` | 4 summary cards, tabel per-kategori, tabel aset detail, export CSV |
| `apps/panel/src/pages/aset/laporan/LaporanPemeliharaanPage.tsx` | 4 summary cards, top-5 aset WO chart (progress bar), tabel WO + filter |

### File Registry — KDS

| File | Fungsi |
|------|--------|
| `apps/panel/src/store/kdsStore.ts` | Zustand store: addOrderKDS (nomorAntrian auto-increment per hari), mulaiMasak, selesaiMasak, completeOrder, cancelOrder (throw Error jika READY/COMPLETED), updateKonfigurasiKDS, addStasiunDapur, updateStasiunDapur, kirimOrderPOSkeKDS (idempoten), kirimSemuaPOSBelumDikirim |
| `apps/panel/src/pages/kds/KDSPage.tsx` | Router utama: `?section=X&sub=Y` → komponen |
| `apps/panel/src/pages/kds/KDSSidebar.tsx` | Sidebar navigasi berjenjang (Dashboard, Antrian: Tampilan Koki + Monitor Kepala, Laporan: Dashboard Harian + Laporan Harian, Integrasi POS, Konfigurasi) |
| `apps/panel/src/pages/kds/DashboardKDSPage.tsx` | 4 KPI cards (Order Aktif, Sedang Dimasak, Siap Diambil, Selesai Hari Ini), banner pendingSync, tabel order aktif, auto-refresh 10 detik |
| `apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx` | Grid kartu per order PENDING/COOKING/READY, font besar, tombol Mulai Masak/Selesai/Diambil, highlight merah >15 menit |
| `apps/panel/src/pages/kds/antrian/MonitorKepalaPage.tsx` | 4 KPI cards, tabel semua order hari ini, log aktivitas, modal batalkan dengan alasan |
| `apps/panel/src/pages/kds/KonfigurasiKDSPage.tsx` | Tabel stasiun + form tambah, form tampilan (font/urutan/suara), simulasi order baru |
| `apps/panel/src/pages/kds/laporan/DashboardHarianPage.tsx` | 6 KPI cards, grafik bar CSS per jam 06-21, top 5 produk tabel, status stasiun realtime |
| `apps/panel/src/pages/kds/laporan/LaporanHarianPage.tsx` | Filter tanggal/status, 4 summary cards, tabel detail order, modal detail items, rekap produk tabel, export CSV via Blob |
| `apps/panel/src/pages/kds/integrasiPOS/IntegrasiPOSPage.tsx` | Tabel transaksiPOS hari ini + Status KDS badge, tombol Kirim per baris, tombol Kirim Semua bulk (idempoten) |

---

### File Registry — CMS

| File | Fungsi |
|------|--------|
| `apps/panel/src/store/cmsStore.ts` | Zustand store: CRUD artikel+pengumuman, approve/reject, arsip/restore, CRUD galeri+foto, CRUD banner, CRUD halaman (slug auto, revisi), revertToRevisi, CRUD navigasi+footer, CRUD kategori+tag |
| `apps/panel/src/pages/cms/CMSPage.tsx` | Router utama nested `<Routes>` untuk semua sub-route /cms/* |
| `apps/panel/src/pages/cms/CMSSidebar.tsx` | Sidebar navigasi: Konten, Galeri, Banner, Halaman Statis, Aset, Website, Sistem (Log Aktivitas) |
| `apps/panel/src/pages/cms/dashboard/DashboardCMSPage.tsx` | 6 KPI cards + bar chart publikasi 6 bln + top 5 artikel terpopuler + log aktivitas terbaru |
| `apps/panel/src/pages/cms/artikel/DaftarArtikelPage.tsx` | Tabel artikel + filter status/kategori + bulk select + export CSV |
| `apps/panel/src/pages/cms/artikel/FormArtikelPage.tsx` | Editor artikel: toolbar markdown, gambar sampul, sidebar metadata, submit/publish |
| `apps/panel/src/pages/cms/artikel/FormArtikelSidebar.tsx` | Sidebar form artikel: status, kategori, tag, SEO |
| `apps/panel/src/pages/cms/artikel/ApprovalArtikelPage.tsx` | Queue approval: RBAC guard, guard concurrent (skenario 73), tulis logAktivitasCMS pada approve/reject |
| `apps/panel/src/pages/cms/artikel/ApprovalQueuePage.tsx` | Redirect ke /cms/approval/artikel |
| `apps/panel/src/pages/cms/pengumuman/DaftarPengumumanPage.tsx` | Tabel pengumuman + filter + aksi |
| `apps/panel/src/pages/cms/pengumuman/FormPengumumanPage.tsx` | Form pengumuman: judul, konten, target audiens, jadwal, status |
| `apps/panel/src/pages/cms/aset/MediaLibraryPage.tsx` | Grid media + upload simulasi (ObjectURL) + filter tipe + search |
| `apps/panel/src/pages/cms/aset/KategoriPage.tsx` | CRUD kategori konten |
| `apps/panel/src/pages/cms/aset/TagsPage.tsx` | CRUD tag konten |
| `apps/panel/src/pages/cms/galeri/DaftarAlbumPage.tsx` | Daftar album + CRUD + status aktif/arsip |
| `apps/panel/src/pages/cms/galeri/DetailAlbumPage.tsx` | Detail album: grid foto + upload + lightbox + cover photo |
| `apps/panel/src/pages/cms/banner/DaftarBannerPage.tsx` | Tabel banner + filter status + toggle aktif/nonaktif |
| `apps/panel/src/pages/cms/banner/FormBannerPage.tsx` | Form banner: gambar, judul, link, tipe, jadwal |
| `apps/panel/src/pages/cms/halaman/DaftarHalamanPage.tsx` | Daftar halaman statis + parent/child tree + quick actions |
| `apps/panel/src/pages/cms/halaman/FormHalamanPage.tsx` | Editor halaman: markdown editor, tab revisi, slug auto+redirect dialog, SEO meta, template pilihan, parent dropdown |
| `apps/panel/src/pages/cms/website/NavigasiPage.tsx` | CRUD menu navigasi website (tree drag-drop simulasi) |
| `apps/panel/src/pages/cms/website/FooterConfigPage.tsx` | Konfigurasi footer website: kolom + link + copyright |
| `apps/panel/src/pages/cms/log/LogAktivitasCMSPage.tsx` | Log semua aktivitas CMS: filter aksi/tipe/staf/tanggal + search + export CSV |
| `apps/portal/src/pages/website/GaleriPage.tsx` | Publik: grid album galeri yang aktif |
| `apps/portal/src/pages/website/DetailGaleriPage.tsx` | Publik: grid foto album + lightbox keyboard nav |
| `apps/portal/src/pages/website/HalamanStatisPage.tsx` | Publik: render halaman statis dari db, redirect support, breadcrumb, sidebar child pages |

---

## Seed Data Registry

### Master Santri (11 aktif)
| ID | NIS | Nama | Kelas | Lembaga |
|----|-----|------|-------|---------|
| santri-001 | 2026001 | Muhamad Ali Akbar | VII-A | MTs |
| santri-fin-001 | 2026002 | Siti Aisyah Rahmawati | VII-B | MTs |
| santri-fin-002 | 2026003 | Ahmad Fauzi Hidayat | VIII-A | MTs |
| santri-fin-003 | 2026004 | Fatimah Az-Zahra | VIII-B | MTs |
| santri-fin-004 | 2026005 | Abdullah Hasan | IX-A | MTs |
| santri-fin-005 | 2026006 | Khadijah Nur | IX-B | MTs |
| santri-fin-006 | 2026007 | Rizky Pratama | X-A | MA |
| santri-fin-007 | 2026008 | Nurul Hidayah | X-B | MA |
| santri-fin-008 | 2026009 | Daffa Muhammad Faiz | X-A | MA |
| santri-akd-001 | 2026010 | Umar Habibi | VII-A | MTs |
| santri-akd-002 | 2026011 | Zaid Mubarok | VII-A | MTs |

### Staf Penguji (3)
| ID | Nama | Komponen | Bobot |
|----|------|----------|-------|
| staf-005 | Ustaz Mansur | Baca Quran | 40% |
| staf-008 | Ustaz Rasyid | Akademik | 40% |
| staf-009 | Ustaz Hambali | Wawancara | 20% |

### Program Wakaf (3)
| Nama | Target | Terkumpul | Donatur |
|------|--------|-----------|---------|
| Pembangunan Masjid Al-Madinah | 500jt | 275,5jt | 5 |
| Beasiswa Santri Berprestasi | 100jt | 35jt | 3 |
| Pengembangan Perpustakaan | 75jt | 0 | 0 |

### db Arrays (ringkasan)
**D2 PPSB:** `komponenUjian`, `assignPenguji` (baru) · `hasilUjian` update: `nilaiPerKomponen` + `editLog` + `status`

**D3 Finance — Batch 1:**
- `jenisTagihan` (5 item: SPP, UANG_PANGKAL, SERAGAM, BUKU, KEGIATAN)
- `chartOfAccounts` (36 akun: 1xxx Aset, 2xxx Liabilitas, 3xxx Ekuitas, 4xxx Pendapatan, 5xxx HPP/Beban Langsung, 6xxx Beban Operasional)
- `periodeAkuntansi` (9 periode Juli 2025–Maret 2026; Maret 2026 = Buka, sisanya = Ditutup)
- `jurnalAkuntansi` update: referensikan `kodeAkun` dari `chartOfAccounts`

**D3 Finance — Batch 4–5:**
- `anggaranTahunan` (2 record: TA 2025/2026 Final, TA 2026/2027 Draft; masing-masing 7 items per kategoriPengeluaran)

**D3 Finance — Batch 6:**
- `mutasiBankDummy` (10 record: mb-001..010; 5 matched, 3 unmatched, 2 exception; bank BSI/BCA/Mandiri)
- `rekonException` (3 record: re-001 NominalBeda InReview, re-002 TidakRelevan Resolved, re-003 TidakDitemukan Open)

**D3 Finance — Awal:**
- `kategoriPengeluaran`, `pengeluaran`, `programWakaf`, `donasiWakaf`, `anggaranBulanan`
- `tagihan` update: `buktiTransfer` · `walletSantri` update: `mutasi[]`

**D6 Commerce — Produksi Batch 1+2:**
- `bahanBaku` (8 item: Tepung Terigu, Telur, Gula, Mentega, Ayam, Tepung Bumbu FC, Susu, Coklat Bubuk)
- `mutasiBahanBaku` (5 record historis: MASUK stok awal + KELUAR produksi)
- `resepProduksi` (3 resep: Roti Coklat/prod-bakery-001, Donat Gula/prod-bakery-002, Ayam FC/prod-002)
- `batchProduksi` (3 record: bp-001 Roti×20 SELESAI, bp-002 Donat×15 SELESAI, bp-003 Roti×10 DRAFT)
- `orderMTO` (3 record: mto-001+002 SELESAI, mto-003 PROSES; semua Ayam FC)
- `wasteLogProduksi` (3 record: PRODUK_GAGAL APPROVED, BAHAN_KADALUARSA PENDING, SISA_PRODUKSI APPROVED)
- `produk` tambah 2: prod-bakery-001 (Roti Coklat), prod-bakery-002 (Donat Gula)

**D4 Akademik — Batch 1:**
- `tahunAjaran` (1 record: 2025/2026 aktif, berisi 2 semester Ganjil+Genap)
- `eventKalender` (3 record: Libur Idul Fitri, UTS Semester Genap, Pondok Ramadhan)
- `kelas` (4 record: VII-A, VII-B, VIII-A, X-A)
- `mataPelajaran` (6 record: MTK, BIN, BIG, QHD, FIQ, IPA dengan KKM dan bobot masing-masing)
- `pengajaranAssignment` (5 record: assign guru ke mapel+kelas untuk semester aktif)

**D4 Akademik — Batch 2:**
- `slotJadwal` (20 slot: kelas VII-A, sem-genap-2526, Senin–Jumat, 4 slot/hari, 6 mapel: MTK/BIN/BIG/QHD/FIQ/IPA)
- `absensiRecord` (65 record: 3 santri VII-A × 10 hari kerja 2026-03-02 s/d 2026-03-13, mix HADIR/SAKIT/IZIN/ALPHA/TERLAMBAT)
- `koreksiAbsensi` (1 record: koreksi ALPHA → SAKIT oleh Wali Kelas)
- `masterSantri` tambah 2 santri VII-A: santri-akd-001 (Umar Habibi), santri-akd-002 (Zaid Mubarok)
- `pengajaranAssignment` tambah pa-006 (FIQ, staf-010), pa-007 (IPA, staf-011) untuk kelas-7a

**D4 Akademik — Batch 3:**
- `nilaiSantri` (9 record: 3 santri VII-A × 3 mapel MTK/BIN/BIG; santri-akd-002 MTK=57.7 & BIG=64.2 di bawah KKM)
- `remedialRecord` (2 record: rem-001 REMEDIAL_DIJADWALKAN santri-akd-002 MTK, rem-002 PERLU_REMEDIAL santri-akd-002 BIG)
- `jurnalKelas` (5 record: kelas VII-A berbagai mapel, tgl 2026-03-02 s/d 2026-03-06)
- `catatanAnekdot` (4 record: mix POSITIF/NEGATIF/NETRAL untuk santri VII-A)

**D4 Akademik — Batch 4:**
- `statusRaporSantri` (5 record: 2 SIAP kelas-7a, 1 DIBLOKIR santri-akd-002, 1 SIAP kelas-7b, 1 DRAFT kelas-8a)
- `bankSoal` (15 record bs-001..015: 10 PG + 5 Essay, mapel MTK, topik PLSV, mix MUDAH/SEDANG/SULIT)
- `ujianAkademik` (2 record: ujian-akd-001 SELESAI UTS MTK, ujian-akd-002 DRAFT UAS MTK)
- `setoranHafalan` (20 record sh-001..020: 8 untuk santri-001, 7 untuk santri-akd-001, 5 untuk santri-akd-002)
- `ekskul` (3 record: eks-001 Pramuka, eks-002 Futsal, eks-003 Seni Kaligrafi — semua AKTIF)
- `nilaiEkskul` (6 record: 3 santri VII-A × 2 ekskul; mix kehadiran 75–95%, nilai 78–92)
- utils.ts: `hitungNilaiAkhir()` — hitung nilaiAkhir+nilaiHuruf+predikat dari komponen berbobot

**D4 Akademik — Batch 5:**
- `rekorKenaikanKelas` (3 record: santri-001 NAIK, santri-akd-001 NAIK, santri-akd-002 TINGGAL)
- `jobEkspor` (2 record historis: 1 Dapodik SUCCESS + 1 EMIS SUCCESS)

**Payment Gateway:**
- `metodePembayaranPG` (7: VA BCA/Mandiri/BRI, QRIS, GoPay, OVO, DANA)
- `transaksiPG` (3: pg-trx-001 MENUNGGU, pg-trx-002 DIBAYAR, pg-trx-003 KADALUARSA)
- `reconciliationLog` (2: rec-001 SUKSES, rec-002 GAGAL)

**D2 PPSB Backlog:**
- `waitingList` (4: 2 MENUNGGU, 1 DIPROMOSIKAN, 1 DIBATALKAN)
- `ppsbAuditLog` (5: mix APPROVE_DOKUMEN/INPUT_NILAI/UBAH_STATUS, 1 massal)
- `supportTicket` (4: BARU/DIPROSES/SELESAI/MENUNGGU_KONFIRMASI)
- `ticketPercakapan` (4: thread untuk tkt-001 dan tkt-003)
- `taskAssignment` (3: DITUGASKAN/DIKERJAKAN/SELESAI)
- `taskSubtask` (2: 1 selesai, 1 belum)
- `pengajuanPembatalan` (3: DIAJUKAN/SELESAI/DISETUJUI)
- `logEkspor` (2: EXCEL + XML_DAPODIK untuk TA 2025/2026)

**D9 Portal Ortu:**
- `akunOrtu` (3: ortu.ali@gmail.com/hasan.maulana@gmail.com/rahmat.hidayah@gmail.com)
- `pengajuanBeasiswa` (0: array kosong)

**D6 Procurement — Batch 1:**
- `supplier` (4 record: 3 AKTIF, 1 NONAKTIF)
- `purchaseRequest` (3 record: pr-001 DISETUJUI, pr-002 DRAFT auto, pr-003 MENUNGGU_PERSETUJUAN)
- `purchaseRequestItem` (4 record: pr-001×2 items, pr-002×1, pr-003×1)
- `purchaseOrder` (2 record: po-001 DIKIRIM, po-002 DRAFT)
- `purchaseOrderItem` (3 record: po-001×2 items, po-002×1)

**D6 Procurement — Batch 2:**
- `penerimaanBarang` (2 record: grn-001 SELESAI, grn-002 DRAFT)
- `penerimaanBarangItem` (3 record: grn-001×2, grn-002×1)
- `returSupplier` (1 record: ret-001 SELESAI)
- `returSupplierItem` (1 record: rti-001 Tepung 5kg)
- `hutangDagang` (2 record: ap-001 Rp1.7jt, ap-002 Rp700rb; keduanya BELUM_DIBAYAR)
- `pembayaranSupplier` (0 record — array kosong)
- `pembayaranSupplierDetail` (0 record — array kosong)

**D9 Student Portal:**
- `akunSantri` (3: akun-santri-001 Ali Akbar NIS:2026001, akun-santri-002 Umar Habibi NIS:2026010, akun-santri-003 Zaid Mubarok NIS:2026011)

**D3 Finance Lanjutan — Batch 1 (Beasiswa):**
- `programBeasiswa` (4: Prestasi Akademik AKTIF 25%, Yatim Piatu AKTIF 50%, Hafidz Quran AKTIF Rp200rb/bln, KIP Lama NONAKTIF)
- `pengajuanBeasiswaFinance` (4: pjb-001 DISETUJUI, pjb-002 MENUNGGU_REVIEW, pjb-003 PERLU_REVIEW_ULANG, pjb-004 DITOLAK)
- `penerimaanBeasiswaFinance` (2: pnb-001 santri-001 AKTIF, pnb-002 santri-fin-001 AKTIF)

**D3 Finance Lanjutan — Batch 2 (Anggaran + Donasi + Kas Kecil):**
- `anggaranOperasional` (2: ang-001 TA 2025/2026 AKTIF, ang-002 TA 2026/2027 DRAFT)
- `posAnggaranOps` (6: 4 pos untuk ang-001, 2 pos untuk ang-002)
- `programDonasi` (3: Pembangunan Masjid AKTIF, Wakaf Perpustakaan AKTIF, Donasi Lebaran NONAKTIF)
- `donatur` (3: Haji Mahmud PERORANGAN, PT Berkah LEMBAGA, Anonim PERORANGAN)
- `transaksiDonasi` (3: trd-001 LUNAS, trd-002 MENUNGGU_KONFIRMASI, trd-003 LUNAS)
- `pengisianKasKecil` (2: pks-001 DISETUJUI Rp2jt, pks-002 DRAFT Rp1jt)
- `pengeluaranKasKecil` (4: pkk-001..003 TERCATAT, pkk-004 DRAFT — total keluar Rp550rb)

**D3 Finance Lanjutan — Batch 3 (Piutang + Denda):**
- `piutangNonSantri` (3: piut-001 CV Maju Jaya Rp5jt BELUM_LUNAS, piut-002 Pak Ahmad Rp2jt BELUM_LUNAS, piut-003 Toko Berkah MENUNGGU_HAPUS)
- `pembayaranPiutang` (1: ppiu-001 Rp1jt POTONG_GAJI untuk piut-002)
- `aturanDenda` (2: dnd-001 Rp5rb/hari AKTIF, dnd-002 0.5%/hari NONAKTIF)
- `dendaTagihan` (2: dnt-001 3hr Rp15rb, dnt-002 7hr Rp35rb — keduanya aktif)
- `aturanNotifikasiWallet` (1: anw-001 ambang Rp50rb AKTIF)

**D3 Finance Lanjutan — Batch 4 (Jadwal Laporan):**
- `jadwalLaporan` (3: jdl-001 Arus Kas Harian PDF AKTIF, jdl-002 Tagihan Bulanan EXCEL AKTIF, jdl-003 Donasi Mingguan PDF NONAKTIF)
- `logPengirimanLaporan` (3: lpl-001+002 SUKSES untuk jdl-001, lpl-003 GAGAL untuk jdl-002)

**D6 HR/SDM — Batch 1 (Master Data + Portal Auth):**
- `karyawan` (5: kar-001 Ustaz Hendra TETAP/Akademik, kar-002 Budi Santoso TETAP/Keuangan, kar-003 Ustaz Zainul TETAP/Boarding, kar-004 Bu Dina KONTRAK/SDM, kar-005 Pak Slamet HONORER/Keamanan)
- `riwayatJabatan` (3 record historis), `dokumenKaryawan` (3 record), `pelatihanKaryawan` (2 record)
- `akunKaryawan` (4: email match staf panel untuk login portal, kar-005 belum punya akun)

**D6 HR/SDM — Batch 2 (Absensi + Cuti):**
- `absensiKaryawan` (6: mix HADIR/TERLAMBAT/IZIN untuk 5 karyawan tgl 2026-03-24/25)
- `pengajuanIzinKaryawan` (3: izin-kar-001 DISETUJUI, izin-kar-002+003 MENUNGGU)
- `jenisCuti` (3: Tahunan 12hr, Sakit 30hr, Melahirkan 90hr)
- `saldoCuti` (4: kar-001..004, semua jenis Tahunan 2026, saldo bervariasi 9–12 hari)
- `pengajuanCuti` (3: cuti-001 DISETUJUI kar-001, cuti-002 DISETUJUI kar-003, cuti-003 MENUNGGU kar-004)

**D6 HR/SDM — Batch 3 (Payroll):**
- `komponenGaji` (6: Tunjangan Jabatan/Transport/Kehadiran AKTIF + BPJS/Pinjaman/PPh21 AKTIF)
- `gajiPokokGolongan` (4: Gol I–IV range 2.5–10jt)
- `komponenGajiKaryawan` (5: kar-001 2 tunjangan+1 potongan, kar-002 1 tunjangan+1 potongan)
- `payrollPeriode` (2: prl-001 Feb2026 DIBAYAR, prl-002 Mar2026 DRAFT)
- `slipGaji` (2: slip-001/002 for prl-001, keduanya FINAL)

**D6 HR/SDM — Batch 4 (Resign + Laporan):**
- `pengajuanResign` (2: resign-001 kar-005 DISETUJUI, resign-002 kar-004 DIPROSES)

**Manajemen Aset — Batch 1–3:**
- `kategoriAset` (5: FRN Furnitur, ELK Elektronik, KND Kendaraan, DPR Dapur, BGN Bangunan — semua AKTIF)
- `aset` (8: FRN-001..003 meja/kursi/lemari, ELK-001..003 laptop/proyektor/AC, KND-001 motor, DPR-001 kompor — semua AKTIF kecuali ELK-001 DALAM_PERBAIKAN)
- `mutasiAset` (2: historis mutasi laptop ELK-001 antar lokasi)
- `workOrderAset` (4: wo-001 DALAM_PERBAIKAN, wo-002 DIVERIFIKASI, wo-003 DIAJUKAN, wo-004 SELESAI — wo-004 ref ke lkb-001 boarding)
- `laporanKerusakanBoarding` (3: lkb-001 SELESAI sudah terintegrasi WO, lkb-002+003 MENUNGGU)
- `bookingFasilitas` (4: book-001 DISETUJUI, book-002 MENUNGGU, book-003 SELESAI, book-004 DITOLAK — semua untuk Proyektor aset-005)
- `penyusutanAset` (3: pys-001/002 laptop Jan+Feb 2026, pys-003 kendaraan Jan 2026)

**KDS — Batch 1+2:**
- `stasiunDapur` (2: stasiun-001 PRODUKSI AKTIF, stasiun-002 PACKING AKTIF — keduanya outlet-001)
- `konfigurasiKDS` (1: kds-config-001 untuk outlet-001, font 'large', urutan FIFO, suara aktif)
- `orderKDS` (5: kds-order-001+002 COMPLETED, kds-order-003 COOKING, kds-order-004 PENDING, kds-order-005 PENDING+pendingSync:true dari transaksiPOS)
- `itemOrderKDS` (8: items untuk 5 order di atas, mix COMPLETED/COOKING/PENDING)
- `logAktivitasKDS` (4: ORDER_MASUK/MULAI_MASAK/SELESAI_MASAK/COMPLETE actions)

**Session 9 — MasterSantri revamp:**
- `riwayatKelas` (3: rk-001 santri-001 VII-A→VIII-A NAIK, rk-002 santri-fin-001 VII-B→VIII-B NAIK, rk-003 santri-akd-002 VII-A→VII-A TINGGAL — semua TA 2026/2027)
- `masterSantri` diperkaya: 3 record dengan data Fase 2 (foto/akta/KK/wali) + Fase 3 (golongan darah/alergi/riwayat/kontak darurat) + prestasi[] + catatan_kesehatan[]

**Session 10 — Commerce/Procurement:**
- `modifierProduk` (3: mod-001 Level Pedas Ayam Goreng PILIHAN_SATU, mod-002 Ukuran Porsi Nasi PILIHAN_SATU, mod-003 Topping Roti Coklat PILIHAN_BANYAK)
- `ratingSupplier` (6: rating-001..006 — sup-001 rata-rata 4.13/5, sup-002 rata-rata 4.0/5)
- `templateOrderFavorit` (beberapa template order favorit kasir)
- `notaKredit` (1: nota kredit Commerce→Finance bridge, status PENDING_JURNAL)
- `posCounter` (empty array, auto-populated runtime — counter nomor struk per hari)

**Session 12 — CMS:**
- `logAktivitasCMS` (6: lac-001 PUBLISH artikel, lac-002 APPROVE pengumuman, lac-003 PUBLISH galeri, lac-004 SCHEDULE banner, lac-005 REJECT artikel, lac-006 UPLOAD media)

---

## Pain Point Klien — Pesantren Madinatunnajah

> Digali dari discovery session pertama (April 2026).
> Narasumber: PPSB (Ustazah Nadia, Ustaz Abdul Wahid), Keuangan/BMT (Bu Diana),
> Unit Usaha/BUK (Ustaz + staf kantin), Kesantrian (Ustaz Mansur).
> Departemen belum tergali: Akademik, Asrama detail, HR/Kepegawaian.

**Legend status:** ✅ Sudah ada · ⚠️ Sebagian ada / perlu konfigurasi · ❌ Gap — belum ada

### Umum / Cross-Departemen

| # | Masalah | Status |
|---|---------|--------|
| G1 | Data di platform milik pihak luar — pesantren tidak punya ownership | ✅ Sistem milik sendiri setelah go-live |
| G2 | Transfer data manual antar aplikasi → Excel → olah ulang | ✅ Satu sistem terpadu |
| G3 | 3 sistem beda platform saling terhubung — satu error semua kena | ✅ Diselesaikan by design |
| G4 | Maintenance server pihak ketiga malam hari bentrok jam kerja staf | ✅ Sistem sendiri, tidak bergantung pihak ketiga |
| G5 | Double transaksi sering terjadi | ✅ Validasi atomik di store |
| G6 | Tidak ada sistem terpadu | ✅ Diselesaikan by design |

### PPSB

| # | Masalah | Status |
|---|---------|--------|
| P1 | Status kelulusan tidak lengkap — butuh "lulus murni", "lulus dengan catatan", "lulus bersyarat" | ✅ StatusKelulusan sudah ada |
| P2 | Template surat kelulusan tidak bisa dibedakan per lembaga (MI / MTs+MA / RA) | ❌ **Gap** — belum ada |
| P3 | Pendaftar yang batal tidak bisa dihapus bersih dari sistem | ✅ PembatalanPage + soft delete |
| P4 | Validasi siapa yang valid ikut ujian masih manual | ✅ Alur verifikasi dokumen + filter status |
| P5 | Data sistem vs catatan manual sering tidak sinkron | ✅ Satu sistem = satu sumber kebenaran |
| P6 | Sistem sekarang adopsi pesantren lain, banyak yang tidak sesuai | ✅ Sistem baru dari nol |
| P7 | Data PPSB tidak otomatis jadi master data lembaga setelah diterima | ✅ `commitSantri()` atomik |
| P8 | Dokumen upload calon santri tidak bisa diakses lembaga | ✅ BerkasTab per pendaftar |
| P9 | Tidak ada alur jelas untuk hapus/batalkan pendaftar yang iseng | ✅ PembatalanPage dengan alur approve/tolak |

### Keuangan / BMT

| # | Masalah | Status |
|---|---------|--------|
| K1 | Rekap saldo tabungan per nasabah harus cek satu-satu | ✅ WalletTab list semua santri + total saldo |
| K2 | Laporan pengeluaran/penarikan tidak tercatat — neraca hanya pemasukan | ✅ Mutasi wallet masuk & keluar tercatat |
| K3 | Laporan tidak bisa filter per periode — hanya dari awal sampai akhir | ✅ Semua laporan ada filter periode |
| K4 | Laporan pajak harus ngecek jurnal satu-satu manual | ✅ Buku Besar + filter periode + export |
| K5 | Laporan BMT dan unit usaha tidak sinkron | ✅ Commerce revenue otomatis masuk Finance |
| K6 | Guru & staf tidak punya virtual account — setor tunai, input manual | ❌ **Gap** — wallet hanya untuk santri |
| K7 | Rekonsiliasi dengan IDN (partner VA) masih manual via Excel email | ✅ UploadMutasiPage + auto-match ±Rp1.000 |
| K8 | Dana pangkal tidak bisa tracking sisa cicilan per santri | ✅ Tagihan UANG_PANGKAL + riwayat pembayaran |
| K9 | Generate tagihan harus tunggu penempatan kelas dari lembaga | ✅ Generate tagihan by kelas, dependency kelas sudah ada |
| K10 | Tunggakan per kelas tidak bisa dilihat otomatis | ✅ AgingPiutangPage per santri + filter kelas |
| K11 | BMT punya nasabah eksternal (masyarakat umum) — tidak tercakup sistem | ❌ **Gap** — di luar scope saat ini, perlu diskusi |
| K12 | Setiap outlet punya bendahara sendiri, laporan tidak terintegrasi ke BMT | ✅ Manajemen outlet + laporan per outlet |
| K13 | Jurnal usaha dan jurnal BMT harus dijurnal terpisah, tidak otomatis | ✅ Jurnal otomatis dari Commerce ke Finance |
| K14 | Closing harian (tutup buku jam 12 siang) masih manual | ✅ Tutup shift + Z-Read + Rekonsiliasi Kas Shift |
| K15 | Laporan adalah pekerjaan paling bikin lembur — semua manual | ✅ Semua laporan otomatis tersedia |
| K16 | Sistem hanya untuk santri, bukan ekosistem pesantren keseluruhan | ⚠️ Cover santri + staf, nasabah umum belum |

### Unit Usaha / BUK

| # | Masalah | Status |
|---|---------|--------|
| U1 | Kantin olahan tidak bisa track per produk — transaksi hanya nominal total | ⚠️ POS ada produk, mode "angka bulat" tanpa nama produk perlu dikonfigurasi |
| U2 | Tidak tahu margin produk olahan — harga dasar = harga jual | ✅ ResepProduksi + HPP otomatis |
| U3 | Tidak ada komponen bahan baku per produk olahan | ✅ ResepProduksiPage dengan komponen + gramasi |
| U4 | Stok bahan baku tidak tercatat sama sekali | ✅ BahanBakuPage + mutasi otomatis saat produksi |
| U5 | Bug retur double — konsinyasi terhitung dua kali, BMT rugi | ✅ Sistem baru dengan validasi atomik |
| U6 | Transaksi pending setelah retur — uang belum masuk ke supplier | ✅ Tidak bergantung server pihak ketiga |
| U7 | Bug stok — reset ke nol tapi di sistem masih ada sisa | ✅ Stok di-manage dari satu sumber, tidak ada state ganda |
| U8 | Nilai kekayaan outlet tidak sesuai realita — selisih misterius | ✅ Stok real-time dari satu sumber |
| U9 | Laporan keuangan outlet ada angka minus/error, tidak ada panduan solusi | ✅ Validasi sebelum commit + error message eksplisit |
| U10 | Outlet sementara (bazar, market day) tidak bisa punya rekening sendiri | ⚠️ Outlet CRUD ada, linking rekening BMT perlu dikonfigurasi |
| U11 | Semakin banyak outlet semakin repot BMT karena laporan terpisah | ⚠️ Bisa handle banyak outlet, integrasi real-time ke BMT tunggu Supabase |
| U12 | Scanner barcode sering lambat/gangguan | ✅ Input manual sebagai fallback |
| U13 | Konsinyasi retur double merugikan BMT | ✅ Validasi atomik di sistem baru |
| U14 | Tidak bisa tahu margin produk olahan karena tidak ada sistem resep | ✅ ResepProduksi + HPP per produk |
| U15 | Maintenance server pihak ketiga malam hari → data error | ✅ Sistem sendiri, maintenance di tangan sendiri |

### Kesantrian / Pengasuhan

| # | Masalah | Status |
|---|---------|--------|
| S1 | Kartu cashless hanya untuk jajan — belum bisa untuk absensi/gate pass | ⚠️ QR Gate Pass ada, NFC untuk POS ada, NFC untuk absensi belum |
| S2 | Data prestasi & pelanggaran santri tidak bisa diakses orang tua real-time | ✅ Portal Ortu tab Boarding (kedisiplinan, prestasi) |
| S3 | Belum ada rapor kepribadian | ⚠️ Ada catatan anekdot + nilai sikap, belum jadi dokumen rapor kepribadian formal |
| S4 | Status sakit di asrama tidak otomatis link ke absensi kelas — guru absen alpha | ✅ Sinkronisasi izin Boarding → Absensi Akademik |
| S5 | Biro pengasuhan dan akademik bekerja terpisah, tidak ada sinkronisasi | ✅ Cross-domain boarding ↔ akademik sudah diimplementasikan |

### Gap Summary — Yang Belum Ada

| # | Gap | Prioritas |
|---|-----|-----------|
| 1 | Template surat kelulusan per lembaga (MI / MTs+MA / RA) | P3 — CMS |
| 2 | Virtual account / wallet untuk guru & staf | Tindak lanjut HR/SDM |
| 3 | Nasabah eksternal BMT (masyarakat umum) | Di luar scope — perlu diskusi klien |
| 4 | Mode kantin olahan dengan nama produk (bukan hanya nominal) | Konfigurasi produk di POS |
| 5 | Rapor kepribadian sebagai dokumen formal | P3 — perlu journey map |

---

## Panduan Ganti Session & Akun

### IFTTT — Kapan Update CLAUDE.md

| Kondisi | Aksi |
|---------|------|
| Selesai coding domain/batch | Update tabel Status Domain + File Registry |
| Ketemu bug baru | Tambah ke section Bug Teridentifikasi |
| Bug sudah difix | Hapus dari Bug Teridentifikasi |
| Journey map selesai | Update status domain dari 🔲 ke 🟣 |
| Keputusan arsitektur baru | Tambah ke section Keputusan Produk |
| File baru dibuat | Tambah ke File Registry domain terkait |
| Array baru di db.ts | Tambah ke Seed Data Registry |
| Ganti session / ganti akun | Update section Agenda Aktif |
| Fitur di-defer / dicoret | Tambah ke section Fitur yang Dicoret |

JANGAN update CLAUDE.md untuk: hal teknis sementara, debug log, atau catatan yang bukan keputusan final.

---

### Mode 0 — Jalankan Dev Server Lokal (setiap kali mulai kerja)

Buka 4 terminal, jalankan **berurutan** — tunggu Terminal 1 selesai sebelum lanjut:

**Terminal 1 — API (wajib jalan duluan):**
```bash
cd "/Users/macbookpro/Documents/Pesantren OS/pesantren-os/_brief/api" && npm run dev
```
✅ Tunggu: `Pesantren OS API running on http://localhost:3001`

**Terminal 2 — Panel Staf:**
```bash
cd "/Users/macbookpro/Documents/Pesantren OS/pesantren-os" && npm run dev:panel
```
✅ Buka: `http://localhost:5174`

**Terminal 3 — Portal Publik:**
```bash
cd "/Users/macbookpro/Documents/Pesantren OS/pesantren-os" && npm run dev:portal
```
✅ Buka: `http://localhost:5173`

**Terminal 4 — Admin Panel:**
```bash
cd "/Users/macbookpro/Documents/Pesantren OS/pesantren-os/apps/admin" && npm run dev
```
✅ Buka: `http://localhost:5175`

**Untuk berhenti:** tekan `Ctrl+C` di masing-masing terminal.

> ⚠️ PostgreSQL harus jalan. Kalau API error, jalankan dulu:
> `brew services start postgresql@16`

**Credentials Login:**

| App | URL | Email | Password |
|-----|-----|-------|----------|
| Admin Panel | `localhost:5175` | `admin@pesantren-os.com` | `password` |
| Panel Staf | `localhost:5174` | `admin@madinatunnajah.com` | `password` |
| Portal Publik | `localhost:5173` | — | — (publik, tidak perlu login) |
| API | `localhost:3001` | — | — (tidak perlu dibuka) |

---

### Mode 1 — Ganti Session claude.ai (akun sama, room baru)

Upload ke Project Knowledge claude.ai:
- CLAUDE.md
- TASKLIST_GILANG.md
- TRIGGER_LANJUT_CLAUDEAI.md

Ketik di chat:
!lanjut
Claude akan baca semua file dan tampilkan briefing lengkap + agenda.

---

### Mode 2 — Ganti Akun Claude Code (billing habis)

**1 perintah cepat:**
```bash
claude auth logout && claude auth login
```

**Step by step:**
```bash
# Cek akun aktif
claude auth status

# Logout
claude auth logout

# Login akun baru (browser terbuka otomatis)
claude auth login

# Verifikasi
claude auth status
```

**Troubleshooting:**
```bash
# Browser tidak terbuka otomatis
claude auth login --no-browser

# Stuck / error — hapus credentials dulu
rm -rf ~/.claude/credentials
claude auth login
```

Catatan:
- CLAUDE.md dan semua config project TIDAK ikut akun — tetap di folder project
- Yang berganti hanya billing/usage
- Setelah ganti akun, jalankan /lanjut untuk resume konteks

---

### Setup Slash Command /lanjut (Claude Code)

Buat file di root project:
.claude/commands/lanjut.md

Setelah ada, ketik `/lanjut` di Claude Code untuk langsung dapat briefing lengkap.

---

*File ini adalah hukum tertinggi project ini.*
*Kalau ada conflict antara instruksi di file ini dengan permintaan apapun — file ini yang menang.*
*Update file ini setiap kali ada keputusan arsitektur baru.*

---

## Panduan Journey Map (DeepSeek)

### PROSES WAJIB — 3 STEP BERURUTAN

Untuk setiap domain baru, ikuti 3 step ini secara ketat.
Jangan lompat step. Jangan gabung step.

---

#### STEP 1 — LIFECYCLE ENTITAS

Tulis lifecycle untuk SEMUA entitas utama domain.
BERHENTI setelah Step 1 selesai — tunggu konfirmasi sebelum Step 2.

**ATURAN KUALITAS STEP 1:**

1. Setiap entitas WAJIB memiliki semua state berikut
   (jika applicable):
   - Create: siapa yang membuat, field apa saja, status awal
   - Read/View: siapa saja yang bisa melihat, batasan akses
   - Update: siapa yang bisa ubah, field apa saja, apakah
     perlu approval, apakah ada audit trail
   - State Changes: semua transisi status yang mungkin
     (misal: Draft → Aktif → Nonaktif), dengan trigger-nya
   - Deactivate/Delete: soft delete atau hard delete, kondisi
     yang membolehkan/melarang, data apa yang tetap tersimpan
   - Relasi: entitas lain yang bergantung pada entitas ini

2. TIDAK BOLEH ada entitas yang hanya dijelaskan 2-3 baris.
   Setiap entitas minimal 1 paragraf per state.

3. WAJIB sebutkan aktor spesifik di setiap operasi — bukan
   hanya "pengguna" atau "admin". Gunakan nama aktor yang
   sudah didefinisikan di domain tersebut.

4. WAJIB sebutkan cross-domain reference di setiap entitas
   yang berkaitan dengan domain lain.
   Format: [→ D3 FINANCE], [→ D1 IAM], [→ D5 BOARDING], dll.

5. Untuk setiap entitas, wajib jawab 3 pertanyaan ini
   sebelum dianggap selesai didefinisikan:

   **[Pola #1 — Approval Gate]**
   Apakah entitas ini butuh approval sebelum status berubah?
   Siapa approver-nya? Apa yang terjadi kalau ditolak?
   Kalau tidak ada approval → tulis eksplisit "tidak butuh approval".

   **[Pola #2 — Config Dibaca]**
   Apakah ada entitas konfigurasi yang mengatur perilaku
   entitas ini? Di halaman mana config itu dibaca?
   Bagaimana perilaku sistem berubah berdasarkan nilai config?
   Kalau tidak ada config → tulis eksplisit "tidak ada config terkait".

   **[Pola #8 — Business Rule / Constraint]**
   Ada constraint angka atau waktu yang melekat di entitas ini?
   (limit, batas maksimal, expiry, kuota, threshold)
   Apa yang terjadi kalau constraint itu dilanggar?
   Kalau tidak ada constraint → tulis eksplisit "tidak ada constraint".

   **[Pola #9 — UI Trigger & Role Variation]**
   Untuk setiap state transition entitas ini, jawab 3 hal:
   a. UI apa yang memicu transisi tersebut?
      (tombol di halaman mana, modal apa, form submit mana)
   b. Apakah ada perbedaan UI untuk role yang berbeda saat melakukan aksi ini?
      (contoh: admin punya shortcut yang user biasa tidak punya)
   c. Apakah transisi ini menghasilkan side effect di FILE LAIN?
      (route baru di App.tsx, log entry di store lain, komponen lain yang berubah)
   Kalau tidak ada UI trigger → ini background process,
   tandai eksplisit "background process — tidak ada UI trigger".

6. Di akhir STEP 1, tulis ringkasan:
   - Total entitas yang didefinisikan
   - Daftar semua cross-domain dependency yang ditemukan
   - Entitas mana yang paling kompleks dan kenapa
   - Entitas mana yang punya approval gate
   - Entitas mana yang punya constraint bisnis kritis
   - Entitas mana yang punya role-specific UI variation

7. BERHENTI setelah Step 1 selesai — tunggu konfirmasi
   sebelum lanjut ke Step 2.

---

#### STEP 2 — IDENTIFIKASI SKENARIO

Dari lifecycle, identifikasi SEMUA skenario potensial.
BERHENTI setelah Step 2 selesai — tunggu review dan approval sebelum Step 3.

**ATURAN KUALITAS STEP 2:**

1. Format output: daftar bernomor, kelompokkan per cluster.
   Setiap cluster diberi label (A, B, C, ...) dengan nama
   yang deskriptif.

2. Setiap transisi state kritis = satu skenario potensial.
   Jangan batasi jumlah — tulis SEMUA yang terpikir.

3. WAJIB pertimbangkan semua aktor yang terlibat di domain
   ini. Setiap aktor harus punya minimal 1 cluster atau
   beberapa skenario dari sudut pandangnya.

4. WAJIB ada cluster khusus untuk:
   - Cross-domain & Edge Case
   - Laporan & Dashboard
   - Notifikasi & Sistem (jika applicable)

4a. Untuk setiap halaman utama di setiap cluster, wajib tambahkan
    minimal 1 INTERACTION SCENARIO menggunakan probe berikut:

    > "User membuka [nama halaman] dengan tujuan [X].
    > Jabarkan setiap klik dan input yang dilakukan user
    > dari buka halaman sampai tujuannya tercapai."

    Setiap titik dalam jawaban probe yang vague atau tidak spesifik
    ("lalu user mengisi form") = skenario interaksi yang belum selesai.
    Harus dispesifikasikan sampai level: klik tombol mana → modal apa
    yang muncul → field apa yang diisi → submit → hasil apa yang terlihat.

    Format judul: "[nama halaman] — interaction walkthrough: [tujuan user]"

    Contoh probe yang mengekspos gap:
    "User membuka FormArtikelPage dengan tujuan membuat artikel dengan
    gambar di dalam konten. Jabarkan setiap klik..."
    → Jawaban akan tersangkut di "user klik tombol gambar di toolbar"
      karena tombol tersebut belum ada → gap teridentifikasi.

5. Untuk setiap cluster, wajib generate skenario turunan
   berikut — ini BUKAN opsional:

   **[Pola #4 — RBAC Negatif]**
   Setiap skenario happy path wajib punya pasangan:
   "role yang tidak berwenang mencoba aksi ini →
   sistem merespons apa?"
   Minimal 1 skenario RBAC negatif per cluster.

   **[Pola #5 — Print / Export]**
   Setiap cluster yang menghasilkan dokumen atau data
   ringkasan wajib punya skenario:
   "output ini dikonsumsi di luar sistem —
   dicetak / diunduh / dikirim via email"
   Kalau cluster tidak menghasilkan output → tulis eksplisit
   "tidak ada output dokumen di cluster ini".

   **[Pola #6 — Empty State]**
   Setiap halaman utama di cluster wajib punya skenario:
   "halaman dibuka pertama kali, belum ada data —
   apa yang terlihat?"
   Satu skenario empty state per halaman utama, bukan per cluster.

   **[Pola #7 — Dependency Tidak Ada]**
   Setiap skenario yang membaca data dari domain lain
   wajib punya pasangannya:
   "data yang dibutuhkan dari domain lain tidak ada /
   belum diisi — sistem merespons apa?"

6. Di akhir Step 2, tulis:
   - Total skenario yang diidentifikasi
   - Total skenario turunan (#4/#5/#6/#7) yang ditambahkan
   - Pertanyaan untuk konfirmasi (skenario mana yang
     mungkin perlu di-skip atau defer)

7. BERHENTI setelah Step 2 — tunggu review gw sebelum Step 3.
   Jangan langsung tulis journey map.

---

#### REVIEW STEP 2 — WORLD-CLASS BENCHMARKING (WAJIB SEBELUM STEP 3)

Ketika Gilang menyerahkan daftar skenario hasil Step 2,
Claude WAJIB melakukan review + benchmarking sebelum memberi
approval untuk lanjut ke Step 3. Jangan langsung bilang "oke lanjut".

**Proses review wajib:**

1. **Bandingkan dengan world-class benchmark**
   Cari referensi sistem sejenis terbaik di industri global
   (contoh: untuk boarding school → sistem Managebac, Veracross,
   Blackbaud; untuk finance pesantren → SAP Education, PowerSchool
   Finance; untuk POS → Toast, Square for Restaurants; untuk HR →
   Workday, BambooHR; dll — sesuaikan dengan domain yang dikerjakan).
   Identifikasi: fitur/skenario apa yang ada di sistem world-class
   tapi BELUM ada di daftar skenario Gilang.

2. **Identifikasi gap skenario**
   Dari hasil benchmarking, list skenario yang:
   - **Missing critical** — ada di world-class, tidak ada di daftar
     → wajib diusulkan untuk ditambahkan
   - **Missing nice-to-have** — fitur umum tapi bukan blocker
     → diusulkan tapi bisa defer
   - **Over-engineered** — ada di daftar tapi tidak lazim di sistem
     manapun → flagged untuk dikonfirmasi apakah perlu

3. **Output review dalam format ini:**

   ```
   ## REVIEW STEP 2 — [Nama Domain]

   ### Benchmark Referensi
   - [Sistem A]: [kelebihan/fitur relevan]
   - [Sistem B]: [kelebihan/fitur relevan]
   - [Sistem C]: [kelebihan/fitur relevan]

   ### Skenario yang Sudah Baik ✅
   [list cluster/skenario yang sudah coverage-nya bagus]

   ### Gap — Missing Critical ❌
   [nomor]. [nama skenario yang belum ada] — ada di [Sistem X]
   [nomor]. [nama skenario yang belum ada] — ada di [Sistem Y]

   ### Gap — Missing Nice-to-Have ⚠️
   [nomor]. [nama skenario] — common di industri, tapi bisa defer

   ### Skenario yang Perlu Dikonfirmasi ❓
   [nomor]. [nama skenario] — tidak lazim, apakah ini kebutuhan spesifik pesantren?

   ### Rekomendasi Akhir
   Total skenario awal: [X]
   Usulan tambahan (critical): [Y] skenario
   Usulan tambahan (nice-to-have): [Z] skenario
   Skenario untuk dikonfirmasi: [N] skenario
   ```

4. **Cek coverage 8 pola masalah berulang** sebagai safety net
   akhir sebelum memberi approval ke Gilang. Untuk setiap pola,
   verifikasi apakah sudah ter-cover di daftar skenario:

   ```
   ## COVERAGE CHECK — 8 POLA MASALAH

   #1 Approval workflow    → [ ] Ada skenario siapa approve/tolak di setiap entitas signifikan
   #2 Config dibaca        → [ ] Ada skenario eksplisit config mempengaruhi perilaku sistem
   #3 Cross-domain trace   → [ ] Setiap perubahan status penting sudah di-trace efeknya ke domain lain
   #4 RBAC negatif         → [ ] Ada skenario role salah mencoba aksi per cluster
   #5 Print/export         → [ ] Ada skenario output dikonsumsi di luar sistem
   #6 Empty state          → [ ] Ada skenario halaman dibuka saat data kosong
   #7 Dependency kosong    → [ ] Ada skenario data dari domain lain tidak tersedia
   #8 Business rule        → [ ] Ada skenario constraint angka/waktu dilanggar
   ```

   Pola yang belum ter-cover → flagged sebagai Missing Critical ❌
   dan wajib diusulkan sebagai skenario tambahan.

5. **Tunggu keputusan Gilang** — apakah skenario tambahan
   dimasukkan, di-defer, atau diabaikan. Setelah konfirmasi
   final, baru lanjut ke Step 3.

**DILARANG:** Langsung lanjut ke Step 3 tanpa menyelesaikan
review benchmarking ini, meskipun daftar skenario terlihat
sudah lengkap.

---

#### STEP 3 — JOURNEY MAP

Tulis journey map per skenario, per cluster.
Kerjakan satu cluster, lalu BERHENTI dan tunggu konfirmasi
sebelum lanjut ke cluster berikutnya.

**7 ATURAN WAJIB PER SKENARIO:**

1. Dependency — tandai jika bergantung domain lain.
   Format: [DEPENDENCY: nama domain + fase]
   Contoh: [DEPENDENCY: Payment Gateway P2],
           [DEPENDENCY: Asset P3]

2. Edge case cross-domain — apa yang terjadi jika modul
   yang berkaitan belum siap atau error. Wajib ada meskipun
   hanya satu kalimat. Jika benar-benar tidak ada, tulis
   "Tidak ada cross-domain dependency pada skenario ini."

3. Definition of Done — kriteria verifiable langsung
   di browser. Format checkbox □. Minimal 2 checkbox per
   skenario. Bukan kalimat abstrak seperti "sistem berfungsi".

4. Sudut pandang aktor — setiap langkah harus jelas
   siapa yang melakukan aksi. Bold nama aktor.
   Contoh: Admin Keuangan, Sistem, Orang Tua

5. **[Pola #3 — Cross-Domain Side Effect Trace]**
   Setiap langkah yang mengubah status entitas penting
   wajib dilanjutkan dengan pertanyaan:
   "perubahan ini memicu apa di domain lain?"
   Telusuri sampai tidak ada domain lain yang terpengaruh.
   Tandai tiap efek dengan [→ DOMAIN: deskripsi efek].
   Kalau tidak ada efek → tulis eksplisit
   "[→ tidak ada side effect ke domain lain]"

6. **[Pola #10 — UI Inventory per Halaman]**
   Tulis blok UI INVENTORY sebelum langkah-langkah skenario,
   untuk setiap halaman atau modal yang muncul:
   ```
   UI INVENTORY — [NamaPage / NamaModal]:
   Komponen: [sidebar, toolbar, panel, modal — list semua]
   Per aksi:
     - Tombol [X] → aksi [Y] → efek di file [Z]
     - Tombol [A] → membuka route [B] → route terdaftar di App.tsx? □
     - Aksi [C] → menulis log → log writer ada di action yang tepat? □
   Role variation:
     - Jika role === '[X]': tampilkan [tombol/panel Y]
     - Kalau tidak ada perbedaan → tulis "UI sama untuk semua role"
   ```

7. **[Pola #11 — Constraint Checklist]**
   Sebelum skenario dianggap selesai, centang semua:
   □ Constraint angka/limit sudah ada validasinya di store DAN di UI
   □ Semua field di TypeScript type sudah ada di form/UI
   □ Semua status yang bisa diset sudah ada UI untuk mengeksekusinya
   □ Semua store method yang dibuat sudah dipanggil dari komponen UI
   □ Semua aksi yang harusnya nulis log sudah punya log writer

**ATURAN KUALITAS STEP 3:**

1. TIDAK BOLEH ADA skenario yang hanya 2-3 baris. Setiap
   skenario minimal memiliki:
   - Minimal 4 langkah (A, B, C, D...)
   - 1 edge case internal
   - 1 edge case cross-domain
   - Minimal 2 checkbox Definition of Done

2. TIDAK BOLEH menggabungkan 2 skenario berbeda dalam satu
   blok hanya karena mirip. Setiap skenario berdiri sendiri.

3. TIDAK BOLEH menulis "(sama seperti skenario X)" sebagai
   pengganti konten. Jika ada overlap, tulis ulang dari sudut
   pandang aktor yang berbeda secara lengkap.

4. TIDAK BOLEH skip detail langkah dengan kalimat seperti
   "proses seperti biasa" atau "sistem memproses data".
   Setiap langkah harus eksplisit: siapa melakukan apa,
   sistem merespons bagaimana, data apa yang berubah.

5. Setiap cluster harus diakhiri dengan ringkasan:
   - Jumlah skenario di cluster ini
   - Dependency lintas domain yang ditemukan
   - Array/entitas baru yang akan dibutuhkan saat coding

6. Setelah setiap cluster selesai, BERHENTI dan tunggu
   konfirmasi gw sebelum lanjut ke cluster berikutnya.
   Jangan langsung lanjut sendiri.

7. Jika ada skenario yang menurutmu perlu ditambahkan
   (yang belum ada di daftar Step 2), tulis di bagian
   "Skenario Tambahan" di akhir cluster — jangan skip.

8. Gunakan format yang konsisten untuk setiap skenario:
   - Header: ### SKENARIO [nomor]: [judul deskriptif]
   - Bold nama aktor di setiap langkah
   - Bullet untuk edge case
   - Checkbox □ untuk Definition of Done
   - [→ DOMAIN] untuk setiap cross-domain reference

---

### Template Prompt — Siap Pakai

> Minta Claude generate prompt ini, lalu paste ke DeepSeek.
> Review Step 2 dikerjakan oleh Claude (bukan DeepSeek).

---

#### TEMPLATE STEP 1 — LIFECYCLE ENTITAS

```
Kita sedang memetakan domain [NAMA DOMAIN] untuk sistem Pesantren OS
— sistem manajemen terpadu pesantren berbasis React + TypeScript.

Tugas kamu di Step 1: petakan lifecycle untuk SEMUA entitas utama
domain ini. BERHENTI setelah Step 1 selesai, jangan lanjut ke Step 2.

---

## FORMAT PER ENTITAS

Untuk setiap entitas, tulis semua state berikut (jika applicable):

- Create      : siapa yang membuat, field apa saja, status awal
- Read/View   : siapa saja yang bisa melihat, batasan akses
- Update      : siapa yang bisa ubah, field apa saja, perlu approval?
                ada audit trail?
- State Changes: semua transisi status (misal: Draft → Aktif → Nonaktif)
                 beserta trigger-nya
- Deactivate  : soft delete atau hard delete? kondisi yang membolehkan/
                melarang? data apa yang tetap tersimpan?
- Relasi      : entitas lain yang bergantung pada entitas ini

---

## STANDAR KUALITAS

1. TIDAK BOLEH ada entitas yang hanya dijelaskan 2-3 baris.
   Minimal 1 paragraf per state.
2. WAJIB sebutkan aktor spesifik di setiap operasi — bukan hanya
   "pengguna" atau "admin".
   Aktor domain ini: [SEBUTKAN AKTOR]
3. WAJIB tandai cross-domain reference dengan format:
   [→ D3 FINANCE], [→ D4 AKADEMIK], [→ D5 BOARDING], dll.

---

## 4 PERTANYAAN WAJIB PER ENTITAS

Setelah lifecycle selesai, jawab 4 pertanyaan ini untuk setiap entitas:

[#1 — Approval Gate]
Apakah entitas ini butuh approval sebelum status berubah?
Siapa approver-nya? Siapa yang bisa menolak? Apa konsekuensi penolakan?
Kalau tidak ada → tulis eksplisit "tidak butuh approval".

[#2 — Config Terkait]
Apakah ada entitas konfigurasi yang mengatur perilaku entitas ini?
Di halaman / fitur mana config itu dibaca?
Bagaimana perilaku sistem berubah berdasarkan nilai config tersebut?
Kalau tidak ada → tulis eksplisit "tidak ada config terkait".

[#8 — Constraint Bisnis]
Ada constraint angka atau waktu yang melekat di entitas ini?
(limit, batas maksimal, expiry, kuota, threshold, dll)
Apa yang terjadi kalau constraint itu dilanggar?
Kalau tidak ada → tulis eksplisit "tidak ada constraint".

[#9 — UI Trigger & Role Variation]
Untuk setiap state transition entitas ini:
a. UI apa yang memicu transisi? (tombol di halaman mana, modal apa)
b. Apakah ada perbedaan UI untuk role yang berbeda?
   (admin punya shortcut yang user biasa tidak punya?)
c. Apakah transisi ini menghasilkan side effect di file lain?
   (route App.tsx, log entry, komponen lain yang berubah)
Kalau background process → tulis "tidak ada UI trigger".

---

## RINGKASAN WAJIB DI AKHIR STEP 1

- Total entitas yang didefinisikan
- Daftar semua cross-domain dependency yang ditemukan
- Entitas mana yang paling kompleks dan kenapa
- Entitas mana yang punya approval gate
- Entitas mana yang punya constraint bisnis kritis
- Entitas mana yang punya role-specific UI variation

---

## KONTEKS DOMAIN

[PASTE DESKRIPSI SINGKAT DOMAIN DI SINI — tujuan domain, ruang
lingkup, aktor utama, entitas yang sudah diketahui, relasi ke
domain lain yang relevan]
```

---

#### TEMPLATE STEP 2 — IDENTIFIKASI SKENARIO

```
Ini Step 2 dari proses journey mapping domain [NAMA DOMAIN].

Step 1 sudah selesai dan disetujui. Hasil lifecycle:
[PASTE HASIL STEP 1 DI SINI]

---

Tugas kamu di Step 2: identifikasi SEMUA skenario potensial dari
lifecycle di atas. BERHENTI setelah Step 2 selesai, jangan tulis
journey map.

---

## FORMAT OUTPUT

- Daftar bernomor, kelompokkan per cluster
- Setiap cluster diberi label (A, B, C...) dengan nama deskriptif
- Setiap transisi state kritis = satu skenario potensial
- Jangan batasi jumlah — tulis SEMUA yang terpikir

---

## CLUSTER WAJIB

Pastikan ada cluster khusus untuk:
- Cross-domain & Edge Case
- Laporan & Dashboard
- Notifikasi & Sistem (jika applicable)

---

## INTERACTION SCENARIO WAJIB PER HALAMAN UTAMA

Untuk setiap halaman utama di setiap cluster, tambahkan minimal 1
skenario dengan probe berikut:

> "User membuka [nama halaman] dengan tujuan [X].
> Jabarkan setiap klik dan input dari buka halaman sampai tujuan tercapai."

Setiap titik yang jawabannya vague = gap yang harus dispesifikasikan.
Format judul: "[nama halaman] — interaction walkthrough: [tujuan user]"

---

## SKENARIO TURUNAN WAJIB PER CLUSTER

Untuk setiap cluster, generate skenario turunan berikut.
Ini BUKAN opsional — semua wajib ada:

[#4 — RBAC Negatif]
Setiap skenario happy path wajib punya pasangan:
"role yang tidak berwenang mencoba aksi ini → sistem merespons apa?"
Minimal 1 skenario RBAC negatif per cluster.
Format judul: "[nama skenario] — akses ditolak (RBAC)"

[#5 — Print / Export]
Setiap cluster yang menghasilkan dokumen atau data ringkasan wajib
punya skenario: "output ini dikonsumsi di luar sistem —
dicetak / diunduh / dikirim"
Kalau cluster tidak menghasilkan output → tulis eksplisit:
"Tidak ada output dokumen di cluster ini."

[#6 — Empty State]
Setiap halaman utama di cluster wajib punya skenario:
"halaman dibuka pertama kali, belum ada data — apa yang terlihat?"
Satu skenario empty state per halaman utama.
Format judul: "[nama halaman] — kondisi data kosong"

[#7 — Dependency Tidak Ada]
Setiap skenario yang membaca data dari domain lain wajib punya
pasangannya: "data yang dibutuhkan dari [domain X] tidak ada /
belum diisi — sistem merespons apa?"
Format judul: "[nama skenario] — dependency [domain] tidak tersedia"

---

## RINGKASAN WAJIB DI AKHIR STEP 2

- Total skenario utama yang diidentifikasi
- Total skenario turunan (#4/#5/#6/#7) yang ditambahkan
- Total keseluruhan
- Pertanyaan konfirmasi: skenario mana yang mungkin perlu
  di-skip atau defer ke fase selanjutnya?
```

---

#### TEMPLATE REVIEW STEP 2 — WORLD-CLASS BENCHMARKING

> Kirim ke Claude (bukan DeepSeek) setelah dapat output Step 2.

```
Tolong lakukan Review Step 2 untuk domain [NAMA DOMAIN].

Ini hasil Step 2 dari DeepSeek:
[PASTE HASIL STEP 2 DI SINI]

Lakukan:
1. Benchmark vs sistem world-class sejenis
2. Identifikasi gap skenario (missing critical / nice-to-have /
   over-engineered)
3. Cek coverage 8 pola masalah berulang:
   #1 Approval workflow
   #2 Config dibaca
   #3 Cross-domain side effect trace
   #4 RBAC negatif
   #5 Print/export
   #6 Empty state
   #7 Dependency kosong
   #8 Business rule / constraint

Output dalam format:
- Benchmark Referensi
- Skenario yang Sudah Baik ✅
- Gap Missing Critical ❌
- Gap Missing Nice-to-Have ⚠️
- Skenario Perlu Dikonfirmasi ❓
- Coverage Check 8 Pola
- Rekomendasi Akhir

Tunggu keputusan gw sebelum lanjut ke Step 3.
```

---

#### TEMPLATE STEP 3 — JOURNEY MAP (per cluster)

```
Ini Step 3 dari proses journey mapping domain [NAMA DOMAIN].

Step 2 sudah disetujui. Daftar skenario final:
[PASTE DAFTAR SKENARIO FINAL DI SINI]

---

Tugas kamu di Step 3: tulis journey map untuk cluster [LABEL]:
[NAMA CLUSTER]. BERHENTI setelah cluster ini selesai, tunggu
konfirmasi sebelum lanjut ke cluster berikutnya.

---

## 7 ATURAN WAJIB PER SKENARIO

1. Dependency
   Tandai jika bergantung domain lain.
   Format: [DEPENDENCY: nama domain + fase]

2. Edge Case Cross-Domain
   Apa yang terjadi jika modul yang berkaitan belum siap atau error?
   Kalau tidak ada: tulis "Tidak ada cross-domain dependency
   pada skenario ini."

3. Definition of Done
   Kriteria verifiable langsung di browser. Format checkbox □.
   Minimal 2 checkbox per skenario.
   Contoh benar: "□ Status berubah jadi 'Disetujui' dan muncul
   di dashboard musyrif"
   BUKAN: "□ data tersimpan di database"

4. Sudut Pandang Aktor
   Setiap langkah harus jelas siapa yang melakukan aksi.
   Bold nama aktor di setiap langkah.

5. [#3 — Cross-Domain Side Effect Trace]
   Setiap langkah yang mengubah status entitas penting wajib
   dilanjutkan: "perubahan ini memicu apa di domain lain?"
   Telusuri sampai tidak ada domain lain yang terpengaruh.
   Tandai: [→ DOMAIN: deskripsi efek]
   Kalau tidak ada: tulis "[→ tidak ada side effect ke domain lain]"

6. [#10 — UI Inventory per Halaman]
   Tulis blok UI INVENTORY sebelum langkah-langkah, untuk setiap
   halaman atau modal yang muncul dalam skenario ini:

   UI INVENTORY — [NamaPage]:
   Komponen: [list semua: sidebar, toolbar, panel, modal]
   Per aksi:
     - Tombol [X] → aksi [Y] → efek di file [Z]
     - Tombol [A] → membuka route [B] → terdaftar di App.tsx? □
     - Aksi [C] → menulis log → log writer ada di action tepat? □
   Role variation:
     - Jika role === '[X]': [tombol/panel Y] muncul
     - Kalau tidak ada → "UI sama untuk semua role"

7. [#11 — Constraint Checklist]
   Sebelum skenario selesai, centang:
   □ Constraint angka/limit → validasi di store DAN di UI
   □ Field di TypeScript type → ada di form/UI
   □ Status yang bisa diset → ada UI untuk mengeksekusinya
   □ Store method yang dibuat → dipanggil dari komponen UI
   □ Aksi yang harusnya nulis log → log writer ada di semua titik

---

## STANDAR KUALITAS PER SKENARIO

- Minimal 4 langkah (A, B, C, D...)
- 1 edge case internal
- 1 edge case cross-domain
- Minimal 2 checkbox Definition of Done
- TIDAK BOLEH menulis "proses seperti biasa" atau
  "sistem memproses data" — setiap langkah harus eksplisit:
  siapa melakukan apa, sistem merespons bagaimana,
  data apa yang berubah

---

## FORMAT PER SKENARIO

### SKENARIO [nomor]: [judul deskriptif]

AKTOR UTAMA: [nama aktor]
TRIGGER: [apa yang memulai skenario ini]

LANGKAH:
A. **[Aktor]** melakukan X
   [→ DOMAIN: efek ke domain lain jika ada]
B. **Sistem** merespons Y — data Z berubah
   [→ tidak ada side effect ke domain lain]
C. ...

EDGE CASE INTERNAL:
- [kondisi abnormal dalam domain ini]

EDGE CASE CROSS-DOMAIN:
- [kondisi abnormal yang melibatkan domain lain]
[DEPENDENCY: Domain X P-sekian — jika ada]

DEFINITION OF DONE:
□ [kriteria verifiable di browser 1]
□ [kriteria verifiable di browser 2]

---

## RINGKASAN WAJIB DI AKHIR CLUSTER

- Jumlah skenario di cluster ini
- Dependency lintas domain yang ditemukan
- Array / entitas baru yang akan dibutuhkan saat coding
```

---

## Session Log

> Dimulai dari Session 7. Session 1–6 tidak direkonstruksi.
> Format: tambah baris baru setiap awal session berikutnya.

| Session | Tanggal | Yang Dikerjakan |
|---------|---------|-----------------|
| 7 | 11 Apr 2026 | D5 Boarding Batch 1–6 selesai · D6 HR/SDM Batch 1–4 selesai · Manajemen Aset Batch 1–3 selesai · KDS Batch 1+2 selesai · Sidebar refactor (accordion + slim mode) · RoleStaf diperluas 16→25 · Seed staf 12→21 |
| 8 | 12 Apr 2026 | 58 pain points discovery session Pesantren Madinatunnajah ditambah ke CLAUDE.md (PPSB/Keuangan/Unit Usaha/Kesantrian, status ✅⚠️❌, gap summary) · Buat 3 file workshop MD: workshop-unit-usaha.md (44 slide, 8 cluster, 24 skenario), workshop-keuangan.md (36 slide, 6 cluster, 20 skenario), workshop-ppsb.md (36 slide, 6 cluster, 20 skenario) · Slide "Alur Keseluruhan" ditambah per cluster di semua file · KDS masuk workshop Unit Usaha sebagai Cluster H (skenario 21–24) |
| 9 | 13 Apr 2026 | Verifikasi 28 entity D3 Finance ke codebase · Extend MasterSantri interface (GolonganDarah, StatusMasterSantri, field Fase 2+3, prestasi[], catatan_kesehatan[]) · Seed 3 record diperkaya · MasterSantriPage 4-tab modal + badge kelengkapan + filter LULUS · AuditTrailSantriPage (baru) + MasterSantriDetailModal/EditModals/FormModals · Portal Ortu DaftarUlangOrtuPage (konfirmasi daftar ulang berfungsi) · OrtuLayout + DashboardOrtuPage update · KDS PATCH-01 per-station routing + PATCH-02 audio alert (Web Audio API) · Fix boarding alokasi santri raw ID · riwayatKelas array baru (3 records) |
| 10 | 16 Apr 2026 | POS refactor modular (KasirPage → 8 komponen: PosOrderlinePanel/OutletSelector/QtyModal/ReceiptView/RekapPanel/VoidModal/WalletSearch/TemplateDropdown) · Commerce Laporan baru: LaporanMarginPage, LaporanWastePage, LaporanKonsinyasiPage (+ export CSV) · CommerceSidebar updated · Procurement: LaporanProcurementPage (4 tab), SupplierPage rating sistem, PenerimaanFormPage partial receive · DB arrays baru: modifierProduk (3), ratingSupplier (6), templateOrderFavorit, notaKredit, posCounter · IMPLEMENTATION_PLAN_COMMERCE_KDS_PROCUREMENT.md + .claude/commands/audit.md dibuat |
| 11 | 16 Apr 2026 | Batch G1-G4: POS logic fixes (tooltip bundling, batas promo max 2, guard stok, expiry hold+recall konfirmasi) · Procurement workflow (partial receive DITERIMA_SEBAGIAN, approval PO+RBAC MANAJER_PRODUKSI, upload invoice simulasi) · Commerce intel (estimasi MTO leadTime, stok alert banner, filter cross-outlet wallet, rekon komisi konsinyasi RekonsModal) · Export+Integration (CSV semua laporan, NotaKredit Commerce→Finance bridge, BatchWasteModal, histori harga beli sparkline, drill-down PenjualanPage) · Refactor splits: PenerimaanItemRow, AdjustStokModal, BahanBakuFormModal, BatchWasteModal · Finance: JurnalOtomatisPage (baru), CoA modal edit nama akun, KasKecilPage alert()→toast, PengeluaranTab audit trail dari session, printLaporan() utility, tombol Cetak di Laporan/Neraca/ArusKas · Bugfixes: POPage import/role, ProcurementDashboard fields, TampilanKoki cfg · POS-01 issue resolved |
| 12 | 19 Apr 2026 | CMS Batch 1–3 selesai: Artikel+Pengumuman+Approval (guard concurrent, log entry), Media Library, Galeri panel+portal (lightbox), Banner CRUD+form, Halaman Statis+Revisi+Redirect, FormHalamanPage (slug auto/redirect dialog/SEO), Dashboard CMS revamp (6 KPI+bar chart+log preview), Export CSV DaftarArtikelPage, LogAktivitasCMSPage (filter tipe/aksi/staf/tanggal+export), CMSSidebar +Galeri/Banner/Halaman/Sistem, ExecDashboard 4 domain card baru (HR/Boarding/Aset/CMS). DB: logAktivitasCMS (6 seed), type LogAktivitasCMS+AksiLogCMS+TipeKontenLogCMS. Portal: /galeri/:albumId + /halaman/:slug + /halaman/:parent/:slug |
| 13 | 22 Apr 2026 | Audit + fix Deck C Unit Usaha & Produksi: Q2 auto-jurnal POS (debit 1001/2101 → kredit 4008) + Produksi (debit 5010 → kredit 1202) + Waste (debit 5011 → kredit 1202) ditambah ke commerceStoreProduksi.ts · Q15 Mode Offline POS: toggle offline di KasirPage, QRIS diblokir offline, badge OFFLINE di RekapPanel, Sync Offline button + auto-jurnal pending · JurnalOtomatisPage extend: refType produksi_batch + waste_produksi + summary cards · Deck C rewrite 21→23 slide: koreksi MTO/KDS alur manual (bukan otomatis), NFC simulasi caveat, QRIS simulasi label, konsinyasi komisi per-transaksi, Keuangan Otomatis dengan kode COA real · 2 slide baru: 7b Mode Offline + 9b Jembatan Unit Usaha↔Finance (day-in-life 4 entri jurnal) |
| 14 | 23 Apr 2026 | Konsinyasi enhancements selesai (6 tasks A+B+E+H+1+C+D): Task A fix void stok_terjual konsinyasi, Task B fix refType POS auto-jurnal, Task E PenerimaanKonsinyasi stok_titip modal, Task H+1 Z-Read trigger ShiftPage → generateRekonsKomisi → RekonsKomisiHarian + KomisiHarianPage approve/bayar + BayarKomisiModal (auto-jurnal debit 2102 → kredit 1001/1002, proportional per mitra), Task C TemplateProduksiHarian (jalankan hari ini + stok validation + LogEksekusiTemplate), Task D bahanBakuId link produk↔bahanBaku (PenerimaanFormPage+ReturFormPage auto stok sync). Extras: HutangKomisiPage Antrian Bayar section (DISETUJUI rekons), ProdukPage bahanBakuId dropdown. Refactor: ShiftPage split → BukaShiftModal.tsx + generateRekonsKomisi.ts (Aturan #8). Types: JurnalAkuntansi.refType + komisi_konsinyasi + komisi_harian. 0 TS errors. |

---

## Slide Deck — Status & Kronologi

> Last updated: April 2026

### File Output Aktif

| File | Slides | Tujuan | Status |
|------|--------|--------|--------|
| `PesantrenOS_V4_InkStone.pptx` | 23 | Presentasi ke pesantren — narasi lengkap | ✅ Final |
| `PesantrenOS_DEKS_BI.pptx` | 12 | Pitch ke DEKS Bank Indonesia | ✅ Final |
| `PesantrenOS_Katalog_Produk.pptx` | 32 | Katalog semua domain — leave-behind | ✅ Final |

---

### V1 → V4 (Deck Pesantren)

**V1** — 14 slide. Sudut pandang developer. Fitur-first, hub diagram, roadmap. Tidak ada data eksternal, tidak ada empati.

**V2** — 13 slide. Empati-first. Struktur: hari kerja staf → biaya diam → solusi → komitmen. Tidak ada data krisis, tidak ada kompetisi.

**Katalog Produk** — 32 slide. Semua 11 domain + HR/SDM + Alumni + Payment Gateway. Self-explanatory, untuk dikirim setelah meeting.

**V3** — Struktur direncanakan, tidak jadi file terpisah. Digabung langsung ke V4.

**V4 (aktif)** — 23 slide. Design system: **Ink & Stone** (`#0E0E0E` near-black, `#C9A84C` gold antik, `#F7F4EE` off-white, Cambria serif, diamond motif). Chapter labels: Titik Awal → Cermin → Persimpangan → Titik Balik → Jalan Keluar → Horizon → Amanah → Langkah Pertama.

Penambahan vs V2:
- Slide 6: dual chart — santri turun vs pesantren naik 3× (sumber: Kemenag RI)
- Slide 7: peta kompetisi visual 5 segmen (Sekolah Rakyat, Garuda, IBS Modern, Sekolah Alam/Komunitas, Sesama Pesantren)
- Slide 8–9: detail per segmen kompetisi (ancaman negara + ancaman pasar)
- Slide 13–14: setelah sistem berjalan — 3 level (strategis, manajerial, operasional)
- Slide 16: keamanan data — 3 lapisan mekanisme konkret
- Slide 18: transparansi biaya — 3 bucket (berulang, transaksi, satu kali) + setup fee di bucket 3
- Tidak ada bahasa informal (lo/elu)

---

### Deck DEKS BI (aktif)

**Branding:** Kaabaverse (bukan Gilang & Bobby). "Created by Gilang & Bobby" ada tapi samar di semua slide.

**Design system:** Navy (`#0B1F3A`) + Gold (`#C9A84C`) + Ivory (`#F5F2EB`). Lebih institutional dari V4.

**Angle:** Bukan pitch ke pesantren. Pitch ke BI supaya BI membiayai lisensi Pesantren OS untuk pesantren binaannya → transformasi masif sekaligus → BI dapat data ekonomi syariah yang belum pernah ada.

**Status produk yang dikomunikasikan:** Prototype aktif, dalam finalisasi, implementasi bertahap per modul — bukan "sudah berjalan".

**Langkah yang diusulkan dari meeting:** Letter of Intent (LOI) — tidak mengikat, detail dibahas setelah.

**Struktur 12 slide:**
1. Cover — PESANTREN OS hero, ditujukan ke DEKS BI
2. Konteks — 42.433 pesantren, ~5 juta civitas, <5% terdigitalisasi
3. Gap — 4 masalah yang belum terjawab
4. Solusi — prototype aktif, implementasi bertahap per modul
5. Benefit pesantren — 3 kolom: pimpinan, staf, orang tua & santri
6. Yang BI dapat — 6 jenis data agregat anonim + disclaimer sovereignty
7. Model kolaborasi — 3 pihak: BI memberi/mendapat, pesantren, Kaabaverse
8. Skala bertahap — Fase 1: 3–5 pesantren, Fase 2: 20–50, Fase 3: 100+
9. Kenapa sekarang — urgensi kompetisi + 5 alasan BI bergerak sekarang
10. Transparansi biaya — 3 bucket (berulang, transaksi, satu kali)
11. Langkah selanjutnya — LOI, 4 topik yang perlu didiskusikan
12. Penutup

**Catatan penting slide 6–7 (data sovereignty vs nilai BI):**
Tidak kontradiksi. Yang dibagi ke BI adalah **agregat statistik anonim** — bukan data raw pesantren. Data raw tetap di server masing-masing pesantren. Partisipasi berdasarkan persetujuan eksplisit. Sudah dicantumkan secara eksplisit di slide 6 (disclaimer gold) dan slide 7 (kolom Kaabaverse: "agregasi data anonim — tanpa akses data raw").

---

### Sumber Data yang Dipakai (Deck BI)

| Data | Sumber | Link |
|------|--------|------|
| 42.433 pesantren | Kemenag RI 2024/2025 | databoks.katadata.co.id/en/education/statistics/68e38957916b1 |
| Santri turun 72% (4,8 juta → 1,37 juta) | Kemenag RI EMIS | emis.kemenag.go.id/pontren/statistik/pontren |
| Analisis penurunan santri | GoodStats | data.goodstats.id/statistic/jumlah-santri-anjlok-4-tahun-terakhir-pesantren-hadapi-tantangan-serius-beLNe |
| Sekolah Rakyat (165 sekolah, 16.000 siswa) | Kemenpan-RB | menpan.go.id/site/berita-terkini/berita-daerah/sekolah-rakyat-program-pemutus-rantai-kemiskinan |
| Sekolah Garuda (Rp2T, 12 sekolah, target 100) | Kemenkeu RI | mediakeuangan.kemenkeu.go.id/article/show/sma-unggul-garuda-pintu-menuju-kampus-top-luar-negeri |
| Perpres Sekolah Garuda No. 116/2025 | Setneg RI | setneg.go.id/baca/index/inilah_perpres_tentang_sekolah_unggul_garuda |
| 63,2% NU minat mondokkan anak | Alvara Research 2024 | nu.or.id/opini/jumlah-santri-menurun-alarm-pudarnya-pesona-pesantren-Zne3e |

---

## Discovery Session — Pain Points Pesantren Madinatunnajah

> Sumber: Rekaman discovery session ~2 jam dengan staf Pesantren Madinatunnajah
> Tanggal: April 2026
> Departemen: PPSB, Keuangan (BUK), Unit Usaha (BUK), Kesantrian

### Status Legend
- ✅ Sudah ada di sistem — fitur berfungsi end-to-end
- ⚠️ Sebagian ada — perlu penyesuaian atau fitur tambahan
- ❌ Belum ada — gap nyata, perlu dibangun

---

### A. PPSB (Penerimaan Peserta Didik Baru)

| # | Pain Point | Status | Catatan |
|---|-----------|--------|---------|
| 1 | Data calon santri tersebar di Google Form, WhatsApp, dan Excel — tidak satu tempat | ✅ | Portal pendaftaran + Panel PPSB sudah ada |
| 2 | Tidak ada notifikasi otomatis ke calon santri saat status berubah | ⚠️ | UI ada, integrasi WhatsApp/email defer ke D8 |
| 3 | Berkas fisik masih dikirim via pos/diantar — tidak ada upload digital | ✅ | Upload dokumen di portal sudah ada |
| 4 | Panitera PPSB harus cek WhatsApp manual untuk tahu siapa yang sudah bayar DP | ✅ | Konfirmasi pembayaran di panel sudah ada |
| 5 | Tidak ada sistem antrian / waiting list — penolakan tidak terstruktur | ✅ | WaitingListPage sudah ada |
| 6 | Nilai ujian masih ditulis di kertas, direkap manual ke Excel | ✅ | PpsbPenilaianPage sudah ada |
| 7 | Koordinator tidak bisa monitor siapa saja yang sudah divalidasi berkasnya | ✅ | DetailPendaftarModal + BerkasTab sudah ada |
| 8 | Penguji tidak tahu jadwal komponen ujian yang harus mereka nilai | ✅ | RBAC per komponen di PpsbPenilaianPage |
| 9 | Hasil ujian tidak bisa langsung dilihat — harus tunggu rekap manual | ✅ | UjianTab read-only sudah ada |
| 10 | Tidak ada template surat resmi (penerimaan, penolakan, panggilan ujian) per lembaga | ❌ | **GAP** — belum ada fitur cetak surat per lembaga |
| 11 | Data daftar ulang tidak terkoordinasi dengan kamar/kelas | ✅ | Onboarding → Boarding + Akademik sudah ada |
| 12 | Pembatalan pendaftaran tidak ada alur refund yang jelas | ✅ | PembatalanPage + refund flow simulasi sudah ada |
| 13 | Helpdesk manual via WhatsApp — tidak ada history percakapan | ✅ | HelpdeskPage dengan thread percakapan sudah ada |

---

### B. Keuangan (BUK — Bidang Usaha dan Keuangan)

| # | Pain Point | Status | Catatan |
|---|-----------|--------|---------|
| 14 | Tagihan SPP dibuat manual setiap bulan satu per satu di Excel | ✅ | Generate tagihan bulk sudah ada |
| 15 | Tidak ada rekap tunggakan — harus pivot Excel | ✅ | Aging Piutang sudah ada |
| 16 | Orang tua komplain tidak tahu tagihan apa saja — tidak ada invoice digital | ✅ | Portal Ortu — TagihanOrtuPage sudah ada |
| 17 | Beasiswa dicatat di buku manual — tidak ada sistem persetujuan | ✅ | Finance Lanjutan Beasiswa sudah ada |
| 18 | Tidak tahu status pembayaran real-time — harus tanya teller | ✅ | Kasir bisa catat pembayaran di panel |
| 19 | Jurnal akuntansi dibuat manual di Excel, sering salah entry | ✅ | Jurnal manual + double-entry + COA sudah ada |
| 20 | Laporan keuangan tidak bisa dibuat cepat — harus compile semua sheet | ✅ | L/R, Neraca, Arus Kas sudah ada |
| 21 | Rekonsiliasi bank makan waktu 2–3 hari manual | ✅ | Rekonsiliasi Bank + auto-match sudah ada |
| 22 | Anggaran tidak pernah dibanding dengan realisasi — tidak tahu variance | ✅ | Budget vs Actual + Variance Analysis sudah ada |
| 23 | Kas kecil tidak tercatat — uang keluar tidak ada pertanggungjawaban | ✅ | KasKecilPage sudah ada |
| 24 | Donasi dan wakaf tidak termonitor — tidak tahu sisa target | ✅ | Program Wakaf + Donasi Terstruktur sudah ada |
| 25 | Tidak ada notifikasi jatuh tempo tagihan ke orang tua | ⚠️ | UI notifikasi wallet ada, integrasi push defer ke D8 |
| 26 | Laporan keuangan terjadwal tidak ada — harus request manual ke bendahara | ✅ | JadwalLaporanPage sudah ada |
| 27 | Guru dan staf tidak punya wallet — semua transaksi cash | ❌ | **GAP** — wallet saat ini hanya untuk santri |
| 28 | Piutang ke pihak eksternal (vendor, mitra) tidak tercatat di sistem | ✅ | PiutangNonSantri sudah ada |
| 29 | Tidak ada denda otomatis untuk tagihan terlambat | ✅ | DendaPage + aturan denda sudah ada |
| 30 | Payroll staf dihitung manual di Excel tiap bulan | ✅ | PayrollPage di HR/SDM sudah ada |

---

### C. Unit Usaha (BUK — Kantin, Toko, Produksi, Koperasi)

| # | Pain Point | Status | Catatan |
|---|-----------|--------|---------|
| 31 | Kasir masih pakai kalkulator + nota tulis tangan | ✅ | POS KasirPage sudah ada |
| 32 | Tidak tahu stok barang real-time — sering kehabisan tiba-tiba | ✅ | Inventori + stok realtime sudah ada |
| 33 | Produksi bakery tidak tercatat — bahan baku keluar tidak jelas | ✅ | Produksi Batch + BahanBakuPage sudah ada |
| 34 | Resep produk tidak standar — tiap orang punya versi berbeda | ✅ | ResepProduksiPage sudah ada |
| 35 | Waste/sisa produksi tidak dicatat — tidak bisa hitung HPP akurat | ✅ | WasteLogProduksiPage sudah ada |
| 36 | Pengadaan barang tidak ada alur formal — langsung beli tanpa PR/PO | ✅ | PR → PO → Penerimaan → Hutang sudah ada |
| 37 | Tidak tahu hutang ke supplier berapa — sering lupa bayar | ✅ | HutangDagang + aging sudah ada |
| 38 | Konsinyasi (titipan mitra) tidak tercatat — bagi hasil manual | ✅ | KonsinyasiPage sudah ada |
| 39 | Promo/diskon tidak bisa dikonfigurasi — kasir sering salah hitung | ✅ | PromoPage + promo otomatis di POS sudah ada |
| 40 | Tidak ada laporan produk terlaris — tidak bisa keputusan stok | ✅ | Laporan Commerce sudah ada |
| 41 | Shift kasir tidak tercatat — tidak ada rekonsiliasi kas harian | ✅ | Shift Management + Z-Read + Rekonsiliasi Kas Shift sudah ada |
| 42 | BMT / koperasi simpan pinjam — nasabah bukan santri, sistem tidak handle | ❌ | **GAP** — nasabah eksternal BMT di luar scope D6 saat ini |
| 43 | Kantin olahan (nasi, lauk) tidak punya nama produk spesifik — tombol hanya "Nasi" | ⚠️ | POS ada, tapi kustomisasi nama item olahan perlu validasi UI |
| 44 | Laporan penjualan per outlet tidak bisa dipisah — semua digabung | ✅ | Laporan per outlet sudah ada |
| 45 | Pembayaran via QRIS manual — tidak terhubung ke sistem | ⚠️ | Payment Gateway simulasi ada, integrasi real defer ke Bobi |
| 46 | Tidak bisa lihat history pelanggan — tidak tahu siapa loyal | ✅ | Customer Management sudah ada |

---

### D. Kesantrian (Boarding & Akademik)

| # | Pain Point | Status | Catatan |
|---|-----------|--------|---------|
| 47 | Izin pulang santri dicatat di buku — tidak ada rekapan digital | ✅ | IzinPage + GatePass sudah ada di Boarding |
| 48 | Pelanggaran santri tidak tercatat — poin tidak diakumulasi | ✅ | KedisiplinanPage + poin pelanggaran sudah ada |
| 49 | Tidak ada notifikasi ke orang tua saat santri izin/sakit | ⚠️ | Portal Ortu ada notif placeholder, integrasi real defer ke D8 |
| 50 | Absensi kelas masih manual di buku presensi — tidak sync ke sistem | ✅ | AbsensiInputPage + sync izin Boarding sudah ada |
| 51 | Nilai semester direkap manual dari buku nilai guru | ✅ | InputNilai + RekapNilai sudah ada |
| 52 | Rapor dicetak manual — tidak ada generate otomatis | ✅ | GenerateRaporPage sudah ada |
| 53 | Hafalan santri tidak tercatat per pertemuan — musyrif pakai buku sendiri | ✅ | SetoranHafalanPage sudah ada |
| 54 | Kegiatan asrama tidak terstruktur — tidak ada jadwal digital | ✅ | KegiatanAsramaPage sudah ada |
| 55 | UKS tidak tercatat — riwayat kesehatan santri hilang | ✅ | UKSPage + riwayat kunjungan sudah ada |
| 56 | Paket kiriman tidak dikelola — sering tertukar atau hilang | ✅ | PaketKirimanPage sudah ada |
| 57 | Rapor kepribadian (sikap, akhlak) tidak ada format resmi | ⚠️ | Catatan Anekdot ada, tapi format rapor kepribadian formal perlu dikembangkan |
| 58 | Tidak ada dashboard musyrif yang ringkas — harus buka banyak menu | ⚠️ | Dashboard Boarding ada, tapi belum ada tampilan ringkas per musyrif |

---

### Ringkasan Gap (❌ Belum Ada)

| # | Gap | Departemen | Prioritas | Catatan |
|---|-----|-----------|-----------|---------|
| G1 | Template surat resmi per lembaga (penerimaan, penolakan, panggilan ujian) | PPSB | P3 | PDF generator per template surat |
| G2 | Wallet guru & staf (bukan hanya santri) | Keuangan | P3 | Perlu auth staf di Commerce wallet |
| G3 | Nasabah eksternal BMT / koperasi simpan pinjam | Unit Usaha | P4 | Domain baru — di luar scope pesantren inti |
| G4 | Nama item olahan kantin yang lebih fleksibel (by-weight, by-custom) | Unit Usaha | P3 | UX improvement POS |
| G5 | Rapor kepribadian formal (format resmi per lembaga) | Kesantrian | P3 | Extend D4 Akademik |
| G6 | Dashboard ringkas per musyrif (view terbatas sesuai kamar binaan) | Kesantrian | P3 | RBAC per musyrif + filtered view |