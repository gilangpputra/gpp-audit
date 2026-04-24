# Deck B — Keuangan & BMT
> Final Version · 34 slides
> 1–14: Main Presentation · 15–34: Demo Guide
> Last revised: 22 April 2026

---

## SLIDE 1 — Cover

# Pesantren OS
## Keuangan & BMT — Dari Tagihan hingga Laporan

*SPP auto-generate. Jurnal otomatis. Laporan satu klik.*

*Pesantren Madinatunnajah — April 2026*

---

## SLIDE 2 — Masalah yang Teridentifikasi

# Apa yang Selama Ini Menyulitkan Tim Keuangan?

**Cluster 1 — Tagihan & Pembayaran**
- Tagihan SPP dibuat satu per satu di Excel setiap bulan — 11 santri = 11 baris manual
- Teller tidak tahu mana yang sudah bayar kecuali cek buku catatan
- Orang tua komplain tidak tahu tagihan apa saja yang harus dibayar
- Konfirmasi transfer masih lewat WhatsApp — tidak ada antrian formal

**Cluster 2 — Rekonsiliasi & Akuntansi**
- Rekonsiliasi bank dengan IDN makan waktu 2–3 hari via Excel email
- Jurnal akuntansi dibuat manual — sering salah entry, tidak ada double-check
- Jurnal usaha dan jurnal BMT tidak tersambung — direkap terpisah
- Closing harian dilakukan manual jam 12 siang

**Cluster 3 — Laporan**
- Laporan keuangan adalah pekerjaan yang paling bikin lembur — semua compile manual
- Tidak bisa tahu variance anggaran vs realisasi secara real-time
- Laporan keuangan tidak terjadwal — pimpinan harus minta manual ke bendahara

**Cluster 4 — Wallet & Piutang**
- Guru dan staf tidak punya wallet — semua transaksi cash
- Kas kecil tidak tercatat — uang keluar tidak ada pertanggungjawaban
- Piutang ke vendor/mitra tidak tercatat — sering lupa tagih
- Tidak ada denda otomatis untuk tagihan yang terlambat

**Cluster 5 — Donasi & Beasiswa**
- Donasi dan wakaf tidak termonitor — tidak tahu sisa target
- Beasiswa dicatat di buku manual — tidak ada alur persetujuan formal

---

## SLIDE 3 — Gambaran Besar

# Struktur Lengkap Modul Keuangan

```
Keuangan (Panel Staf — /finance)
│
├── Dashboard           → KPI + grafik arus kas + tagihan jatuh tempo
│
├── Tagihan
│   ├── Daftar Tagihan  → generate SPP bulk, catat bayar, konfirmasi transfer
│   ├── Jenis Tagihan   → konfigurasi (SPP, Uang Pangkal, Seragam, dll)
│   ├── Beasiswa        → program + pengajuan + penerimaan aktif
│   └── Aging Piutang   → kelompok 0-30, 31-60, 61-90, >90 hari
│
├── Wallet
│   ├── Daftar Wallet   → saldo per santri + mutasi + top-up
│   ├── Limit Transaksi → konfigurasi batas per santri
│   └── Rekon Harian    → rekonsiliasi saldo wallet harian
│
├── Akuntansi
│   ├── Chart of Accounts → 36 akun standar pesantren
│   ├── Periode Akuntansi → buka / tutup periode
│   ├── Jurnal Otomatis   → log semua transaksi otomatis
│   ├── Jurnal Manual     → input entry manual
│   ├── Buku Besar        → per akun per periode
│   ├── Audit Trail       → log semua mutasi keuangan
│   └── Closing Period    → checklist sebelum tutup periode
│
├── Laporan
│   ├── Laba Rugi         → drill-down + Cash/Accrual toggle
│   ├── Neraca            → per tanggal
│   ├── Arus Kas          → Operasional / Investasi / Pendanaan
│   ├── Per Sumber        → SPP / Donasi / Commerce / Lainnya
│   ├── Budget vs Actual  → realisasi vs anggaran + badge over/under
│   ├── Variance Analysis → top-3 variance + narasi otomatis
│   ├── Cash Flow Forecast→ proyeksi 3 bulan ke depan
│   └── Laporan Syariah   → + estimasi zakat mal
│
├── Donasi & Wakaf
│   ├── Program Wakaf     → target + progress bar + donatur
│   ├── Donasi Terstruktur→ donatur + konfirmasi workflow
│   └── Daftar Donasi     → semua donasi lintas program
│
├── Rekonsiliasi Bank
│   ├── Upload Mutasi CSV → drag-drop, auto-detect BCA/BSI/Mandiri/BNI
│   ├── Matching Otomatis → auto-match ±Rp 1.000 toleransi
│   ├── Selisih & Penyesuaian → buat jurnal untuk unmatched
│   └── Exception Handling → workflow InReview → Resolved
│
└── Finance Lanjutan
    ├── Anggaran Operasional → pos anggaran per TA
    ├── Kas Kecil            → saldo realtime + pengisian + pengeluaran
    ├── Piutang Non-Santri   → vendor/mitra + aging + write-off
    ├── Denda Keterlambatan  → aturan + batch hitung + log
    └── Jadwal Laporan       → jadwal kirim otomatis + riwayat
```

**Aktor:** Teller · Bendahara · Kepala Keuangan · Pimpinan (laporan & variance)

---

## SLIDE 4 — Alur Tagihan SPP

# Dari Generate sampai Lunas — Semua Tercatat

```
Konfigurasi Jenis Tagihan
         ↓
Generate SPP Bulk (1 klik, semua santri aktif)
         ↓
Tagihan muncul di dashboard santri di Portal Ortu
         ↓
Orang tua bayar:
  Tunai → Teller catat manual
  Transfer → Upload bukti di portal → Antrian konfirmasi Teller
  QRIS → Simulasi konfirmasi
  Wallet → Langsung potong saldo
         ↓
Status tagihan berubah: UNPAID → PARTIAL/PAID
         ↓
Jurnal akuntansi dibuat otomatis di background
(Debit: Kas/Piutang → Kredit: Pendapatan SPP)
         ↓
Masuk ke Laporan Laba Rugi bulan berjalan
```

**Pro-rata SPP (otomatis):**
- Bayar tgl 1–10 → 100% nominal
- Bayar tgl 11–20 → 66% nominal
- Bayar tgl 21–31 → 33% nominal

*Toggle Pro-Rata tersedia saat Generate. Bendahara yang memutuskan.*

---

## SLIDE 5 — Wallet Santri

# Kartu Cashless Santri — Dari Top-up sampai Belanja

```
Teller / Bendahara
    → Buka Wallet → Cari santri
    → Klik Top-up → Pilih nominal + metode
    → Konfirmasi → Saldo bertambah + Mutasi tercatat

Santri belanja di kantin / toko (POS):
    → Kasir pilih pembayaran "Wallet"
    → Cari santri (nama / NIS / scan NFC*)
    → Konfirmasi → Saldo terpotong otomatis
    → Mutasi keluar tercatat real-time

Orang tua bisa top-up via Portal Ortu (simulasi)
Orang tua bisa pantau mutasi & saldo via Portal Ortu
```

*NFC masuk scope — simulasi di demo.*

**Fitur pelindung:**
- Blokir wallet (pelanggaran berat → Boarding bisa blokir)
- Limit transaksi harian per santri (konfigurasi oleh Bendahara)
- Notifikasi saldo rendah (threshold dikonfigurasi)

---

## SLIDE 6 — Akuntansi Double-Entry

# Jurnal Otomatis — Tidak Ada Transaksi yang Terlewat

**Setiap transaksi menciptakan jurnal double-entry secara otomatis:**

| Sumber Transaksi | Debit | Kredit |
|-----------------|-------|--------|
| Bayar tagihan (tunai) | 1001 — Kas Tunai | 4001 — Pendapatan SPP |
| Bayar tagihan (wallet) | 2101 — Dana Titipan Santri | 4001 — Pendapatan SPP |
| Top-up wallet | 1001 — Kas Tunai | 2101 — Dana Titipan Santri |
| Penjualan POS (tunai) | 1001 — Kas Tunai | 4008 — Pendapatan POS |
| Penjualan POS (wallet) | 2101 — Dana Titipan Santri | 4008 — Pendapatan POS |
| HPP Produksi | 5010 — HPP Produksi | 1202 — Persediaan Bahan Baku |
| Pengeluaran operasional | 6001–6099 (Beban) | 1001 — Kas Tunai |
| Donasi masuk | 1001 — Kas Tunai | 4005 — Pendapatan Donasi |

**Jurnal manual tersedia** untuk entri yang tidak bisa di-generate otomatis.
Semua jurnal punya audit trail — tidak bisa dihapus, hanya bisa dikoreksi dengan jurnal baru.

---

## SLIDE 7 — Laporan Keuangan

# Empat Laporan Utama — Satu Klik, Langsung Siap

**Laba Rugi (Income Statement)**
- Filter periode: bulanan / triwulanan / tahunan
- Drill-down: klik kategori → lihat detail transaksi
- Toggle Cash vs Accrual *(demo — simulasi)*
- Export PDF + Cetak

**Neraca (Balance Sheet)**
- Per tanggal tertentu
- Aset (Lancar + Tetap) vs Liabilitas + Ekuitas
- Auto-hitung dari jurnal yang sudah ada

**Arus Kas (Cash Flow)**
- Tiga bagian: Operasional, Investasi, Pendanaan
- Net cash per bagian + total

**Per Sumber Pendapatan**
- SPP, Donasi/Wakaf, Commerce (Unit Usaha), Lainnya
- Bar chart + tabel detail + drill-down per santri/sumber

**Plus:**
- Budget vs Actual — variance per pos anggaran
- Cash Flow Forecast — proyeksi 3 bulan ke depan
- Laporan Syariah — estimasi zakat mal otomatis

---

## SLIDE 8 — Rekonsiliasi Bank

# Upload CSV — Match Otomatis — Selesai Lebih Cepat

**Sebelum:** 2–3 hari kerja rekonsiliasi manual via Excel email dengan IDN.

**Sekarang:**

```
1. Unduh mutasi rekening dari internet banking bank
2. Upload CSV ke sistem (drag-drop atau klik pilih)
3. Sistem auto-detect format:
   BCA → kolom Tanggal, Keterangan, Cabang, Nominal, Saldo
   BSI → kolom Tgl, Transaksi, Debet, Kredit, Saldo
   Mandiri → kolom Tanggal, Deskripsi, Nominal, D/K, Saldo
   BNI → kolom Tanggal, Mutasi, Debit, Kredit, Saldo
4. Auto-match: sistem cocokkan mutasi vs pembayaran
   (toleransi ±Rp 1.000 untuk perbedaan biaya admin)
5. Unmatched → buat jurnal penyesuaian manual
6. Exception → workflow InReview → Resolved / Diabaikan
```

**Catatan:** Rekonsiliasi ini simulasi berbasis data dummy.
Koneksi rekening nyata (API bank) tersedia di Fase 2 bersama tim backend.

---

## SLIDE 9 — Beasiswa

# Dari Pengajuan sampai Potongan Tagihan — Satu Sistem

```
Kepala Keuangan buat Program Beasiswa:
  Nama, Jenis (Potongan % / Nominal Tetap / Pembebasan Penuh),
  Kuota, Sumber Dana, Periode

Orang tua / Admin mengajukan via sistem:
  Pilih program → Upload dokumen → Status: MENUNGGU_REVIEW

Bendahara review:
  Setujui → Auto-create Penerimaan Beasiswa
         → Tagihan santri otomatis terdiskon
  Minta ulang → Pengaju revisi dokumen
  Tolak → Status DITOLAK + catatan alasan

Dashboard Penerimaan:
  Lihat semua penerima aktif + masa berlaku
  Nonaktifkan jika tidak lagi memenuhi syarat
```

**Beasiswa yang tersedia saat ini (seed):**
- Prestasi Akademik — 25% potongan tagihan
- Yatim Piatu — 50% potongan tagihan
- Hafidz Quran — Rp 200.000/bulan
- KIP (nonaktif — bisa diaktifkan)

---

## SLIDE 10 — Donasi & Wakaf

# Kelola Dana Umat dengan Transparan

**Program Wakaf:**
- Buat program dengan target nominal dan deskripsi
- Track progress bar: Rp terkumpul / Rp target
- Status otomatis "Selesai" jika terkumpul ≥ target
- Daftar donatur per program + riwayat donasi

**Donasi Terstruktur:**
- Kelola profil donatur (perorangan / lembaga)
- Catat transaksi donasi per donatur per program
- Workflow konfirmasi: MENUNGGU → LUNAS (setelah verifikasi)
- Update total terkumpul otomatis setelah konfirmasi

**Daftar Donasi:**
- Semua donasi lintas program dalam satu tabel
- Filter per program, per donatur, per periode

**Jurnal otomatis saat donasi dikonfirmasi:**
Debit 1001 (Kas) → Kredit 4005 (Pendapatan Donasi)

---

## SLIDE 11 — Piutang & Denda

# Tidak Ada Piutang yang Terlewat, Tidak Ada Denda yang Lupa Dihitung

**Piutang Non-Santri:**
- Catat piutang ke vendor, mitra, atau pihak eksternal
- Aging report: 0–30, 31–60, 61–90, >90 hari
- Terima pembayaran: potong gaji / transfer / tunai
- Write-off workflow: ajukan → Kepala Keuangan setujui → jurnal dicatat

**Denda Keterlambatan:**
- Buat aturan denda per jenis tagihan (nominal/hari atau persen/hari)
- Batch hitung denda: semua tagihan overdue dalam satu aksi
- Log detail per tagihan yang kena denda
- Batalkan denda jika ada keputusan pengecualian

*Contoh aturan aktif: Denda SPP = Rp 5.000/hari, berlaku setelah jatuh tempo*

---

## SLIDE 12 — Anggaran & Kas Kecil

# Rencanakan Pengeluaran, Pantau Realisasinya

**Anggaran Operasional:**
- Buat pos anggaran per tahun ajaran (Gaji, ATK, Utilitas, Perawatan, dll)
- Status: Draft → Aktif → Selesai
- Salin dari tahun lalu: tidak perlu input ulang dari nol
- Lihat realisasi vs anggaran di Budget vs Actual

**Kas Kecil:**
- Saldo realtime (total pengisian − total pengeluaran)
- Pengisian kas: ajukan nominal → Kepala Keuangan setujui/batal
- Pengeluaran kas: catat item + nominal → validasi saldo otomatis
  (tidak bisa catat pengeluaran jika saldo tidak cukup)
- Jurnal otomatis setiap mutasi kas kecil

**Pengeluaran Umum:**
- Split view: list pengeluaran kiri, detail kanan
- Catat pengeluaran baru: kategori, nominal, keterangan, bukti
- Audit trail: semua perubahan tercatat dengan timestamp + petugas

---

## SLIDE 13 — Jadwal Laporan Otomatis

# Laporan Terkirim Sendiri — Bendahara Tidak Perlu Lembur

**Setup jadwal satu kali:**
- Pilih jenis laporan (Arus Kas, Tagihan, Donasi, dll)
- Pilih frekuensi: Harian, Mingguan, atau Bulanan
- Pilih format: PDF atau Excel
- Masukkan email penerima
- Aktifkan

**Sistem bekerja otomatis:**
- Laporan di-generate sesuai jadwal
- Kirim ke email yang ditentukan *(simulasi — integrasi email nyata di Fase 2)*
- Riwayat pengiriman tercatat: SUKSES / GAGAL + timestamp

**Simulasi kirim tersedia:**
Klik "Kirim Sekarang" untuk simulasi langsung tanpa menunggu jadwal.

*Saat ini di modul: 3 jadwal aktif (Arus Kas Harian, Tagihan Bulanan, Donasi Mingguan)*

---

## SLIDE 14 — Roadmap & Penutup

# Apa yang Sudah Ada, Apa yang Akan Datang

**Fase 1 — Sekarang (Demo Hari Ini)**
✅ Semua fitur yang ditunjukkan dapat diklik end-to-end
✅ Data dummy realistis — seperti kondisi nyata pesantren
✅ Jurnal otomatis dari semua transaksi Finance + Commerce + HR

**Fase 2 — Bersama Tim Backend (Jadwal: setelah finalisasi)**
- Rekonsiliasi bank via API rekening nyata (bukan upload CSV)
- Payment gateway: Virtual Account BCA/Mandiri, QRIS terhubung
- Laporan terkirim otomatis via email (SMTP / SendGrid)
- Cicilan uang pangkal (multi-payment schedule)
- Donasi via Portal Ortu terhubung real-time ke Finance

**Fase 3 — AI & Analytics**
- AI anomaly detection: transaksi tidak wajar otomatis diflagging
- Prediksi tunggakan SPP berdasarkan pola historis
- Cash flow forecast berbasis machine learning

**Komitmen ke Pesantren:**
Data keuangan adalah data paling sensitif. Semua transaksi tersimpan di server pesantren sendiri — tidak ada pihak ketiga yang bisa mengakses.

---

## SLIDE 15 — Panduan Demo

# Demo Modul Keuangan — 18 Sesi

**Total durasi estimasi: ~90 menit**
*(Rekomendasi: bagi 2 sesi — Tagihan+Wallet+Akuntansi di Sesi 1, Laporan+Rekon+Lanjutan di Sesi 2)*

| Sesi | Sub-Modul | Estimasi |
|------|-----------|---------|
| 1 | Dashboard Keuangan | 3 mnt |
| 2 | Tagihan — Generate SPP Bulk | 5 mnt |
| 3 | Tagihan — Catat Pembayaran | 5 mnt |
| 4 | Tagihan — Konfirmasi Bukti Transfer | 4 mnt |
| 5 | Tagihan — Jenis Tagihan + Aging Piutang | 5 mnt |
| 6 | Wallet — Daftar, Top-up, Blokir | 5 mnt |
| 7 | Wallet — Limit Transaksi + Rekonsiliasi Harian | 4 mnt |
| 8 | Akuntansi — COA + Periode | 4 mnt |
| 9 | Akuntansi — Jurnal Otomatis | 4 mnt |
| 10 | Akuntansi — Jurnal Manual + Buku Besar | 5 mnt |
| 11 | Akuntansi — Audit Trail + Closing Period | 5 mnt |
| 12 | Laporan — L/R + Neraca + Arus Kas | 7 mnt |
| 13 | Laporan — Per Sumber + Budget vs Actual + Forecast | 6 mnt |
| 14 | Donasi & Wakaf | 5 mnt |
| 15 | Rekonsiliasi Bank | 6 mnt |
| 16 | Beasiswa — Program + Pengajuan + Penerimaan | 6 mnt |
| 17 | Anggaran Operasional + Kas Kecil + Pengeluaran | 6 mnt |
| 18 | Piutang Non-Santri + Denda + Jadwal Laporan | 5 mnt |

**Login Panel:** http://localhost:5174
**Demo akun:** gunakan chip "Bendahara" atau "Kepala Keuangan" di halaman Login

---

## SLIDE 16 — Demo 1: Dashboard Keuangan

**Aktor:** Bendahara / Kepala Keuangan
**Halaman:** `/finance` (section: dashboard)

**Langkah demo:**
1. Login panel → klik menu **Keuangan** di sidebar kiri
2. Halaman terbuka di **Dashboard Keuangan**
3. Tunjukkan **4 KPI cards** di atas:
   - Total Pemasukan (semua pembayaran tercatat)
   - Total Pengeluaran
   - Saldo Kas (pemasukan − pengeluaran)
   - Total Piutang (tagihan UNPAID + PARTIAL belum dibayar)
4. Tunjukkan **Bar chart arus kas** bulanan (6 bulan terakhir)
5. Tunjukkan **Pie chart pengeluaran** per kategori
6. Scroll ke bawah → lihat **tabel tagihan jatuh tempo** terdekat
   - Badge OVERDUE merah untuk yang sudah lewat
   - Badge UNPAID untuk yang belum dibayar
7. Klik salah satu baris tagihan → navigasi ke daftar tagihan santri tersebut

**Yang perlu diperlihatkan:**
> "Ini yang dilihat Bendahara pertama kali setiap pagi — semua angka langsung tersedia tanpa buka Excel dulu."

---

## SLIDE 17 — Demo 2: Tagihan — Generate SPP Bulk

**Aktor:** Bendahara
**Halaman:** `/finance?section=tagihan&sub=daftar`

**Langkah demo:**
1. Di sidebar Finance kiri → klik **Tagihan → Daftar Tagihan**
2. Klik tombol **"Generate Tagihan"** (ikon petir / Zap) di kanan atas
3. Modal **Generate SPP** terbuka:
   - Pilih **Bulan** dan **Tahun**
   - Pilih **Jenis Tagihan** (SPP dari dropdown)
   - Toggle **Pro-Rata**: aktifkan untuk lihat efeknya
   - Preview: berapa santri yang akan dibuatkan tagihan (yang sudah ada tidak duplikat)
   - Lihat nominal per santri (100% / 66% / 33% sesuai tanggal)
4. Klik **"Generate [N] Tagihan"**
5. Modal tutup → halaman refresh → tagihan baru muncul di list
6. Cari salah satu santri yang baru → status: **UNPAID** dengan badge merah

**Yang perlu diperlihatkan:**
> "11 tagihan SPP dibuat dalam 5 detik. Tidak perlu buka Excel, tidak ada yang terlewat."

**Catatan:** Jika bulan ini sudah pernah di-generate, preview menunjukkan 0 tagihan baru (tidak duplikat).

---

## SLIDE 18 — Demo 3: Tagihan — Catat Pembayaran

**Aktor:** Teller / Bendahara
**Halaman:** `/finance?section=tagihan&sub=daftar` → CatatPembayaranModal

**Langkah demo:**
1. Di Daftar Tagihan → cari santri dengan tagihan UNPAID (contoh: Muhammad Ali Akbar)
2. Klik tanda **ChevronRight** atau tombol **"Bayar"** di baris tagihan
3. Modal **Catat Pembayaran** terbuka:
   - Informasi tagihan di atas (nama, nominal, jatuh tempo, sisa)
   - Pilih **Metode Pembayaran**: Tunai / Transfer / Wallet / QRIS
   - Masukkan **Nominal** (bisa sebagian untuk cicilan → status jadi PARTIAL)
   - Klik **Simpan**
4. Modal tutup → status tagihan berubah sesuai nominal:
   - Bayar penuh → **PAID** (badge hijau)
   - Bayar sebagian → **PARTIAL** (badge kuning, sisa piutang tercatat)
5. Tunjukkan bahwa jurnal akuntansi otomatis dibuat → pergi ke Jurnal Otomatis untuk verifikasi

**Metode Wallet:**
Jika pilih Wallet → harus ada saldo cukup. Jika saldo kurang → sistem tolak + pesan error.

**Yang perlu diperlihatkan:**
> "Teller catat bayar dalam 30 detik. Sistem otomatis update status dan buat jurnal — tidak ada input manual ke Excel."

---

## SLIDE 19 — Demo 4: Tagihan — Konfirmasi Bukti Transfer

**Aktor:** Teller / Bendahara
**Halaman:** `/finance?section=tagihan&sub=daftar` → KonfirmasiTransferModal

**Langkah demo:**
1. Di Daftar Tagihan → cari tagihan dengan status membutuhkan konfirmasi
   *(atau simulasi: klik tombol "Konfirmasi Transfer" di toolbar)*
2. Modal **Konfirmasi Transfer** terbuka — split view:
   - Kiri: daftar tagihan yang menunggu konfirmasi
   - Kanan: detail + preview bukti transfer
3. Pilih satu tagihan → tunjukkan preview gambar bukti transfer
4. **Konfirmasi**: nominal sesuai → klik "Konfirmasi Lunas"
   Status berubah PAID + jurnal dibuat
5. **Tolak**: jika bukti meragukan → klik "Tolak" + isi catatan alasan
   Status kembali UNPAID + catatan alasan tersimpan

**Catatan untuk audience:**
> "Di Portal Ortu, orang tua bisa upload bukti transfer langsung. Masuk ke antrian ini — Teller tinggal verifikasi. Tidak ada WhatsApp lagi."

---

## SLIDE 20 — Demo 5: Jenis Tagihan + Aging Piutang

**Aktor:** Bendahara / Kepala Keuangan

**Bagian A — Jenis Tagihan** (3 menit)
**Halaman:** `/finance?section=tagihan&sub=jenis`

1. Klik **Tagihan → Jenis Tagihan** di sidebar
2. Tunjukkan daftar jenis yang ada: SPP (Rp 750.000), Uang Pangkal, Seragam, Buku, Kegiatan
3. Klik **"+ Tambah Jenis"** → form: nama, nominal default, frekuensi, status Aktif/Nonaktif
4. Tunjukkan tombol edit nama akun / nominal di baris yang ada
5. Jelaskan: **"Ini yang dipakai saat Generate SPP — pilih jenis mana yang di-generate"**

**Bagian B — Aging Piutang** (2 menit)
**Halaman:** `/finance?section=tagihan&sub=aging`

1. Klik **Tagihan → Aging Piutang**
2. Tunjukkan 4 kolom aging: 0–30 hari, 31–60 hari, 61–90 hari, >90 hari
3. Masing-masing kolom: jumlah santri + total nominal
4. Klik salah satu santri → lihat detail tagihan mana yang menunggak
5. Jelaskan: **"Ini yang digunakan untuk prioritisasi penagihan — siapa yang paling urgen"**

---

## SLIDE 21 — Demo 6: Wallet — Daftar, Top-up, Blokir

**Aktor:** Teller / Bendahara
**Halaman:** `/finance?section=wallet&sub=daftar`

**Langkah demo:**
1. Sidebar Finance → **Wallet → Daftar Wallet**
2. Halaman terbuka split view:
   - Kiri: daftar semua santri dengan saldo masing-masing
   - Kanan: mutasi santri yang dipilih (debit/kredit per item)
3. Klik salah satu santri → kanan menampilkan mutasi lengkap
4. Klik **"Top-up"** di kanan atas:
   - Form: pilih santri, nominal, metode pembayaran, keterangan
   - Klik Simpan → saldo bertambah + mutasi masuk tercatat
5. Tunjukkan **toggle blokir wallet** di baris santri:
   - Aktifkan → saldo tidak bisa digunakan sampai diaktifkan kembali
   - Contoh kasus: santri melanggar aturan berat → wallet diblokir dari Boarding
6. Jelaskan mutasi keluar (dari POS): muncul otomatis setelah santri belanja

**Yang perlu diperlihatkan:**
> "Orang tua top-up pagi. Siang santri belanja di kantin. Malam orang tua bisa cek mutasi dari Portal Ortu — semua real-time."

---

## SLIDE 22 — Demo 7: Wallet — Limit + Rekonsiliasi Harian

**Aktor:** Bendahara / Kepala Keuangan

**Bagian A — Limit Transaksi** (2 menit)
**Halaman:** `/finance?section=wallet&sub=limit`

1. Sidebar Finance → **Wallet → Limit Transaksi**
2. Tunjukkan tabel per santri: limit harian yang dikonfigurasi
3. Edit limit santri tertentu: klik ikon edit → masukkan nominal → simpan
4. Jelaskan: **"Orang tua bisa minta limit diturunkan — misal Rp 20.000/hari untuk santri yang sering boros"**

**Bagian B — Rekonsiliasi Harian Wallet** (2 menit)
**Halaman:** `/finance?section=wallet&sub=rekon`

1. Sidebar Finance → **Wallet → Rekonsiliasi Harian**
2. Tunjukkan: total top-up hari ini vs total transaksi POS hari ini
3. Selisih: saldo yang masih tersimpan di semua wallet
4. Jelaskan: **"Ini untuk verifikasi bahwa tidak ada dana yang hilang atau tidak tercatat"**

---

## SLIDE 23 — Demo 8: Akuntansi — COA + Periode

**Aktor:** Bendahara / Kepala Keuangan

**Bagian A — Chart of Accounts** (2 menit)
**Halaman:** `/finance?section=akuntansi&sub=coa`

1. Sidebar → **Akuntansi → Chart of Accounts**
2. Tunjukkan 36 akun terkelompok: 1xxx Aset, 2xxx Liabilitas, 3xxx Ekuitas, 4xxx Pendapatan, 5xxx HPP, 6xxx Beban
3. Klik ikon edit di salah satu akun → ubah nama → simpan
4. Jelaskan: **"COA ini dipakai oleh semua jurnal otomatis — tidak perlu input manual"**

**Bagian B — Periode Akuntansi** (2 menit)
**Halaman:** `/finance?section=akuntansi&sub=periode`

1. Sidebar → **Akuntansi → Periode Akuntansi**
2. Tunjukkan 9 periode: Juli 2025 – Maret 2026
3. Periode Maret 2026 statusnya **Buka** → yang lain sudah **Ditutup**
4. Tunjukkan tombol "Tutup Periode" (disabled kecuali semua checklist terpenuhi)
5. Jelaskan: **"Periode ditutup = jurnal tidak bisa diubah lagi. Ini standar akuntansi yang benar."**

---

## SLIDE 24 — Demo 9: Akuntansi — Jurnal Otomatis

**Aktor:** Bendahara / Kepala Keuangan
**Halaman:** `/finance?section=akuntansi&sub=jurnal-otomatis`

**Langkah demo:**
1. Sidebar → **Akuntansi → Jurnal Otomatis**
2. Tunjukkan **7 summary cards** di atas (filter per tipe):
   - Pembayaran Tagihan · Top-Up Wallet · Pengeluaran · Donasi & Wakaf
   - Penjualan POS · HPP Produksi · Waste Produksi
3. Klik salah satu card → filter aktif, tabel menampilkan hanya entri tipe tersebut
4. Tunjukkan tabel: Tanggal, Keterangan, Debit (nama akun), Kredit (nama akun), Nominal, Sumber
5. Gunakan **filter Periode** → pilih bulan tertentu → entri langsung tersaring
6. Gunakan **Search** → ketik nama santri → entri yang relevan muncul
7. Klik **filter tipe kembali ke semua** → reset

**Yang perlu diperlihatkan:**
> "Setiap transaksi di Finance, POS, dan Produksi otomatis masuk sini. Bendahara tidak perlu input satu pun jurnal untuk operasional harian."

---

## SLIDE 25 — Demo 10: Akuntansi — Jurnal Manual + Buku Besar

**Aktor:** Bendahara

**Bagian A — Jurnal Manual** (3 menit)
**Halaman:** `/finance?section=akuntansi&sub=jurnal-manual`

1. Sidebar → **Akuntansi → Jurnal Manual**
2. Klik **"+ Entri Jurnal Baru"**:
   - Tanggal, Keterangan (deskripsi transaksi)
   - Pilih Akun Debit + nominal
   - Pilih Akun Kredit + nominal
   - Sistem validasi: Debit harus = Kredit (tidak bisa submit jika tidak balance)
3. Submit → jurnal masuk ke daftar + audit trail dicatat
4. Tunjukkan bahwa jurnal manual tidak bisa dihapus — hanya bisa di-reverse dengan jurnal koreksi

**Bagian B — Buku Besar** (2 menit)
**Halaman:** `/finance?section=akuntansi&sub=buku-besar`

1. Sidebar → **Akuntansi → Buku Besar**
2. Pilih **Akun** dari dropdown (misal: 1001 — Kas Tunai)
3. Pilih **Periode**
4. Tunjukkan: saldo awal, semua mutasi, saldo akhir per baris
5. Jelaskan: **"Ini yang dipakai akuntan untuk trace setiap pergerakan per akun"**

---

## SLIDE 26 — Demo 11: Akuntansi — Audit Trail + Closing

**Aktor:** Kepala Keuangan

**Bagian A — Audit Trail** (3 menit)
**Halaman:** `/finance?section=akuntansi&sub=audit-trail`

1. Sidebar → **Akuntansi → Audit Trail**
2. Tunjukkan log semua mutasi keuangan: siapa, apa, kapan, sebelum/sesudah
3. Filter: pilih periode → entri tersaring
4. Filter: pilih tipe aksi (bayar tagihan / top-up wallet / pengeluaran / dll)
5. Jelaskan: **"Tidak ada yang bisa diubah tanpa tercatat di sini. Ini proteksi dari fraud internal."**

**Bagian B — Closing Period** (2 menit)
**Halaman:** `/finance?section=akuntansi&sub=closing`

1. Sidebar → **Akuntansi → Closing Period**
2. Pilih periode yang ingin ditutup
3. Tunjukkan **checklist closing** yang harus terpenuhi:
   - Semua tagihan bulan ini sudah dikonfirmasi
   - Tidak ada jurnal dengan status Draft
   - Rekonsiliasi bank sudah selesai
   - dll.
4. Jika semua ✅ → tombol "Tutup Periode" aktif → klik → konfirmasi
5. Jelaskan: **"Periode yang sudah ditutup tidak bisa diubah — ini standar akuntansi accrual basis"**

---

## SLIDE 27 — Demo 12: Laporan — L/R + Neraca + Arus Kas

**Aktor:** Kepala Keuangan / Pimpinan
**Halaman:** `/finance?section=laporan&sub=laba-rugi`

**Laba Rugi** (3 menit):
1. Sidebar → **Laporan → Laba Rugi**
2. Pilih **periode** (bulan / triwulan / tahun)
3. Tunjukkan: Pendapatan per kategori, Beban per kategori, Laba Bersih di bawah
4. Klik kategori pendapatan → **drill-down**: detail transaksi yang membentuk angka itu
5. Toggle **Cash vs Accrual** → angka berubah (simulasi)
6. Klik **"Cetak"** → dialog print browser terbuka

**Neraca** (2 menit):
1. Sidebar → **Laporan → Neraca**
2. Pilih tanggal → tunjukkan Aset (Lancar + Tetap) vs Liabilitas + Ekuitas
3. Verifikasi: Total Aset = Total Liabilitas + Ekuitas (selalu balance)

**Arus Kas** (2 menit):
1. Sidebar → **Laporan → Arus Kas**
2. Tunjukkan 3 bagian: Operasional, Investasi, Pendanaan
3. Net cash masing-masing + total di bawah

---

## SLIDE 28 — Demo 13: Laporan — Per Sumber + Budget vs Actual + Forecast

**Aktor:** Kepala Keuangan / Pimpinan

**Per Sumber Pendapatan** (2 menit):
**Halaman:** `/finance?section=laporan&sub=sumber-pendapatan`
1. Sidebar → **Laporan → Per Sumber Pendapatan**
2. Tunjukkan 4 sumber: SPP, Donasi/Wakaf, Commerce (Unit Usaha), Lainnya
3. Bar chart per bulan per sumber
4. Klik sumber → drill-down: santri mana yang bayar / donatur mana

**Budget vs Actual** (2 menit):
**Halaman:** `/finance?section=laporan&sub=budget-actual`
1. Sidebar → **Laporan → Budget vs Actual**
2. Per pos anggaran: nominal anggaran vs realisasi
3. Badge **OVER** (merah) atau **UNDER** (kuning) otomatis
4. Persentase realisasi per pos

**Cash Flow Forecast** (2 menit):
**Halaman:** `/finance?section=laporan&sub=cashflow-forecast`
1. Sidebar → **Laporan → Cash Flow Forecast**
2. Proyeksi 3 bulan ke depan berdasarkan rata-rata historis + 2% growth
3. Garis proyeksi pada chart
4. Jelaskan: **"Ini simulasi — forecast berbasis machine learning masuk di Fase 3"**

---

## SLIDE 29 — Demo 14: Donasi & Wakaf

**Aktor:** Bendahara / Kepala Keuangan
**Halaman:** `/finance?section=wakaf`

**Program Wakaf** (2 menit):
1. Sidebar → **Donasi & Wakaf → Program Wakaf**
2. Tunjukkan 3 program: Pembangunan Masjid (progress bar 55%), Beasiswa Santri (35%), Perpustakaan (0%)
3. Klik program → detail: daftar donatur + nominal masing-masing
4. Klik **"+ Buat Program"** → form: nama, target, deskripsi → simpan
5. Klik **"Catat Donasi"** → form: pilih program, donatur, nominal, tanggal

**Donasi Terstruktur** (2 menit):
1. Klik tab/sub-menu **Donasi Terstruktur** (atau navigasi ke DonasiPage)
2. Tunjukkan 3 tab: Program, Donatur, Transaksi
3. Tab **Transaksi**: ada yang status MENUNGGU_KONFIRMASI
4. Klik baris → konfirmasi → status berubah LUNAS → total program terupdate

**Daftar Donasi** (1 menit):
1. Navigasi ke **Daftar Donasi** → semua donasi lintas program dalam satu tabel
2. Filter per program / per donatur

---

## SLIDE 30 — Demo 15: Rekonsiliasi Bank

**Aktor:** Bendahara
**Halaman:** `/finance?section=rekon-bank&sub=upload`

**Langkah demo:**
1. Sidebar → **Rekonsiliasi Bank → Upload Mutasi CSV**
2. Tunjukkan area drag-drop: **"Tarik file CSV mutasi bank ke sini"**
3. Upload file demo (atau gunakan data dummy yang sudah ada di sistem):
   - Sistem **auto-detect format** bank → tampil label "BCA / BSI / dll"
   - Preview baris CSV + konfirmasi mapping kolom
4. Klik **"Proses"** → navigasi otomatis ke halaman Matching

**Matching Otomatis:**
**Halaman:** `/finance?section=rekon-bank&sub=matching`
5. Split view: kiri = mutasi bank, kanan = pembayaran di sistem
6. **Auto-match animasi**: baris yang cocok ±Rp 1.000 langsung terkoneksi dengan garis
7. Tunjukkan baris yang **tidak ter-match** (warna berbeda)
8. Klik baris unmatched → match manual dengan pembayaran yang sesuai

**Selisih & Exception:**
9. Baris yang benar-benar tidak cocok → tombol **"Buat Jurnal Penyesuaian"**
10. Exception workflow: InReview → pilih Resolved / Diabaikan

**Yang perlu diperlihatkan:**
> "Yang biasanya 2–3 hari, sekarang 30 menit. Upload CSV, match otomatis, sisanya di-resolve manual."

---

## SLIDE 31 — Demo 16: Beasiswa — Program, Pengajuan, Penerimaan

**Aktor:** Kepala Keuangan (program) · Orang Tua/Admin (pengajuan) · Bendahara (review)

**Halaman:** `/finance?section=tagihan&sub=beasiswa`

**Program Beasiswa** (2 menit):
1. Sidebar → **Tagihan → Beasiswa → Program**
2. Tunjukkan 4 program aktif + kuota + jenis potongan
3. Klik **"+ Tambah Program"**:
   - Nama, Jenis (Potongan % / Nominal / Bebas Penuh), Kuota, Sumber Dana
4. Toggle aktif/nonaktif program yang ada

**Pengajuan Beasiswa** (2 menit):
**Halaman:** `/finance?section=tagihan&sub=beasiswa-pengajuan`
1. Klik sub-menu **Pengajuan**
2. Tunjukkan antrian pengajuan dengan status:
   - DISETUJUI (badge hijau), MENUNGGU_REVIEW (kuning), DITOLAK (merah), PERLU_REVIEW_ULANG (oranye)
3. Klik satu pengajuan MENUNGGU_REVIEW → detail santri + dokumen
4. Klik **"Setujui"** → otomatis pindah ke tab Penerimaan

**Penerimaan Beasiswa** (2 menit):
**Halaman:** `/finance?section=tagihan&sub=beasiswa-penerimaan`
1. Klik sub-menu **Penerimaan**
2. Tunjukkan daftar penerima aktif + program + masa berlaku
3. Klik baris → edit masa berlaku / nonaktifkan penerima
4. Jelaskan: **"Tagihan santri ini otomatis terdiskon setiap generate SPP"**

---

## SLIDE 32 — Demo 17: Anggaran Operasional + Kas Kecil + Pengeluaran

**Aktor:** Bendahara / Kepala Keuangan

**Anggaran Operasional** (2 menit):
**Halaman:** `/finance/anggaran`
1. Sidebar → **Anggaran Operasional** (di Finance Lanjutan / atau langsung dari menu)
2. Tunjukkan 2 anggaran: TA 2025/2026 (Aktif), TA 2026/2027 (Draft)
3. Klik TA aktif → lihat pos-pos anggaran (Gaji, ATK, Utilitas, Perawatan, Lainnya)
4. Klik **"Salin Tahun Lalu"** → form → pilih TA sumber → semua pos terkopi
5. Jelaskan kaitan dengan Budget vs Actual di laporan

**Kas Kecil** (2 menit):
**Halaman:** `/finance/kas-kecil`
1. Tunjukkan **saldo realtime** Kas Kecil di atas
2. Klik **"Pengisian"** → form: nominal + keterangan → status: DRAFT → setujui
3. Klik **"Pengeluaran"** → form: item, nominal, kategori
   - Jika nominal > saldo → sistem tolak dengan pesan error (tidak bisa simpan)
4. Lihat riwayat mutasi kas kecil

**Pengeluaran Umum** (1 menit):
**Halaman:** `/finance?section=pengeluaran`
1. Sidebar → **Pengeluaran**
2. Tunjukkan split view: list kiri, detail kanan
3. Klik **"+ Catat Pengeluaran"** → form cepat: kategori, nominal, keterangan

---

## SLIDE 33 — Demo 18: Piutang + Denda + Jadwal Laporan

**Aktor:** Bendahara / Kepala Keuangan

**Piutang Non-Santri** (2 menit):
**Halaman:** `/finance/piutang`
1. Sidebar → **Piutang Non-Santri** (Finance Lanjutan)
2. Tunjukkan daftar piutang: CV Maju Jaya Rp 5jt, Pak Ahmad Rp 2jt
3. Filter: aging report (0–30, 31–60, 61–90, >90 hari) — badge warna per kelompok
4. Klik **"Terima Bayar"** → form: nominal, metode, keterangan
5. Tunjukkan tombol **"Write-Off"** untuk piutang yang tidak tertagih
   → alur: ajukan → Kepala Keuangan approve → jurnal penghapusan dibuat

**Denda Keterlambatan** (2 menit):
**Halaman:** `/finance/denda`
1. Sidebar → **Denda Keterlambatan**
2. Tunjukkan aturan denda aktif: "Rp 5.000/hari setelah jatuh tempo"
3. Klik **"Hitung Denda Sekarang"** (batch) → preview berapa santri kena denda
4. Konfirmasi → denda dicatat di log
5. Tunjukkan log denda: santri, hari terlambat, nominal denda

**Jadwal Laporan Otomatis** (1 menit):
**Halaman:** `/finance/jadwal-laporan`
1. Sidebar → **Jadwal Laporan**
2. Tunjukkan 3 jadwal aktif: Arus Kas Harian, Tagihan Bulanan, Donasi Mingguan
3. Klik **"Kirim Sekarang"** di salah satu → simulasi kirim
4. Cek **Riwayat Pengiriman**: SUKSES/GAGAL per jadwal

---

## SLIDE 34 — Rekap Demo

# Rangkuman Demo Modul Keuangan

**18 Sesi telah ditunjukkan (~90 menit):**

| Cluster | Sesi | Sub-Modul |
|---------|------|-----------|
| Dashboard | 1 | KPI + grafik + tabel jatuh tempo |
| Tagihan | 2–5 | Generate SPP, Catat Bayar, Konfirmasi Transfer, Jenis + Aging |
| Wallet | 6–7 | Top-up, Blokir, Limit, Rekonsiliasi Harian |
| Akuntansi | 8–11 | COA + Periode, Jurnal Otomatis, Jurnal Manual + Buku Besar, Audit Trail + Closing |
| Laporan | 12–13 | L/R + Neraca + Arus Kas, Per Sumber + Budget + Forecast |
| Donasi & Wakaf | 14 | Program Wakaf + Donasi Terstruktur |
| Rekonsiliasi Bank | 15 | Upload CSV + Matching + Exception |
| Beasiswa | 16 | Program + Pengajuan + Penerimaan |
| Lanjutan | 17–18 | Anggaran + Kas Kecil + Pengeluaran + Piutang + Denda + Jadwal |

---

**Poin utama yang perlu ditekankan ke tim keuangan:**
1. **Tidak ada double-entry manual** — semua jurnal otomatis dari transaksi Finance + POS + Produksi
2. **Tidak ada tagihan terlewat** — generate bulk 1 klik, semua santri aktif terjangkau
3. **Laporan kapan saja** — bukan hanya akhir bulan, tidak ada compile Excel lagi
4. **Audit trail tidak bisa dihapus** — proteksi dari kesalahan dan fraud internal

---

**Login Demo:**
- Panel: http://localhost:5174
- Akun Bendahara: gunakan chip "Bendahara" di halaman Login
- Akun Kepala Keuangan: gunakan chip "Kepala Keuangan" di halaman Login

**Tanda "Simulasi" di beberapa fitur:**
- Rekonsiliasi bank (data CSV dummy, bukan rekening nyata)
- Jadwal laporan (kirim simulasi, bukan email nyata)
- Cash Flow Forecast (estimasi rata-rata, bukan AI)
- QRIS / Virtual Account (simulasi konfirmasi manual)
