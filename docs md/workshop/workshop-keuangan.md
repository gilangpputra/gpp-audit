# Workshop 2 — Keuangan / BMT
> 20 skenario · 6 cluster · Durasi: 2–2.5 jam
> 🎬 Demo fasilitator · 🖥️ Latihan mandiri · 💬 Q&A saja

---

## SLIDE 1 — Cover

# Pesantren OS
## Workshop Keuangan / BMT
**Tagihan · Wallet · Rekonsiliasi · Laporan**

*Pesantren Madinatunnajah — April 2026*

---

## SLIDE 2 — Agenda

# Agenda Hari Ini

1. Masalah yang kita ceritakan waktu itu
2. Solusi yang sudah tersedia
3. Demo & coba sendiri — 20 skenario
4. Tanya jawab

> **Cara baca icon:**
> 🎬 Fasilitator yang demo · 🖥️ Giliran kalian coba · 💬 Dibahas verbal

---

## SLIDE 3 — Cluster A (Header)

# Cluster A
## Teller Harian
*Skenario 1–4 · Aktor: Teller & Kepala Keuangan*

---

## SLIDE 4 — Alur Keseluruhan: Teller Harian

# Alur Teller Harian

```
Orang tua / santri datang ke teller
        ↓
Teller cari nama santri di sistem
        ↓
Pilih jenis transaksi
   ├── Bayar tagihan (SPP / Dana Pangkal / dll)
   │       ↓
   │   Pilih tagihan santri di list → klik "Catat"
   │       ↓
   │   Modal: pilih metode (Tunai / Transfer / Wallet / QRIS / VA)
   │       ↓
   │   [Jika VA] → sistem generate nomor VA → layar tunggu
   │       → klik "Tandai Lunas" saat sudah terbayar
   │       ↓
   │   Success screen: No. Kwitansi KWT-XXXX + tombol "Cetak Kwitansi"
   │       ↓
   │   Jurnal masuk otomatis ke akuntansi
   │
   ├── Top-up wallet santri
   │       ↓
   │   Klik "Top-up" di profil wallet santri
   │       ↓
   │   Pilih nominal preset (50rb/100rb/200rb/500rb) atau input manual
   │       ↓
   │   Pilih metode: Tunai atau Transfer (bukan QRIS/Wallet)
   │       ↓
   │   Konfirmasi → saldo bertambah real-time + mutasi tercatat
   │
   └── Konfirmasi transfer (orang tua upload bukti di portal)
           ↓
       Buka antrian konfirmasi transfer
           ↓
       Split view: kiri (info tagihan + nama file) · kanan (preview placeholder)
           ↓
       Input nominal yang diterima → Konfirmasi ATAU Tolak
           ↓
       [Jika Tolak] → catatan alasan wajib diisi
           ↓
       Konfirmasi → status tagihan update
```

---

## SLIDE 5 — Skenario 1

### Catat Pembayaran SPP Tunai
🎬 Tier 1 · Aktor: Teller

> *"Setiap hari ada transaksi keluar masuk. Setiap tutup buku jam 12 siang — kita kerjakan manual"* — Bu Diana

| Cara Lama | Cara Baru |
|-----------|-----------|
| Catat di buku → input ulang ke sistem → jurnal manual | Satu input → tagihan update + jurnal otomatis |

**Flow:** Keuangan → Tagihan → cari nama santri di accordion → expand tagihan aktif → klik tombol "Catat" di baris tagihan yang mau dibayar → modal muncul: input nominal, pilih metode **Tunai** → konfirmasi → success screen tampil No. Kwitansi + tombol "Cetak Kwitansi" → jurnal masuk otomatis

---

## SLIDE 6 — Skenario 2

### Konfirmasi Pembayaran via Transfer
🎬 Tier 1 · Aktor: Teller

> *"Transfer biasa nomor rekening pesantren. Nanti kita masukkan manual seperti itu"* — Bu Diana

| Cara Lama | Cara Baru |
|-----------|-----------|
| Orang tua WA bukti transfer → teller input manual | Orang tua upload di portal → antrian konfirmasi di sistem |

**Flow:** Keuangan → Tagihan → baris tagihan yang ada badge "Konfirmasi" (artinya ada bukti transfer menunggu) → klik tombol "Konfirmasi" → modal split view: kiri (info tagihan + nama file bukti), kanan (preview placeholder — catatan: "Preview tersedia setelah integrasi storage") → input nominal yang diterima → klik **Konfirmasi** (hijau) → status tagihan update → ATAU klik **Tolak** (merah) → catatan alasan wajib → simpan

---

## SLIDE 7 — Skenario 3

### Top-Up Wallet Santri
🖥️ Tier 1 · Aktor: Teller

> *Orang tua minta top-up saldo kartu jajan anak*

**Flow:** Keuangan → Wallet → split view kiri (daftar semua santri + saldo) → klik nama santri → kanan tampil saldo besar + riwayat mutasi → klik **"Top-up"** → modal: pilih nominal preset (50rb/100rb/200rb/500rb) atau ketik manual → pilih metode (Tunai / Transfer) → isi keterangan opsional → konfirmasi → saldo bertambah real-time + mutasi masuk ke riwayat

---

## SLIDE 8 — Skenario 4

### Blokir Wallet Santri Bermasalah
💬 Tier 2 · Aktor: Teller / Kepala Keuangan

> *Santri melakukan transaksi mencurigakan / pelanggaran berat*

**Flow:** Keuangan → Wallet → klik nama santri → panel kanan → toggle blokir aktifkan → santri tidak bisa transaksi di POS → log blokir tercatat dengan alasan + timestamp → bisa dibuka kembali kapanpun

---

## SLIDE 9 — Cluster B (Header)

# Cluster B
## Tagihan & SPP
*Skenario 5–8 · Aktor: Admin Keuangan & Bendahara*

---

## SLIDE 10 — Alur Keseluruhan: Tagihan & SPP

# Alur Tagihan & SPP

```
Awal bulan / awal semester
        ↓
Admin Keuangan klik "Generate SPP" di halaman Tagihan
        ↓
Modal GenerateSPP muncul:
   ├── Pilih jenis tagihan (SPP / dll)
   ├── Pilih bulan + tahun
   ├── (Opsional) centang pro-rata
   └── Preview per-santri: status "Sudah Ada" atau "Akan Dibuat"
        ↓
Konfirmasi → tagihan dibuat massal
        ↓
Tagihan aktif tersebar ke seluruh santri
        ↓
Pantau status pembayaran per santri (accordion)
   ├── Orang tua bayar → teller catat → status update otomatis
   └── Belum bayar setelah jatuh tempo
           ↓
       Cek Aging Piutang: kartu Rendah/Sedang/Tinggi/Kritis
           ↓
       Klik kartu untuk filter → tabel tunggakan muncul
           ↓
       Export CSV untuk laporan ke pimpinan
```

---

## SLIDE 11 — Skenario 5

### Generate Tagihan SPP Otomatis Semua Santri
🎬 Tier 1 · Aktor: Admin Keuangan

> *"Biasanya kalau belum ada penempatan kelas, kita belum bisa membuat tagihan"* — Bu Diana

| Cara Lama | Cara Baru |
|-----------|-----------|
| Input satu per satu, tunggu data kelas dari lembaga | Generate massal — dependency kelas sudah terintegrasi |

**Flow:** Keuangan → Tagihan → klik tombol **"Generate SPP"** → modal: pilih jenis tagihan + bulan + tahun + centang pro-rata jika perlu → preview muncul: daftar per santri dengan status "Sudah Ada" (skip) atau "Akan Dibuat" → klik **Generate N Tagihan** → tagihan masuk ke semua santri sekaligus

*Catatan: tidak ada filter per lembaga/kelas di modal ini — generate berlaku untuk semua santri aktif*

---

## SLIDE 12 — Skenario 6

### Tagihan Dana Pangkal dengan Cicilan
🎬 Tier 1 · Aktor: Admin Keuangan

> *"Si Ahmad nyicil pertama Rp2 juta. Sisa tagihannya harus ngecek manual satu-satu"* — Bu Diana

| Cara Lama | Cara Baru |
|-----------|-----------|
| Hitung sisa cicilan manual satu per satu | Sistem track otomatis — langsung kelihatan siapa belum lunas |

**Flow:** Buat tagihan Dana Pangkal → aktifkan cicilan → input jumlah termin → sistem bagi total → setiap pembayaran masuk → sisa cicilan update otomatis → teller lihat status: BELUM BAYAR / SEBAGIAN / LUNAS di baris tagihan

---

## SLIDE 13 — Skenario 7

### Cek Aging Piutang Tunggakan
🖥️ Tier 1 · Aktor: Bendahara

> *"Tunggakan per kelas — harus cek satu-satu. Tidak otomatis langsung si A sekian"* — Bu Diana

| Cara Lama | Cara Baru |
|-----------|-----------|
| Cek satu per satu di spreadsheet | Semua tunggakan terlihat sekaligus di satu halaman |

**Flow:** Keuangan → Tagihan → Aging Piutang → tampil 4 kartu ringkasan: **Rendah (0–30 hari) / Sedang (31–60) / Tinggi (61–90) / Kritis (>90)** → klik salah satu kartu = filter aktif → tabel muncul: Santri / NIS+Kelas / Tagihan / Jatuh Tempo / Hari Terlambat / Sisa / Risiko badge → baris Kritis highlight merah → klik **Export CSV** untuk laporan

*Catatan: tidak ada filter per kelas, tidak ada tombol WA di halaman ini*

---

## SLIDE 14 — Skenario 8

### Kirim Tagihan Massal via WhatsApp
🖥️ Tier 1 · Aktor: Teller / Admin Keuangan

> *"Pengin tombol logo WhatsApp — tinggal klik, teksnya sudah disiapkan"*

**Flow:** Keuangan → Tagihan → expand santri yang belum bayar → tombol WA tersedia di detail tagihan → klik → WhatsApp web terbuka dengan template: nama santri + nominal + keterangan tagihan → panitia tinggal klik Kirim

---

## SLIDE 15 — Cluster C (Header)

# Cluster C
## Wallet & Rekonsiliasi Harian
*Skenario 9–11 · Aktor: Bendahara & Teller*

---

## SLIDE 16 — Alur Keseluruhan: Wallet & Rekonsiliasi Harian

# Alur Wallet & Rekonsiliasi Harian

```
Sepanjang hari: transaksi wallet berlangsung
   ├── Top-up oleh teller (Tunai / Transfer)
   └── Belanja di POS kantin / mart
        ↓
Saldo masing-masing santri bergerak real-time
        ↓
Teller / Bendahara pantau saldo semua santri
        ↓
Keuangan → Wallet → split view:
   Kiri: daftar santri + saldo masing-masing + total saldo semua
   Kanan: detail santri dipilih + riwayat mutasi (masuk/keluar)
        ↓
Akhir hari: Rekonsiliasi Harian Wallet
        ↓
Keuangan → Wallet → Rekonsiliasi Harian
        ↓
Pilih tanggal → tampil 4 stats: total masuk · total keluar · sudah terverifikasi · belum terverifikasi
        ↓
Tabel semua mutasi hari itu (semua santri)
        ↓
Klik "Verifikasi Semua" → semua mutasi terverifikasi
        ↓
Klik "Cetak Laporan" → download file .txt
        ↓
(Opsional) Keuangan → Wallet → Limit Transaksi → set limit per santri
```

---

## SLIDE 17 — Skenario 9

### Rekap Saldo Semua Wallet Santri
🖥️ Tier 1 · Aktor: Bendahara / BMT

> *"Harus meriksa satu-satu. Sangat banyak nasabahnya"* — Bu Diana

| Cara Lama | Cara Baru |
|-----------|-----------|
| Buka satu per satu, catat manual ke Excel | Satu halaman, semua terlihat — klik nama, mutasi langsung muncul |

**Flow:** Keuangan → Wallet → panel kiri: daftar semua santri aktif + saldo masing-masing + total saldo keseluruhan → klik satu nama → panel kanan: saldo besar + riwayat mutasi lengkap (label, nominal, masuk/keluar, tanggal)

---

## SLIDE 18 — Skenario 10

### Rekonsiliasi Harian Wallet
🎬 Tier 1 · Aktor: Bendahara

> *"Pengeluaran/penarikan tidak ketahuan. Neraca hanya ada pemasukannya"* — Bu Diana

| Cara Lama | Cara Baru |
|-----------|-----------|
| Neraca hanya ada pemasukan | Masuk dan keluar tercatat lengkap — rekonsiliasi harian sekali klik |

**Flow:** Keuangan → Wallet → Rekonsiliasi Harian → pilih tanggal → sistem tampilkan 4 ringkasan: total masuk (top-up) / total keluar (POS) / sudah terverifikasi / belum terverifikasi → tabel mutasi semua santri hari itu → klik **"Verifikasi Semua"** → semua terverifikasi → klik **"Cetak Laporan"** → file .txt terunduh

---

## SLIDE 19 — Skenario 11

### Set Limit Transaksi Harian Santri
💬 Tier 2 · Aktor: Teller / Bendahara

> *"Orang tua bisa menekan limit harian"*

**Flow:** Keuangan → Wallet → Limit Transaksi → tabel semua santri aktif + saldo + limit saat ini → baris yang belum ada limit: tombol **"Set Limit"** → baris yang sudah ada: tombol **"Edit"** → modal: input limit harian (Rp) + limit per transaksi (Rp) + berlaku mulai + catatan → Simpan

*Catatan: ada banner amber — "Limit bersifat informatif. Enforcement aktif saat integrasi dengan sistem POS (D6)."*

---

## SLIDE 20 — Cluster D (Header)

# Cluster D
## Rekonsiliasi Bank
*Skenario 12–14 · Aktor: Bendahara*

---

## SLIDE 21 — Alur Keseluruhan: Rekonsiliasi Bank

# Alur Rekonsiliasi Bank

```
Terima mutasi bank CSV dari IDN / bank via email
        ↓
Keuangan → Rekonsiliasi Bank → Upload Mutasi CSV
        ↓
Drag-drop file ATAU klik upload
(Atau klik "Gunakan Data Demo" untuk simulasi)
        ↓
Sistem auto-detect format: BCA / BSI / Mandiri / BNI / Umum
        ↓
Preview baris mutasi dari db demo → konfirmasi
        ↓
Pindah ke halaman Matching
        ↓
Klik "Run Auto-Match"
        ↓
Sistem cocokkan nominal ±Rp1.000
        ↓
   ├── MATCHED (hijau) → ditampilkan sebagai pasangan
   │
   └── UNMATCHED (merah) → perlu review manual
           ↓
       Pilih pasangan manual dari dropdown
       ATAU biarkan dan tangani di Selisih & Penyesuaian
           ↓
       Semua keputusan tersimpan di audit trail
```

---

## SLIDE 22 — Skenario 12

### Upload Mutasi Bank CSV dari IDN
🎬 Tier 1 · Aktor: Bendahara

> *"Ada Excel yang dikirim email. Kita cek di sini sama atau tidak untuk settlement-nya"* — Bu Diana

| Cara Lama | Cara Baru |
|-----------|-----------|
| Buka Excel, cocokkan manual satu per satu | Upload sekali, sistem yang kerja |

**Flow:** Keuangan → Rekonsiliasi Bank → Upload Mutasi CSV → drag-drop file CSV (atau klik "Gunakan Data Demo") → sistem auto-detect format bank → preview baris mutasi + total nominal → data siap untuk di-match

---

## SLIDE 23 — Skenario 13

### Auto-Match Mutasi dengan Tagihan
🎬 Tier 1 · Aktor: Bendahara

> *Rekonsiliasi manual makan waktu berjam-jam tiap bulan*

| Cara Lama | Cara Baru |
|-----------|-----------|
| Cocokkan satu per satu — 4-5 jam kerja per bulan | 80% selesai otomatis dalam hitungan menit |

**Flow:** Keuangan → Rekonsiliasi Bank → Matching → klik **"Run Auto-Match"** → animasi berjalan → sistem cocokkan nominal ±Rp1.000 → hasil: X/total matched (% progress) → matched ditampilkan berpasangan (hijau) → unmatched perlu match manual via dropdown

---

## SLIDE 24 — Skenario 14

### Tangani Transaksi yang Tidak Match
💬 Tier 2 · Aktor: Bendahara

> *Ada transfer yang nominalnya beda sedikit atau keterangan tidak jelas*

**Flow:** Keuangan → Rekonsiliasi Bank → Selisih & Penyesuaian → daftar mutasi unmatched → untuk setiap baris: cari transaksi yang kemungkinan sama (nama mirip, nominal ±toleransi) → match manual + input alasan → ATAU buat jurnal penyesuaian langsung dari halaman ini → semua keputusan tersimpan

---

## SLIDE 25 — Cluster E (Header)

# Cluster E
## Laporan
*Skenario 15–18 · Aktor: Bendahara & Kepala Keuangan & Pimpinan*

---

## SLIDE 26 — Alur Keseluruhan: Laporan

# Alur Laporan Keuangan

```
Pilih jenis laporan yang dibutuhkan
        ↓
   ├── Laba Rugi → pilih periode → tampil pendapatan vs beban
   │       └── Toggle Cash / Accrual (estimasi)
   │       └── Klik baris → drill-down ke jurnal penyusun
   │
   ├── Neraca → pilih tanggal → aset vs liabilitas + ekuitas
   │
   ├── Arus Kas → operasional / investasi / pendanaan
   │
   ├── Per Sumber Pendapatan
   │       └── SPP / Pangkal / Donasi — bar chart per bulan
   │       └── Commerce: badge "Segera Hadir — menunggu modul Commerce selesai"
   │
   └── Budget vs Actual (Variance Analysis)
           └── Filter: Bulanan / Kuartal / Tahunan + pilih bulan + tahun
           └── Tabel per kategori pengeluaran: anggaran · realisasi · % · sisa
           └── Badge: Over / Mendekati / Aman
           └── Bar chart (anggaran vs realisasi per kategori)
           └── Tombol Export .txt
        ↓
Set periode → export PDF / Excel (demo: .txt / alert simulasi)
```

---

## SLIDE 27 — Skenario 15

### Laporan Keuangan Filter Per Periode
🖥️ Tier 1 · Aktor: Bendahara / Kepala Keuangan

> *"Enggak bisa per bulannya atau per tahunnya. Dari awal sampai akhir saja"* — Bu Diana

| Cara Lama | Cara Baru |
|-----------|-----------|
| Data dari awal sampai akhir, pilah manual di Excel | Filter periode → langsung dapat angka yang dibutuhkan |

**Flow:** Keuangan → Laporan → pilih jenis (Laba Rugi / Neraca / Arus Kas) → set filter periode (bulan/tahun) → data periode itu saja yang tampil → toggle Cash/Accrual untuk estimasi berbeda → klik baris → drill-down ke detail

---

## SLIDE 28 — Skenario 16

### Laporan Dana Pangkal per Santri
🖥️ Tier 1 · Aktor: Admin Keuangan

> *"Kita pengin di laporannya sudah ketahuan langsung: si A sekian, si B sekian"* — Bu Diana

**Flow:** Keuangan → Tagihan → filter jenis tagihan: Dana Pangkal → tabel: nama santri / total tagihan / sudah dibayar / sisa → sort atau filter yang belum lunas → export untuk laporan ke pimpinan akhir semester

---

## SLIDE 29 — Skenario 17

### Laporan Per Sumber Pendapatan
🎬 Tier 1 · Aktor: Kepala Keuangan / Pimpinan

> *Pimpinan ingin tahu: SPP berapa, Dana Pangkal berapa, pendapatan kantin berapa*

| Cara Lama | Cara Baru |
|-----------|-----------|
| Kumpulkan data dari 3 departemen, rekap di Excel | Semua sumber terintegrasi, satu laporan cukup |

**Flow:** Keuangan → Laporan → Per Sumber Pendapatan → pilih periode → breakdown: SPP / Pangkal / Donasi per bulan → bar chart → Commerce ditampilkan dengan badge "Segera Hadir — menunggu modul Commerce selesai" → klik sumber → drill-down per detail transaksi

---

## SLIDE 30 — Skenario 18

### Variance Analysis Anggaran vs Realisasi
💬 Tier 2 · Aktor: Kepala Keuangan

> *Kepala keuangan ingin tahu pos mana yang over-budget*

**Flow:** Keuangan → Laporan → Budget vs Actual → pilih filter: **Bulanan / Kuartal / Tahunan** + pilih bulan + tahun → tabel per kategori pengeluaran: anggaran · realisasi · persentase · sisa → badge otomatis: **Over** (merah, >100%) / **Mendekati** (kuning, ≥90%) / **Aman** (hijau, <90%) → bar chart perbandingan → tombol Export (.txt)

---

## SLIDE 31 — Cluster F (Header)

# Cluster F
## Akuntansi & Closing
*Skenario 19–20 · Aktor: Bendahara & Kepala Keuangan*

---

## SLIDE 32 — Alur Keseluruhan: Akuntansi & Closing

# Alur Akuntansi & Closing Periode

```
Sepanjang bulan: transaksi berjalan
        ↓
Setiap transaksi → jurnal akuntansi terbuat otomatis
   ├── Pembayaran SPP → Kas masuk / Piutang berkurang
   ├── Top-up wallet → Kas masuk / Kewajiban wallet bertambah
   └── Penjualan kantin → Kasir tutup shift → jurnal otomatis ke BMT
        ↓
Tambah jurnal manual jika ada penyesuaian
   └── Double-entry → Debet = Kredit wajib seimbang
        ↓
Akhir bulan: proses closing
        ↓
Keuangan → Akuntansi → Periode Akuntansi → pilih bulan
        ↓
Checklist closing (4 item — semua wajib dicentang):
   ├── ☐ Semua tagihan bulan ini sudah diverifikasi
   ├── ☐ Semua jurnal Draft sudah di-Post atau dihapus
   ├── ☐ Rekonsiliasi wallet harian sudah selesai
   └── ☐ Saldo kas sistem sudah diverifikasi dengan fisik
        ↓
Semua dicentang → tombol "Tutup Periode" aktif → klik → terkunci
        ↓
Laporan final siap — tidak bisa diubah tanpa Super Admin
```

---

## SLIDE 33 — Skenario 19

### Jurnal Otomatis dari Transaksi Kantin Masuk ke BMT
🎬 Tier 1 · Aktor: Sistem (otomatis)

> *"Tidak sinkron antara di BMT dengan di usahanya"* — Bu Diana

| Cara Lama | Cara Baru |
|-----------|-----------|
| Bendahara outlet laporan manual → BMT input ulang → sering tidak sinkron | Satu transaksi → jurnal terbuat otomatis di kedua sisi |

**Flow:** Kasir kantin tutup shift → Z-Read dikirim → jurnal akuntansi terbuat otomatis → BMT buka Keuangan → Laporan hari ini → pendapatan kantin sudah masuk tanpa input ulang

---

## SLIDE 34 — Skenario 20

### Closing Periode Bulanan dengan Checklist
🖥️ Tier 2 · Aktor: Bendahara / Kepala Keuangan

> *"Laporan adalah yang paling bikin lembur"* — Bu Diana

**Flow:** Keuangan → Akuntansi → Periode Akuntansi → pilih periode bulan ini → checklist 4 item: **(1) Semua tagihan bulan ini sudah diverifikasi · (2) Semua jurnal Draft sudah di-Post atau dihapus · (3) Rekonsiliasi wallet harian sudah selesai · (4) Saldo kas sistem sudah diverifikasi dengan fisik** → centang satu per satu → tombol **"Tutup Periode"** aktif setelah semua 4 dicentang → klik → periode terkunci → laporan final siap

---

## SLIDE 35 — Rekap

# Rekap 20 Skenario

| # | Skenario | Tier | Format |
|---|----------|------|--------|
| 1 | Catat pembayaran SPP tunai | 1 | 🎬 |
| 2 | Konfirmasi pembayaran transfer | 1 | 🎬 |
| 3 | Top-up wallet santri | 1 | 🖥️ |
| 4 | Blokir wallet santri | 2 | 💬 |
| 5 | Generate SPP otomatis massal | 1 | 🎬 |
| 6 | Tagihan dana pangkal + cicilan | 1 | 🎬 |
| 7 | Aging piutang — 4 kartu risiko | 1 | 🖥️ |
| 8 | Kirim tagihan massal via WA | 1 | 🖥️ |
| 9 | Rekap saldo semua wallet | 1 | 🖥️ |
| 10 | Rekonsiliasi harian wallet | 1 | 🎬 |
| 11 | Set limit transaksi harian | 2 | 💬 |
| 12 | Upload mutasi CSV dari IDN | 1 | 🎬 |
| 13 | Auto-match mutasi dengan tagihan | 1 | 🎬 |
| 14 | Tangani transaksi tidak match | 2 | 💬 |
| 15 | Laporan filter per periode | 1 | 🖥️ |
| 16 | Laporan dana pangkal per santri | 1 | 🖥️ |
| 17 | Laporan per sumber pendapatan | 1 | 🎬 |
| 18 | Variance analysis anggaran | 2 | 💬 |
| 19 | Jurnal otomatis kantin → BMT | 1 | 🎬 |
| 20 | Closing periode dengan checklist | 2 | 🖥️ |

**Tier 1: 14 · Tier 2: 6**

---

## SLIDE 36 — Penutup

# Tanya Jawab

**Fitur yang belum ada hari ini:**

| Gap | Rencana |
|-----|---------|
| Wallet untuk guru & staf | Fase berikutnya |
| Notifikasi jatuh tempo via WhatsApp/email | Integrasi notifikasi — fase berikutnya |
| QRIS/VA terhubung langsung ke bank | Integrasi real — developer backend |
| Nasabah eksternal BMT (masyarakat umum) | Di luar scope — perlu diskusi |
| Preview bukti transfer di rekonsiliasi | Menunggu integrasi storage |
