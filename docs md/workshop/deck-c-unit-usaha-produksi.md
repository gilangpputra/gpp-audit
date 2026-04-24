# Deck C — Unit Usaha & Produksi
> 23 slide · Revisi April 2026
> Perubahan vs versi sebelumnya ditandai ⟳ (koreksi) dan ★ (slide baru)
> Main Presentation: Slide 1–16 · Demo Guide: Slide 13–17

---

## SLIDE 1 — Cover

# Pesantren OS
## Unit Usaha & Produksi

Dari dapur sampai laporan keuangan — satu sistem, satu alur.

*Pesantren Madinatunnajah — April 2026*

---

## SLIDE 2 — Masalah yang Teridentifikasi

# Apa yang Selama Ini Menyulitkan Operasional Unit Usaha?

**Cluster 1 — Kasir & Transaksi Harian**
- Kasir masih pakai kalkulator + nota tulis tangan
- Promo/diskon dihitung manual → sering salah
- Shift kasir tidak tercatat → tidak ada rekonsiliasi kas
- Tidak tahu history pelanggan → tidak ada data loyalitas
- Pembayaran QRIS tidak terhubung ke sistem → dicatat manual

**Cluster 2 — Stok & Inventori**
- Stok barang tidak terpantau real-time → sering kehabisan mendadak
- Stok di sistem tidak cocok dengan fisik → selisih misterius
- Bug stok: reset ke nol tapi sistem masih catat sisa

**Cluster 3 — Produksi**
- Produksi bakery tidak tercatat → bahan baku keluar tidak jelas
- Resep tidak standar → tiap orang punya versi berbeda
- Tidak tahu HPP produk → harga jual ditebak
- Waste/sisa produksi tidak dicatat → kerugian tidak terukur

**Cluster 4 — Pengadaan**
- Tidak ada alur PR/PO → langsung beli tanpa dokumen
- Hutang ke supplier tidak tercatat → sering lupa bayar
- Penerimaan barang tidak diverifikasi → jumlah bisa berbeda dengan PO

**Cluster 5 — Konsinyasi & Kemitraan**
- Konsinyasi titipan mitra tidak tercatat → bagi hasil manual
- Bug retur double: konsinyasi terhitung dua kali → BMT rugi
- Laporan komisi mitra harus dihitung manual tiap akhir bulan

**Cluster 6 — Laporan & Keuangan**
- Tidak tahu produk terlaris → keputusan stok pakai perkiraan
- Laporan penjualan per outlet tidak bisa dipisah
- Jurnal usaha dan jurnal BMT dijurnal terpisah, tidak otomatis
- Closing harian masih manual

---

## SLIDE 3 — Gambaran Besar

# Dua Model Bisnis, Satu Sistem

**Model A — Produksi & Jual Sendiri**
```
Bahan Baku → Resep → Produksi Batch → Stok Produk Jadi → Kasir → Uang Masuk
```
Contoh: Bakery (roti, donat), Kantin nasi + lauk (produksi pagi)

**Model B — Ritel / Resell**
```
Pembelian dari Supplier → Stok Barang → Kasir → Uang Masuk
```
Contoh: Minuman kemasan, snack, ATK, seragam

**Model C — Konsinyasi (Titipan Mitra)**
```
Mitra titip produk → Tampil di etalase → Terjual → Bagi hasil komisi
```
Contoh: Produk mitra kantin, oleh-oleh, produk UMKM binaan

Ketiganya berjalan berdampingan. Semua dicatat di sistem yang sama.
Laporan terintegrasi otomatis ke keuangan.

---

## SLIDE 4 — Fase 1: Persiapan

# Sebelum Jualan, Sistem Sudah Siap

Yang disiapkan satu kali (atau diperbarui secara berkala):

**Bahan Baku**
- Daftar semua bahan: nama, satuan, stok awal, harga beli terbaru
- Riwayat harga beli per supplier (sparkline histori)
- Stok alert otomatis jika di bawah minimum

**Resep Produksi**
- Setiap produk olahan punya resep: komponen bahan + gramasi
- HPP dihitung otomatis dari harga bahan baku saat ini
- Jika harga bahan naik → HPP ikut update otomatis

**Daftar Produk**
- Setiap produk punya: nama, kategori, harga jual, barcode, modifier (opsional)
- Produk bisa di-flag sebagai: Produksi Sendiri / Ritel / Konsinyasi

**Outlet & Kasir**
- Setiap outlet dikonfigurasi: nama, tipe, kasir yang bertugas
- Harga bisa berbeda per outlet jika diperlukan

---

## SLIDE 5 — Fase 2: Pengadaan

# Pengadaan Barang — Ada Dokumen, Ada Jejak

```
Purchase Request (PR) → Persetujuan → Purchase Order (PO)
       → Penerimaan Barang → Hutang Dagang
```

**PR — Purchase Request**
- Staf buat permintaan pembelian: item, qty, estimasi harga
- Status: Draft → Diajukan → Disetujui / Ditolak

**PO — Purchase Order**
- Dibuat dari PR yang disetujui → dikirim ke supplier
- Approval oleh Manajer Produksi sebelum dikirim
- Status: Draft → Menunggu Approval → Dikirim → Dikonfirmasi

**Penerimaan Barang**
- Staff verifikasi barang yang datang vs isi PO
- Bisa partial (barang belum lengkap) → status Diterima Sebagian
- Saat konfirmasi: stok bahan baku bertambah otomatis

**Hutang Dagang**
- Hutang ke supplier tercatat otomatis saat penerimaan dikonfirmasi
- Aging otomatis: belum dibayar → 0–30 hari / 31–60 hari / dst
- Pembayaran dicatat → hutang berkurang

Tidak ada lagi "beli langsung tanpa dokumen". Setiap pengadaan punya jejak lengkap.

---

## SLIDE 6a — Fase 3: Produksi Bakery

# Produksi Batch — Roti dan Donat Dicetak Sistem

Skenario harian: Tim bakery memproduksi 50 roti coklat dan 30 donat gula setiap pagi.

**Alur di sistem:**
1. Buka BakeryProduksiPage → pilih produk dan jumlah batch
2. Sistem validasi: apakah stok bahan baku cukup untuk jumlah tersebut?
   - Jika tidak cukup → sistem tampilkan warning + berapa yang bisa diproduksi
3. Konfirmasi produksi → sistem eksekusi secara atomik:
   - Stok bahan baku berkurang sesuai resep × jumlah batch
   - Stok produk jadi bertambah (roti coklat +50, donat +30)
   - Batch tercatat: tanggal, qty, HPP per unit, siapa yang input

**Apa yang didapat:**
- HPP akurat per batch → margin per produk terhitung otomatis
- Stok bahan baku selalu mencerminkan kondisi nyata
- Jika bahan habis → sistem tahu kapan harus beli lagi

---

## SLIDE 6b — Fase 3: Produksi FC & Kantin  ⟳ koreksi

# Dapur FC & Kantin — Dua Skenario, Satu Sistem

**Skenario A — Pre-Produced (Sudah Masak dari Pagi)**

Setiap pagi, tim dapur produksi batch nasi, ayam goreng, dan minuman berdasarkan estimasi permintaan.

```
Produksi pagi → Stok → Kasir jual → Selesai
```

- Input batch di sistem → stok bahan baku berkurang
- Stok produk (Nasi Putih, Ayam Goreng) bertambah di inventori
- Kasir tinggal pilih dari grid POS → langsung jual → stok berkurang
- Tidak ada pesanan ke dapur — produk sudah tersedia

**Skenario B — Made-to-Order (Dibuat Saat Dipesan)**

Untuk produk custom: Ayam Geprek level pedas, Jus segar, Nasi kotak pesanan.

```
Kasir terima order → simpan transaksi
       ↓
Staff buka KDS → Integrasi POS → klik Kirim
       ↓
Koki lihat pesanan di layar dapur → masak → selesai
```

> **Kenapa harus manual?**
> Tidak semua transaksi POS perlu ke dapur. Kalau auto-send diaktifkan, setiap beli Aqua botol,
> snack, ATK — semuanya ikut masuk ke layar koki. KDS jadi noise.
>
> Solusi ke depan: tambah flag `kirimKeKDS` per produk. Produk yang ditandai → otomatis
> dikirim ke dapur saat terjual. Produk ritel tidak terganggu. Ini ada di roadmap.

**Perbedaan:**

| | Pre-Produced | Made-to-Order |
|--|--|--|
| Stok sebelum jual? | Ada | Belum ada |
| Kirim ke KDS? | Tidak | Ya, via Integrasi POS |
| HPP dihitung dari? | Saat batch produksi | Saat konfirmasi selesai |

---

## SLIDE 6c — Fase 3: Waste Produksi

# Waste Dicatat, Kerugian Bisa Diukur

**Waste yang biasanya tidak tercatat:**
- Produk gagal saat produksi (gosong, bentuk tidak layak)
- Bahan kadaluarsa sebelum sempat dipakai
- Sisa produksi yang tidak terjual dan tidak bisa disimpan

**Di sistem:**
1. Staff input waste: pilih tipe (Produk Gagal / Bahan Kadaluarsa / Sisa Produksi)
2. Input qty, estimasi nilai kerugian
3. Supervisor approve atau reject laporan waste
4. Jika approved → stok berkurang + nilai waste masuk ke laporan
5. Bisa input batch sekaligus → tidak perlu input satu per satu jika waste banyak item

**Yang bisa dilihat dari laporan waste:**
- Total kerugian waste per periode
- Produk atau bahan mana yang paling sering jadi waste
- Tren waste → bisa jadi dasar penyesuaian volume produksi

Waste yang tidak dicatat = kerugian yang tidak kelihatan. Sistem membuatnya terlihat.

---

## SLIDE 7 — Fase 4: Penjualan di Kasir  ⟳ koreksi

# POS — Kasir Cukup Klik, Semua Tercatat

**Yang bisa dilakukan kasir:**
- Pilih produk dari grid → langsung masuk keranjang
- Scan barcode produk (jika ada scanner)
- Input ID santri → wallet terpotong otomatis
- Pilih modifier (ukuran, level, topping) untuk produk tertentu
- Terapkan promo/diskon yang aktif → dihitung otomatis
- Split payment: sebagian wallet, sebagian tunai
- Hold order → tangani pembeli lain → recall kembali
- Void transaksi dengan alasan (tercatat di log)

> ⚠️ **Demo — Metode Bayar:**
> - **Wallet/NFC:** Tap kartu diimulasikan melalui input NIM/ID santri. Hardware NFC reader fisik diintegrasikan fase berikutnya (Bobi). Alur sudah siap — tinggal pasang hardware.
> - **QRIS:** Adalah simulasi. Integrasi rekening nyata butuh Bobi. Saat offline: QRIS diblokir otomatis.

**Saat kasir klik Bayar:**
- Struk tercetak (atau digital)
- Stok produk berkurang real-time
- Data penjualan masuk ke laporan dan jurnal keuangan

**Tutup shift:**
- Kasir klik Z-Read → rekap penjualan shift
- Rekonsiliasi kas: uang fisik vs sistem → selisih tercatat
- Supervisor bisa lihat rekap dari panel

---

## SLIDE 7b — Mode Offline  ★ slide baru

# Internet Mati — Kantin Tetap Buka

> *Koneksi sering gangguan jam istirahat. Dengan Mode Offline, operasional tidak terganggu.*

| Metode Bayar | Status Offline | Keterangan |
|-------------|---------------|------------|
| Tunai | ✅ Bisa | Normal seperti biasa |
| Wallet / NFC | ✅ Bisa | Saldo dari cache lokal di perangkat |
| QRIS | ❌ Diblokir | Butuh server untuk verifikasi pembayaran |

**Cara kerja:**
1. Kasir aktifkan toggle **"Mode Offline"** di header POS → badge merah **⚡ OFFLINE** muncul
2. Transaksi Tunai dan Wallet berjalan normal — struk tetap tampil
3. Di Rekap Hari Ini: setiap transaksi offline ditandai badge **OFFLINE**
   - Oranye = belum disinkronkan ke jurnal
   - Hijau ✓ = sudah tersinkronkan
4. Internet kembali → kasir klik tombol **Sync Offline** (badge merah dengan angka pending)
   → jurnal akuntansi dibuat otomatis untuk semua transaksi offline yang belum tercatat

> Catatan: Saldo wallet dibaca dari data terakhir yang tersimpan di perangkat. Jika santri baru top-up saat kita offline, saldo terbaru baru terlihat setelah sync.

---

## SLIDE 8 — Fase 5: Konsinyasi  ⟳ koreksi

# Titipan Mitra — Bagi Hasil Tanpa Drama

**Apa itu konsinyasi di Unit Usaha?**
Mitra menitipkan produknya untuk dijual di outlet pesantren. Keuntungan dibagi berdasarkan persentase yang disepakati.

**Alur di sistem:**
1. Daftarkan mitra → nama, kontak, persentase bagi hasil
2. Daftarkan produk konsinyasi → produk mitra masuk ke sistem, tampil di POS seperti produk biasa
3. Penjualan berlangsung normal → kasir jual produk konsinyasi seperti biasa
4. Di akhir periode → buka RekonsModal per mitra
5. Hutang komisi ke mitra tercatat otomatis
6. Bayar komisi → catat pembayaran → hutang berkurang

> ⚠️ **Klarifikasi:** Komisi dihitung otomatis per transaksi penjualan (real-time terakumulasi).
> Yang terlihat di laporan konsinyasi mitra adalah total komisi yang sudah terakumulasi.
> **Rekonsiliasi dan pembayaran** dilakukan secara periodik saat Anda buka RekonsModal —
> bukan angka yang berubah setiap hari di layar kasir.

**Laporan konsinyasi:**
- Total penjualan per mitra
- Komisi yang sudah dibayar vs masih terutang
- Produk mitra mana yang paling laku
- Export CSV untuk rekap ke mitra

**Masalah yang diselesaikan:**
- Tidak ada lagi bug retur double — sistem blokir retur item yang sama diproses dua kali
- Bagi hasil dihitung sistem → tidak ada sengketa angka

---

## SLIDE 9 — Fase 6: Keuangan Otomatis  ⟳ ditulis ulang

# Semua Aktivitas Unit Usaha Langsung Masuk ke Keuangan

Yang terjadi di belakang layar — tanpa perlu input manual ke Finance:

| Aktivitas di Unit Usaha | Yang Otomatis Terjadi di Keuangan |
|------------------------|----------------------------------|
| Transaksi POS Tunai/QRIS selesai | Debit **1001** Kas Tunai → Kredit **4008** Pendapatan Unit Usaha |
| Transaksi POS Wallet selesai | Debit **2101** Dana Titipan → Kredit **4008** Pendapatan Unit Usaha |
| Penerimaan barang dari supplier | Hutang dagang tercatat di akun liabilitas |
| Pembayaran ke supplier | Hutang berkurang, kas keluar tercatat |
| Batch produksi selesai | Debit **5010** HPP Produksi → Kredit **1202** Persediaan Konsumsi |
| Waste produksi disetujui | Debit **5011** Kerugian Waste → Kredit **1202** Persediaan Konsumsi |

**Di mana bisa dilihat?**
Panel → Keuangan → Akuntansi → **Jurnal Otomatis**

Semua transaksi di atas tercatat dengan referensi sumbernya (nomor transaksi POS, nomor PO, nomor GRN, dll). Kepala Keuangan bisa audit kapan saja.

*"Jurnal usaha dan jurnal BMT harus dijurnal terpisah"* — masalah itu sudah selesai.

---

## SLIDE 9b — Jembatan Unit Usaha ↔ Finance  ★ slide baru

# Staf Unit Usaha Kerja → Bendahara Langsung Lihat

> *Tidak perlu kirim rekap. Tidak perlu input ulang. Tidak ada lag.*

**Yang terjadi dalam satu hari:**

```
08:00 — Batch 50 Roti Coklat selesai diproduksi
   → Jurnal: Debit 5010 HPP Rp160.000 | Kredit 1202 Persediaan

10:00 — Kasir terima 15 transaksi tunai total Rp450.000
   → Jurnal: Debit 1001 Kas Tunai | Kredit 4008 Pendapatan

12:00 — 3 transaksi wallet santri total Rp75.000
   → Jurnal: Debit 2101 Dana Titipan | Kredit 4008 Pendapatan

14:00 — Waste 2 roti gosong disetujui (nilai Rp6.400)
   → Jurnal: Debit 5011 Kerugian Waste | Kredit 1202 Persediaan
```

**Bendahara buka Finance → Jurnal Otomatis pukul 15:00:**

Semua 4 entri di atas sudah ada. Lengkap dengan nomor referensi, tanggal, dan nominal.
Laporan Laba Rugi sudah include: pendapatan POS + HPP + waste. Tidak ada yang perlu ditambah manual.

**Mode Offline:** Jurnal untuk transaksi offline akan muncul setelah kasir klik Sync Offline.

---

## SLIDE 10 — Fase 7: Laporan & Evaluasi

# Data Terkumpul Sepanjang Hari — Laporan Siap Kapan Saja

| Laporan | Isi | Filter Tersedia |
|---------|-----|----------------|
| Penjualan | Total transaksi, per outlet, drill-down per item | Periode, outlet, kasir |
| Margin | HPP vs harga jual per produk | Periode, kategori |
| Produk Terlaris | Ranking qty & nilai per produk | Periode, outlet |
| Waste | Qty & nilai waste per tipe | Periode, tipe waste |
| Konsinyasi | Penjualan mitra, komisi, status bayar | Periode, mitra |
| Pengadaan | PR/PO status, supplier performance, hutang aging | Periode, supplier |

Semua laporan:
- Bisa di-filter per periode (hari, minggu, bulan, custom)
- Bisa export CSV untuk kebutuhan eksternal
- Data real-time — tidak perlu tunggu akhir bulan

Untuk pimpinan: semua angka di atas otomatis masuk ke Executive Dashboard sebagai ringkasan lintas domain.

---

## SLIDE 11 — Ringkasan: Sebelum vs Sesudah

# Yang Berubah Setelah Sistem Berjalan

| Sebelum | Sesudah |
|---------|---------|
| Kasir pakai kalkulator + nota tulis tangan | POS digital — semua tercatat per transaksi |
| Stok ditebak atau cek fisik manual | Stok real-time, alert otomatis jika menipis |
| Resep tidak standar, HPP tidak diketahui | Resep terdokumentasi, HPP otomatis dari harga bahan |
| Produksi tidak tercatat, bahan baku "hilang" | Setiap batch produksi tercatat lengkap |
| Waste tidak dihitung, kerugian tidak kelihatan | Waste tercatat, disetujui supervisor, masuk laporan |
| Pengadaan tanpa PR/PO → tidak ada jejak | Alur PR → PO → Penerimaan → Hutang lengkap |
| Hutang supplier dicatat di buku, sering lupa | Hutang dagang aging otomatis |
| Konsinyasi dihitung manual, rentan konflik | Komisi dihitung per transaksi, laporan per mitra |
| Laporan Unit Usaha & Keuangan tidak sinkron | Jurnal otomatis → tidak ada input ganda |
| Internet mati → kantin berhenti | Mode Offline → Wallet + Tunai tetap jalan |

---

## SLIDE 12 — Penutup

# Satu Sistem untuk Seluruh Alur Unit Usaha

**Yang sudah berjalan hari ini:**
- POS kasir lengkap (offline-ready, split payment, wallet santri, barcode, NFC simulasi)
- Manajemen produksi: Bakery + FC/MTO + Waste
- Pengadaan: PR → PO → Penerimaan (partial) → Hutang → Bayar Supplier
- Konsinyasi: mitra, produk titipan, komisi per-transaksi, rekonsiliasi periodik
- KDS: antrian dapur digital, status masak, monitor kepala, laporan per jam
- Laporan: Penjualan, Margin, Waste, Konsinyasi, Terlaris, Pengadaan
- Integrasi otomatis ke modul Keuangan — tanpa input ganda

**Langkah selanjutnya:**
- Validasi alur bersama tim Unit Usaha — apakah sudah sesuai operasional?
- Identifikasi penyesuaian yang dibutuhkan (nama produk, kategori, outlet)
- Jadwalkan demo langsung di ruangan

---

---
# DEMO GUIDE — Slide 13–17
---

---

## SLIDE 13 — Panduan Demo: Alur & Urutan  ⟳ update

# Yang Akan Kita Demo

| # | Sesi | Yang Ditunjukkan |
|---|------|-----------------|
| 1 | Persiapan | Tambah bahan baku, buat resep, lihat HPP otomatis |
| 2 | Pengadaan | Buat PR → setujui PO → catat penerimaan → lihat hutang |
| 3 | Retur & Bayar Supplier | Retur barang ke supplier → bayar hutang dagang |
| 4 | Produksi Batch | Input produksi bakery pagi, lihat stok bertambah |
| 5 | Penjualan Ritel | Kasir jual produk pre-produced — cepat, tanpa KDS |
| 6 | Penjualan MTO | Kasir order → staff kirim via Integrasi POS → koki masak → selesai |
| 7 | KDS Sinkronisasi | Kirim semua order pending ke dapur sekaligus |
| 8 | KDS Monitor Kepala | View semua order, batalkan order, log aktivitas dapur |
| 9 | KDS Dashboard & Laporan | 6 KPI + grafik per jam + laporan harian + export CSV |
| 10 | KDS Konfigurasi | Setup stasiun, font, urutan, suara alert |
| 11 | Mode Offline | Aktifkan offline → transaksi Wallet + Tunai → Sync → jurnal masuk |
| 12 | Konsinyasi | Setup mitra, catat penjualan, rekon komisi |
| 13 | Pembayaran | Demo split payment, wallet santri, QRIS simulasi |
| 14 | Tutup Shift | Z-Read, rekonsiliasi kas, lihat rekap kasir |
| 15 | Commerce Dashboard | KPI ringkasan, stok alert banner, navigasi antar modul |
| 16 | Manajemen Produk | CRUD produk, modifier, bundling, favorit di grid POS |
| 17 | Promo & Diskon | Buat promo → aktif otomatis di POS saat checkout |
| 18 | Customer Management | Profil pelanggan + riwayat beli |
| 19 | Laporan Keuangan | Jurnal otomatis dari aktivitas hari ini di Finance panel |
| 20 | Laporan Evaluasi | Penjualan, margin, produk terlaris, waste |

---

## SLIDE 14a — Demo: POS Ritel (Produk Pre-Produced)

# Demo Kasir — Jual Produk yang Sudah Ada di Stok

**Skenario:** Nasi putih dan ayam goreng sudah diproduksi sejak pagi. Santri datang memesan.

**Persiapan sebelum demo:**
- Pastikan stok Nasi Putih dan Ayam Goreng > 0 di sistem
- Buka Panel → Commerce → POS → pilih outlet

**Langkah demo:**
1. Buka KasirPage → pilih outlet aktif
2. Klik produk dari grid: Nasi Putih, Ayam Goreng, Es Teh
3. Tunjukkan keranjang: item, qty, harga satuan, total otomatis
4. Santri bayar dengan wallet → ketik NIM → konfirmasi
5. Struk tampil → stok berkurang real-time

**Yang perlu diperlihatkan:**
- Tidak ada proses "kirim ke dapur" — karena produk sudah ada
- Wallet terpotong otomatis
- Stok produk berkurang langsung setelah transaksi

---

## SLIDE 14b — Demo: POS + KDS (Made-to-Order)  ⟳ koreksi

# Demo Kasir + Dapur — Pesanan Baru Diproses

**Skenario:** Santri pesan Ayam Geprek (pilih level pedas) dan Jus Alpukat.

**Persiapan:**
- Buka dua layar: KasirPage (kasir) dan TampilanKokiPage (dapur)
- Pastikan produk Ayam Geprek punya modifier "Level Pedas"

**Langkah demo:**
1. Kasir pilih Ayam Geprek → modal modifier muncul → pilih "Pedas Sedang"
2. Tambah Jus Alpukat → klik Bayar → **transaksi selesai di kasir**
3. (pindah ke KDS) Buka **KDS → Integrasi POS**
4. Tunjukkan tabel transaksi hari ini → baris tadi badge **"Belum Dikirim"** (kuning)
5. Klik tombol **"Kirim"** pada baris tersebut → badge berubah "Sudah di Dapur" (hijau)
6. (pindah ke Tampilan Koki) Kartu order muncul → koki klik **"Mulai Masak"** → COOKING
7. Koki selesai → klik **"Selesai"** → kartu berubah hijau (READY)

> ⚠️ **Catatan untuk demo:** Order tidak muncul otomatis di dapur saat kasir bayar.
> Harus buka KDS → Integrasi POS → klik Kirim dulu.
> Tunjukkan ini secara eksplisit — jangan lompat langsung ke Tampilan Koki.
> Kalau peserta tanya "kenapa manual?": jelaskan bahwa tidak semua transaksi perlu ke dapur
> (Aqua botol, snack ritel, dll). Solusinya flag `kirimKeKDS` per produk — ada di roadmap.

**Yang perlu diperlihatkan:**
- Langkah Kirim di IntegrasiPOS adalah aksi manual yang disengaja
- Modifier tampil jelas di kartu koki
- Jika order >15 menit belum selesai → kartu berubah merah (alert otomatis)

---

## SLIDE 14c — Demo: KDS "Kirim Semua ke Dapur"

# Sinkronisasi Massal POS ke KDS — Satu Tombol

**Apa ini?**
Fitur untuk memastikan semua transaksi POS yang belum dikirim sudah masuk ke antrian dapur — sekaligus, tanpa harus kirim satu per satu.

**Kapan dipakai:**

| Situasi | Kenapa Perlu |
|---------|-------------|
| KDS baru dibuka di awal shift | Order yang masuk sebelum dapur buka belum tersinkron |
| Layar KDS sempat mati atau reload | Order selama KDS offline belum muncul di dapur |
| Ada order "hilang" di dapur | Kasir sudah terima bayar, koki tidak melihat pesanannya |
| Mau pastikan tidak ada yang terlewat | Cek ulang sebelum tutup shift |

**Di mana:** Panel → KDS → Integrasi POS

**Langkah demo:**
1. Buka Panel → KDS → Integrasi POS
2. Tunjukkan tabel transaksi hari ini → kolom Status KDS
3. Beberapa baris tampil badge **"Belum Terkirim"**
4. Klik **"Kirim Semua ke Dapur"**
5. Semua baris berubah → "Sudah Dikirim"
6. Buka TampilanKokiPage → kartu order yang tadi hilang sekarang muncul

**Yang perlu diperlihatkan:**
- Idempoten — tombol bisa diklik berkali-kali, order tidak muncul dua kali di dapur

---

## SLIDE 14d — Demo: KDS Monitor Kepala

# Demo KDS Monitor Kepala — Supervisor Pantau Dapur

**Skenario:** Supervisor mau lihat semua order yang sedang berjalan dan batalkan satu yang keliru.

**Di mana:** Panel → KDS → Antrian → Monitor Kepala

**Langkah demo:**
1. Buka MonitorKepalaPage → lihat 4 KPI cards: Order Aktif, Sedang Dimasak, Siap Diambil, Selesai Hari Ini
2. Tunjukkan tabel semua order hari ini — kolom: nomor antrian, item, status, waktu masuk, durasi
3. Order yang sudah >15 menit dan belum selesai → baris merah
4. Klik tombol **"Batalkan"** pada satu order → modal muncul → isi alasan → konfirmasi
5. Order hilang dari antrian aktif, status berubah DIBATALKAN
6. Tunjukkan log aktivitas di bawah tabel — semua aksi koki tercatat per menit

**Yang perlu diperlihatkan:**
- Supervisor bisa monitor tanpa ganggu kasir atau koki
- Pembatalan selalu butuh alasan — tidak bisa batalkan tanpa isi keterangan

---

## SLIDE 14e — Demo: KDS Dashboard Harian & Laporan Harian

# Demo KDS Laporan — Evaluasi Performa Dapur

**Skenario:** Kepala unit usaha mau lihat performa dapur hari ini dan export ke CSV.

**Bagian 1 — Dashboard Harian:** Panel → KDS → Laporan → Dashboard Harian

1. Tunjukkan 6 KPI cards: Total Order, Selesai, Dibatalkan, Rata-rata Waktu Masak, Waktu Tercepat, Waktu Terlama
2. Tunjukkan grafik bar per jam (06:00–21:00) → terlihat jam sibuk
3. Tunjukkan tabel Top 5 Produk — produk paling sering keluar dari dapur hari ini
4. Tunjukkan status stasiun realtime: Produksi vs Packing

**Bagian 2 — Laporan Harian:** Panel → KDS → Laporan → Laporan Harian

1. Filter tanggal → pilih hari ini
2. Tunjukkan 4 summary cards: Total, Selesai, Dibatalkan, Avg Waktu
3. Klik baris order → modal detail muncul: item per baris + status masing-masing
4. Tunjukkan rekap produk di bawah tabel
5. Klik **"Export CSV"** → file terunduh

---

## SLIDE 14f — Demo: KDS Konfigurasi

# Demo KDS Konfigurasi — Setup Stasiun & Tampilan Dapur

**Skenario:** Admin mau tambah stasiun dapur baru (Packaging) dan atur suara alert aktif.

**Di mana:** Panel → KDS → Konfigurasi

**Langkah demo:**
1. Tunjukkan tabel stasiun aktif: Produksi + Packing
2. Klik **"Tambah Stasiun"** → isi nama "Packaging", pilih outlet → simpan → muncul di tabel
3. Tunjukkan form **Tampilan Dapur:**
   - Ukuran font: Besar / Sedang / Kecil → pilih Besar
   - Urutan order: FIFO (terlama duluan) → default
   - Suara alert: aktif → toggle
4. Simpan → klik **"Simulasi Order Baru"** → kartu order muncul di preview dengan font besar
5. Tunjukkan: jika ada order >15 menit → suara berbunyi 2× (simulasi via tombol)

**Yang perlu diperlihatkan:**
- Konfigurasi berlaku per outlet — outlet berbeda bisa punya setting berbeda
- Suara: 1× untuk order baru, 2× untuk order yang sudah menunggu >15 menit

---

## SLIDE 15 — Demo: Pengadaan

# Demo Pengadaan — Dari PR sampai Stok Bertambah

**Skenario:** Stok tepung terigu menipis. Staff buat permintaan pembelian.

**Persiapan:** Buka Panel → Procurement

**Langkah demo:**

1. **Buat PR** → Procurement → Purchase Request → tombol Buat PR
   - Isi: item (Tepung Terigu), qty, estimasi harga, supplier
   - Submit → status: Menunggu Persetujuan

2. **Setujui PR** → klik Setujui → status: Disetujui
   - Tunjukkan: tombol "Buat PO dari PR ini" muncul

3. **Buat PO** → klik Buat PO → form auto-fill dari PR
   - Submit → status: Menunggu Approval
   - Approval Manajer Produksi → status: Dikirim

4. **Catat Penerimaan** → Procurement → Penerimaan → pilih PO
   - Input qty yang datang (bisa partial)
   - Konfirmasi → stok bahan baku bertambah otomatis

5. **Lihat Hutang Dagang** → Procurement → Hutang Dagang
   - Tunjukkan hutang baru ke supplier dengan aging otomatis

---

## SLIDE 15b — Demo: Retur & Pembayaran Supplier

# Demo Procurement Lanjutan — Retur dan Bayar Hutang

**Skenario A — Retur:** Barang yang diterima ternyata ada yang rusak. Staff mau kembalikan ke supplier.

**Di mana:** Panel → Procurement → Retur Supplier

1. Klik **"Buat Retur"** → pilih penerimaan barang yang jadi referensi
2. Pilih item yang di-retur → isi qty retur + alasan
3. Konfirmasi → stok bahan baku berkurang otomatis sesuai qty retur
4. Hutang ke supplier ikut berkurang sebesar nilai barang yang diretur
5. Tunjukkan: status retur tercatat di daftar retur

---

**Skenario B — Bayar Hutang:** Jatuh tempo hutang ke supplier sudah dekat. Bendahara mau bayar.

**Di mana:** Panel → Procurement → Pembayaran Supplier

1. Buka halaman → tunjukkan daftar supplier yang punya hutang aktif
2. Pilih supplier → tunjukkan daftar hutang: nomor GRN, tanggal, nominal, sisa
3. Alokasikan pembayaran per hutang → isi nominal yang dibayar
4. Konfirmasi → sisa hutang berkurang, status hutang update (LUNAS jika penuh)
5. Tunjukkan di Hutang Dagang → aging badge berubah sesuai sisa

---

## SLIDE 16 — Demo: Laporan

# Demo Laporan — Data Real dari Demo Tadi

Setelah semua demo sebelumnya selesai, buka laporan:

**Laporan Penjualan**
- Panel → Commerce → Laporan → Penjualan
- Filter hari ini → lihat semua transaksi yang baru saja dilakukan
- Klik baris → drill-down detail per item dalam transaksi

**Laporan Margin**
- Panel → Commerce → Laporan → Margin
- Lihat HPP vs harga jual produk yang dijual tadi
- Margin per produk dalam persentase

**Produk Terlaris**
- Panel → Commerce → Laporan → Produk Terlaris
- Ranking produk berdasarkan qty dan nilai penjualan

**Jurnal Otomatis (Keuangan)**
- Panel → Keuangan → Akuntansi → Jurnal Otomatis
- Tunjukkan: semua transaksi POS tadi sudah masuk sebagai jurnal
- Referensi sumber: nomor transaksi POS tercantum
- Tunjukkan filter tipe "Penjualan POS" — hanya tampilkan jurnal dari POS

---

## SLIDE 17 — Demo: Tutup Shift & Rekonsiliasi

# Demo Tutup Shift — Kasir Selesai, Sistem Rekap

**Skenario:** Shift kasir selesai. Kasir mau tutup shift dan rekap hasil hari ini.

**Langkah demo:**

1. **X-Read** → Panel → Commerce → POS → tombol X-Read
   - Rekap transaksi shift saat ini tanpa menutup shift
   - Tunjukkan: total penjualan, total per metode bayar, void count

2. **Rekonsiliasi Kas** → Z-Read → input kas fisik yang ada di laci
   - Sistem hitung: kas yang seharusnya ada (tunai masuk - void) vs kas fisik
   - Selisih tercatat — tidak bisa dihapus

3. **Tutup Shift** → konfirmasi → shift tertutup
   - Data penjualan shift tersimpan permanen
   - Supervisor bisa lihat rekap shift dari mana saja

**Yang perlu diperlihatkan:**
- Kasir tidak bisa manipulasi angka setelah shift ditutup
- Selisih kas selalu tercatat dan bisa diaudit

Selesai. Total demo: alur lengkap dari pengadaan bahan baku sampai rekonsiliasi kas.

---

## SLIDE 18 — Demo: Commerce Dashboard

# Demo Commerce Dashboard — Ringkasan Semua Aktivitas

**Di mana:** Panel → Commerce → Dashboard

**Langkah demo:**
1. Buka Commerce Dashboard → tunjukkan KPI cards: omzet hari ini, jumlah transaksi, produk terjual
2. Tunjukkan **banner stok alert** — produk yang stoknya di bawah minimum ditampilkan merah
3. Klik banner stok alert → langsung navigasi ke halaman inventori produk tersebut
4. Tunjukkan grafik penjualan per hari / per outlet
5. Tunjukkan ringkasan: outlet mana yang omzetnya tertinggi hari ini

**Yang perlu diperlihatkan:**
- Dashboard adalah titik masuk — dari sini bisa langsung klik ke modul manapun
- Stok alert muncul otomatis tanpa perlu cek manual

---

## SLIDE 19 — Demo: Manajemen Produk

# Demo Manajemen Produk — Setup Katalog Sekali, Pakai Selamanya

**Di mana:** Panel → Commerce → Produk

**Bagian 1 — Tambah Produk Baru:**
1. Klik **"Tambah Produk"** → isi nama, kategori, harga jual, stok awal, barcode (opsional)
2. Flag produk: Ritel / Konsinyasi / Produksi Sendiri
3. Toggle **"Aktif"** → produk langsung muncul di grid POS

**Bagian 2 — Modifier:**
1. Pilih produk Ayam Geprek → buka detail → tab Modifier
2. Tunjukkan modifier "Level Pedas" sudah ada: Tidak Pedas / Sedang / Extra
3. Tambah modifier baru: "Ukuran Porsi" → opsi Biasa / Jumbo
4. Simpan → buka KasirPage → klik Ayam Geprek → modal modifier muncul dengan dua grup pilihan

**Bagian 3 — Bundling:**
1. Panel → Commerce → Produk → tab Bundling
2. Klik **"Buat Paket"** → nama paket, pilih produk yang masuk paket, harga paket (lebih murah dari satuan)
3. Simpan → di KasirPage ada seksi "Paket Bundling" di bawah grid produk

**Bagian 4 — Favorit:**
1. Di grid POS → klik ikon bintang di pojok kartu produk → produk masuk seksi Favorit
2. Favorit tampil di bagian atas grid — kasir tidak perlu scroll untuk produk sering dijual

---

## SLIDE 20 — Demo: Promo & Diskon

# Demo Promo — Setup Promo, Kasir Tinggal Jual

**Di mana:** Panel → Commerce → Promo & Diskon

**Langkah demo:**
1. Klik **"Buat Promo"** → isi nama promo, tipe (nominal Rp / persen %), nilai diskon
2. Set tanggal aktif: mulai dan berakhir → atau centang "Aktif terus"
3. Simpan → promo masuk daftar dengan badge AKTIF

**Di POS saat checkout:**
1. Buka KasirPage → tambahkan produk ke keranjang
2. Tunjukkan seksi "Promo" di panel order → promo aktif muncul otomatis
3. Pilih promo → diskon terhitung otomatis, total berkurang
4. Tunjukkan: maksimal 2 promo bisa diterapkan sekaligus
5. Coba tambah promo ke-3 → sistem blokir dengan keterangan

**Yang perlu diperlihatkan:**
- Kasir tidak perlu hitung manual — sistem yang hitung
- Promo kedaluwarsa otomatis setelah tanggal berakhir tanpa perlu dimatikan manual

---

## SLIDE 21 — Demo: Customer Management

# Demo Customer Management — Kenali Pelanggan Setia

**Di mana:** Panel → Commerce → Pelanggan

**Langkah demo:**
1. Buka halaman → tunjukkan daftar pelanggan terdaftar (nama, total transaksi, kunjungan terakhir)
2. Klik salah satu pelanggan → buka profil detail
3. Tunjukkan riwayat beli: tanggal, outlet, total, item yang dibeli
4. Tunjukkan statistik: total belanja sepanjang waktu, rata-rata per transaksi, produk favorit pelanggan

**Konteks untuk peserta:**
- Data ini terakumulasi otomatis setiap kali santri bayar dengan wallet (NIM tercatat)
- Berguna untuk memutuskan stok: produk apa yang paling banyak diminta pelanggan loyal

---

*Deck C v2 — April 2026*
*Koreksi: NFC simulasi via NIM · QRIS label simulasi · MTO/KDS alur manual bukan otomatis · Konsinyasi komisi per-transaksi · Keuangan Otomatis updated Q2*
*Tambahan: Slide 7b Mode Offline · Slide 9b Jembatan Unit Usaha ↔ Finance*
