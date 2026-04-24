# UX AUDIT — Pesantren OS Panel
# Benchmark: Nielsen's 10 Heuristics + Konteks Pesantren (aktor non-teknis, high-stress)
# Last updated: April 2026

---

## Status Audit per Modul

| Modul | Status | Halaman Diaudit | Issues Kritis | Issues Minor |
|-------|--------|-----------------|---------------|--------------|
| KDS | ✅ Selesai | 6/7 halaman | 0 | 4 |
| Commerce Dashboard | ✅ Selesai | 1/1 | 0 | 1 |
| POS / Kasir | ✅ Selesai | 1/6 | 1 | 2 |
| Finance Dashboard | ✅ Selesai | 1/1 | 0 | 1 |
| Finance Tagihan | ✅ Selesai | 1/1 | 0 | 0 |
| Finance Pengeluaran | ✅ Selesai | 1/1 | 0 | 1 |
| PPSB Data Pendaftar | ✅ Selesai | 1/1 | 0 | 1 |
| PPSB Seleksi & Nilai | ✅ Selesai | 1/1 | 0 | 1 |
| Executive Dashboard | ✅ Selesai | 1/1 | 1 | 2 |
| Akademik | 🔲 Belum | — | — | — |
| Boarding | 🔲 Belum | — | — | — |
| HR/SDM | 🔲 Belum | — | — | — |
| Procurement | 🔲 Belum | — | — | — |
| Aset | 🔲 Belum | — | — | — |
| Payment Gateway | 🔲 Belum | — | — | — |
| Master Data / Buku Induk | 🔲 Belum | — | — | — |
| Portal Ortu | 🔲 Belum | — | — | — |
| Student Portal | 🔲 Belum | — | — | — |

---

## Legenda

| Simbol | Arti |
|--------|------|
| ✅ | Baik — tidak perlu diubah |
| ⚠️ | Minor — perlu perbaikan tapi tidak mengganggu |
| ❌ | Kritis — mengganggu user, harus difix |

**5 Dimensi audit:**
- **E** = Empty State (apakah ada feedback saat data kosong?)
- **ERR** = Error Handling (apakah error disampaikan dengan jelas + ada solusi?)
- **C** = Consistency (apakah pola visual/interaksi konsisten dengan halaman lain?)
- **MOB** = Mobile (apakah layout tetap usable di layar kecil?)
- **LANG** = Language (apakah teks UI sesuai konteks aktor, bukan bahasa developer?)

---

## PRIORITAS 1 — KDS + Commerce + POS

### KDS

| Halaman | E | ERR | C | MOB | LANG | Issue |
|---------|---|-----|---|-----|------|-------|
| TampilanKokiPage | ✅ | ✅ | ⚠️ | ✅ | ✅ | Mute button pakai emoji (🔇/🔊) — tidak konsisten, seluruh app pakai Lucide icons |
| DashboardKDSPage | ✅ | ✅ | ✅ | ⚠️ | ✅ | Kolom "Catatan" truncated `max-w-[120px]` — catatan penting bisa terpotong |
| MonitorKepalaPage | ✅ | ✅ | ✅ | ⚠️ | ✅ | Log Aktivitas fixed `max-h-64` — di mobile terlalu pendek, entri lama sulit diakses |
| LaporanHarianPage | ✅ | ✅ | ✅ | ⚠️ | ✅ | Tabel overflow-x-auto, tapi di mobile kolom "Items" tidak ada truncation — bisa sangat panjang |
| IntegrasiPOSPage | ✅ | ✅ | ✅ | ⚠️ | ✅ | Tabel overflow-x-auto, cukup baik |
| DashboardHarianPage | ✅ | ✅ | ✅ | ⚠️ | ✅ | Grafik bar per jam pakai CSS inline style — tidak ada tooltip/hover value |
| KonfigurasiKDSPage | 🔲 | 🔲 | 🔲 | 🔲 | 🔲 | Belum diaudit |

**Detail issues KDS:**

**[KDS-01] ⚠️ TampilanKokiPage — Mute button emoji tidak konsisten**
- File: `apps/panel/src/pages/kds/antrian/TampilanKokiPage.tsx` baris 133–140
- Problem: `{isMuted ? '🔇 Bisu' : '🔊 Suara'}` — seluruh app pakai Lucide icons, ini satu-satunya tempat pakai emoji di tombol
- Fix: Ganti dengan `Volume2` / `VolumeX` dari lucide-react

**[KDS-02] ⚠️ DashboardKDSPage — Catatan terpotong**
- File: `apps/panel/src/pages/kds/DashboardKDSPage.tsx` baris 135
- Problem: `truncate max-w-[120px]` — catatan dari kasir (instruksi masak) bisa hilang
- Fix: Tambah tooltip `title={order.catatanKasir}` supaya hover bisa lihat full text

**[KDS-03] ⚠️ MonitorKepalaPage — Log aktivitas terlalu pendek**
- Problem: `max-h-64` (256px) — di monitor kepala yang butuh audit trail, scroll area ini terlalu kecil
- Fix: Naikkan ke `max-h-96` atau buat collapsible section

**[KDS-04] ⚠️ DashboardHarianPage — Grafik bar tidak ada nilai saat hover**
- Problem: Bar chart per jam pakai CSS `div` inline height — tidak ada tooltip, tidak ada nilai exact
- Fix: Tambah `title` attribute per bar, atau migrasi ke Recharts seperti Commerce/Finance

---

### Commerce Dashboard

| Halaman | E | ERR | C | MOB | LANG | Issue |
|---------|---|-----|---|-----|------|-------|
| DashboardCommerceTab | ✅ | ✅ | ⚠️ | ✅ | ✅ | Outlet IDs hardcoded (`outlet-001`, `outlet-002`) di bar chart — tidak scalable |

**Detail issues Commerce Dashboard:**

**[COM-01] ⚠️ DashboardCommerceTab — Outlet hardcoded**
- File: `apps/panel/src/pages/commerce/DashboardCommerceTab.tsx` baris 52–55
- Problem: Bar chart hanya tampilkan 2 outlet dengan ID hardcoded. Kalau outlet baru ditambah, tidak muncul otomatis
- Fix: Ganti dengan `db.outlet.filter(o => o.aktif).map(o => ...)` dynamic

---

### POS / Kasir

| Halaman | E | ERR | C | MOB | LANG | Issue |
|---------|---|-----|---|-----|------|-------|
| KasirPage | ✅ | ❌ | ⚠️ | ⚠️ | ✅ | `alert()` native browser untuk error — jarring, tidak konsisten |

**Detail issues POS:**

**[POS-01] ❌ KasirPage — Error handling pakai native `alert()`**
- File: `apps/panel/src/pages/commerce/pos/KasirPage.tsx` baris 157, 181, 214
- Problem: 3 tempat pakai `alert()`:
  1. Barcode tidak ditemukan: `alert('Produk tidak ditemukan untuk barcode: ...')`
  2. Stok komponen kurang: `alert('Stok komponen ... tidak cukup')`
  3. Transaksi gagal: `alert('Transaksi gagal. Periksa stok atau saldo wallet.')`
- Impact: Di jam ramai (kasir sibuk), modal alert browser memblokir seluruh layar dan butuh diklik "OK" sebelum bisa lanjut — menghambat kecepatan kasir
- Fix: Ganti dengan toast/inline error di atas keranjang, auto-dismiss 3 detik

**[POS-02] ⚠️ KasirPage — Processing state tidak ada visual feedback jelas**
- Problem: `setProcessing(true)` ada, tapi tidak terlihat apakah tombol bayar berubah jadi spinner atau disabled state di bagian yang diaudit
- Perlu verifikasi di browser: apakah `PosKeranjang` handle `processing` prop dengan benar

**[POS-03] ⚠️ KasirPage — Layout kompleks, mobile belum diverifikasi**
- Problem: KasirPage punya layout 2-panel (produk kiri + keranjang kanan) — di mobile kemungkinan terlalu sempit
- Perlu verifikasi di browser dengan DevTools responsive mode

---

## PRIORITAS 2 — Finance

### Finance Dashboard

| Halaman | E | ERR | C | MOB | LANG | Issue |
|---------|---|-----|---|-----|------|-------|
| DashboardTab | ✅ | ✅ | ✅ | ✅ | ✅ | Tidak ada issue. Tanggal pakai `new Date()` (benar, tidak hardcoded). Recharts ResponsiveContainer ✅ |

### Finance Tagihan (GenerateSPPModal)

| Halaman | E | ERR | C | MOB | LANG | Issue |
|---------|---|-----|---|-----|------|-------|
| GenerateSPPModal | ✅ | ✅ | ✅ | ✅ | ✅ | Preview "Sudah Ada"/"Akan Dibuat" sangat membantu. Tidak ada issue. |

### Finance Pengeluaran

| Halaman | E | ERR | C | MOB | LANG | Issue |
|---------|---|-----|---|-----|------|-------|
| PengeluaranTab | ✅ | ✅ | ⚠️ | ✅ | ✅ | `dicatatOleh` hardcoded ke `'staf-003'` — seharusnya dari session.user.id |

**Detail issues Finance:**

**[FIN-01] ⚠️ PengeluaranTab — `dicatatOleh` hardcoded**
- File: `apps/panel/src/pages/finance/tabs/PengeluaranTab.tsx` baris 36
- Problem: `dicatatOleh: 'staf-003'` — audit trail tidak akurat, semua pengeluaran tercatat atas nama staf-003 tanpa memandang siapa yang login
- Fix: Ambil dari session: `dicatatOleh: session?.user.id ?? 'staf-003'`
- Note: Perlu import `useAuthPanel` di komponen ini

---

## PRIORITAS 3 — PPSB + Master Data

### PPSB Data Pendaftar

| Halaman | E | ERR | C | MOB | LANG | Issue |
|---------|---|-----|---|-----|------|-------|
| PpsbDaftarPage | ✅ | ⚠️ | ✅ | ✅ | ✅ | Tombol Export tidak punya `onClick` handler — tidak melakukan apapun saat diklik |

**Detail issues PPSB:**

**[PPSB-01] ⚠️ PpsbDaftarPage — Tombol Export non-functional**
- File: `apps/panel/src/pages/ppsb/PpsbDaftarPage.tsx` baris 75–77
- Problem: `<button className="..."><Download /> Export</button>` — tidak ada `onClick`
- Impact: User yang klik Export tidak dapat feedback apapun — terasa seperti bug
- Fix: Either tambah `onClick` ke EksporDapodikPage, atau tambah `title="Gunakan menu Ekspor Dapodik"` + disable state dengan tooltip

### PPSB Seleksi & Nilai

| Halaman | E | ERR | C | MOB | LANG | Issue |
|---------|---|-----|---|-----|------|-------|
| PpsbSeleksiPage | ✅ | ✅ | ⚠️ | ✅ | ✅ | Bobot nilai hardcoded (40/40/20) — tidak baca dari `db.komponenUjian` yang sudah dikonfigurasi |

**[PPSB-02] ⚠️ PpsbSeleksiPage — Bobot nilai tidak baca dari konfigurasi**
- File: `apps/panel/src/pages/ppsb/PpsbSeleksiPage.tsx` baris 43
- Problem: `a * 0.4 + q * 0.4 + w * 0.2` — bobot dikode keras padahal `db.komponenUjian` sudah punya bobot yang bisa dikonfigurasi per gelombang
- Akibat: Kalau pesantren ganti bobot ujian (misalnya hafalan jadi 50%), nilai akhir akan salah hitung
- Fix: Baca bobot dari `db.komponenUjian.find(k => k.nama.includes('Akademik'))?.bobot`
- Note: `PpsbPenilaianPage` sudah benar — pakai `db.komponenUjian`. Yang kurang adalah `PpsbSeleksiPage` yang sepertinya adalah halaman lama/versi sederhana

---

## PRIORITAS 4 — Executive Dashboard

| Halaman | E | ERR | C | MOB | LANG | Issue |
|---------|---|-----|---|-----|------|-------|
| ExecDashboardPage | ✅ | ✅ | ⚠️ | ⚠️ | ✅ | ❌ KRITIS: `TODAY` dan `THIS_MONTH` hardcoded ke Maret 2026 |

**Detail issues Executive Dashboard:**

**[EXEC-01] ❌ ExecDashboardPage — Tanggal hardcoded**
- File: `apps/panel/src/pages/ExecDashboardPage.tsx` baris 8–9
- Problem:
  ```typescript
  const TODAY = '2026-03-20'        // ❌ hardcoded
  const THIS_MONTH = '2026-03'      // ❌ hardcoded
  ```
- Impact: Dashboard berlabel "Live Dashboard" tapi selalu menampilkan data Maret 2026. KPI Kehadiran, Pendapatan, Pengeluaran, Transaksi Hari Ini — semua mengacu ke tanggal yang salah. Pimpinan yang membuka dashboard ini akan melihat angka yang tidak relevan.
- Fix:
  ```typescript
  const TODAY = new Date().toISOString().slice(0, 10)
  const THIS_MONTH = new Date().toISOString().slice(0, 7)
  ```
  Note: Seed data perlu diupdate juga agar ada transaksi di tanggal yang relevan (hari ini), kalau tidak semua KPI akan jadi 0.

**[EXEC-02] ⚠️ ExecDashboardPage — Bar chart tidak ada nilai saat hover**
- Problem: Tren Pendapatan 6 bulan pakai CSS `div` inline height, bukan Recharts — tidak ada tooltip, tidak ada nilai exact saat hover
- Fix: Migrasi ke Recharts `BarChart` seperti DashboardCommerceTab dan DashboardTab Finance
- Note: Commerce dan Finance sudah pakai Recharts, Exec Dashboard masih pakai CSS bar — inkonsisten

**[EXEC-03] ⚠️ ExecDashboardPage — Mobile: 2-col KPI bisa terlalu padat**
- Problem: `grid-cols-2 md:grid-cols-4` — di HP kecil (375px), 2 KPI card per baris dengan nilai Rupiah panjang bisa overflow
- Fix: Tambah `text-base` fallback untuk nilai, atau pakai `grid-cols-1 sm:grid-cols-2 md:grid-cols-4`

---

## Ringkasan Semua Issues

### Issues Kritis (❌) — Harus Difix

| ID | Modul | Halaman | Issue |
|----|-------|---------|-------|
| EXEC-01 | Executive Dashboard | ExecDashboardPage | `TODAY` & `THIS_MONTH` hardcoded ke '2026-03-20' — dashboard tidak live |
| POS-01 | POS | KasirPage | Error handling pakai native `alert()` — mengganggu kecepatan kasir |

### Issues Minor (⚠️) — Perlu Perbaikan

| ID | Modul | Halaman | Issue |
|----|-------|---------|-------|
| KDS-01 | KDS | TampilanKokiPage | Mute button pakai emoji, tidak konsisten dengan Lucide icons |
| KDS-02 | KDS | DashboardKDSPage | Catatan kasir terpotong max-w-[120px], tidak ada tooltip |
| KDS-03 | KDS | MonitorKepalaPage | Log aktivitas max-h-64 terlalu kecil |
| KDS-04 | KDS | DashboardHarianPage | Grafik bar CSS tidak ada tooltip/nilai hover |
| COM-01 | Commerce | DashboardCommerceTab | Outlet ID hardcoded di bar chart |
| POS-02 | POS | KasirPage | Processing state feedback perlu diverifikasi di browser |
| POS-03 | POS | KasirPage | Layout 2-panel belum diverifikasi di mobile |
| FIN-01 | Finance | PengeluaranTab | `dicatatOleh` hardcoded ke 'staf-003' |
| PPSB-01 | PPSB | PpsbDaftarPage | Tombol Export tidak punya onClick handler |
| PPSB-02 | PPSB | PpsbSeleksiPage | Bobot nilai hardcoded (40/40/20) tidak baca dari db.komponenUjian |
| EXEC-02 | Exec Dashboard | ExecDashboardPage | Bar chart tren pakai CSS, tidak ada tooltip hover |
| EXEC-03 | Exec Dashboard | ExecDashboardPage | Mobile 2-col KPI cards bisa overflow |

---

## Modul Belum Diaudit

Urutkan berdasarkan prioritas berikutnya:

| # | Modul | Jumlah Halaman Est. | Catatan |
|---|-------|---------------------|---------|
| 1 | Akademik | ~15 | Banyak halaman, aktor guru non-teknis |
| 2 | Boarding | ~12 | Aktor musyrif, high-frequency usage |
| 3 | HR/SDM | ~10 | Dua app (panel + portal karyawan) |
| 4 | Procurement | ~8 | Aktor admin pembelian |
| 5 | Aset | ~10 | Relatif baru |
| 6 | Payment Gateway | ~5 | Simulasi, tapi UX tetap perlu diaudit |
| 7 | Master Data / Buku Induk | ~2 | Sederhana |
| 8 | Portal Ortu | ~10 | Aktor orang tua, mobile-first |
| 9 | Student Portal | ~10 | Aktor santri, mobile-first |
