# Workshop 1 — Unit Usaha
> 24 skenario · 8 cluster · Durasi: 2.5–3 jam
> 🎬 Demo fasilitator · 🖥️ Latihan mandiri · 💬 Q&A saja

---

## SLIDE 1 — Cover

# Pesantren OS
## Workshop Unit Usaha
**Kantin · Produksi · Pengadaan · Konsinyasi**

*Pesantren Madinatunnajah — April 2026*

---

## SLIDE 2 — Agenda

# Agenda Hari Ini

1. Masalah yang kita ceritakan waktu itu
2. Solusi yang sudah tersedia
3. Demo & coba sendiri — 24 skenario
4. Tanya jawab

> 🎬 Fasilitator yang demo · 🖥️ Giliran kalian coba · 💬 Dibahas verbal

---

## SLIDE 3 — Cluster A (Header)

# Cluster A — Transaksi POS
*Skenario 1–5*

---

## SLIDE 4 — Alur Keseluruhan: Transaksi POS

# Alur Transaksi POS

```
Kasir buka sistem
        ↓
Pilih outlet & mode (Kantin / Mart)
        ↓
Pilih produk → scan barcode atau ketik nama
        ↓
Promo aktif? → diskon teraplikasi otomatis
        ↓
Pilih metode bayar
   ├── Wallet → input ID/tap NFC → saldo terpotong
   ├── Tunai  → input nominal → kembalian dihitung
   ├── QRIS   → santri scan
   └── Split  → kombinasi wallet + tunai
        ↓
Konfirmasi → struk tampil
        ↓
Stok produk berkurang otomatis
        ↓
Transaksi masuk laporan shift hari ini
```

---

## SLIDE 5 — Skenario 1

### Santri Beli dengan Wallet / Tap Kartu NFC
🎬 Tier 1 · Aktor: Kasir

> *"Kartu jajan anak-anak selama ini hanya untuk transaksi jajan saja"* — Ustaz Mansur

| Cara Lama | Cara Baru |
|-----------|-----------|
| Bayar tunai, kembalian sering salah | Tap kartu / input ID → saldo potong otomatis |
| Tidak ada catatan per santri | Semua tercatat per santri |

**Flow:** Pilih outlet → scan produk → tap kartu / input ID santri → nama + saldo muncul → konfirmasi → struk

---

## SLIDE 6 — Skenario 2

### Split Payment: Wallet + Tunai
🎬 Tier 1 · Aktor: Kasir

> *Saldo wallet tidak cukup tapi santri tetap mau beli*

| Cara Lama | Cara Baru |
|-----------|-----------|
| Kasir bingung — tolak atau terima tunai yang tidak tercatat? | Split Payment resmi, kedua sumber tercatat |

**Flow:** Total Rp15.000, saldo Rp8.000 → Split Payment → Rp8.000 wallet + Rp7.000 tunai → keduanya tercatat di laporan shift

---

## SLIDE 7 — Skenario 3

### Transaksi dengan Promo Aktif
🖥️ Tier 1 · Aktor: Kasir

> *Selama ini promo dihitung manual → sering salah, pelanggan komplain*

| Cara Lama | Cara Baru |
|-----------|-----------|
| Kasir hitung diskon manual, sering salah | Promo terdeteksi otomatis, diskon langsung di struk |

**Flow:** Scan produk promo → sistem deteksi promo aktif → diskon teraplikasi → laporan catat nilai diskon terpisah

---

## SLIDE 8 — Skenario 4

### Input Manual saat Scanner Lambat/Gangguan
🖥️ Tier 1 · Aktor: Kasir

> *"Scan itu suka lambat atau suka gangguan"* — Staf BUK

| Cara Lama | Cara Baru |
|-----------|-----------|
| Scanner mati → transaksi macet | Ketik nama produk → fallback manual selalu tersedia |

**Flow:** Scanner tidak respons → ketik nama produk → produk muncul → pilih → lanjut normal

---

## SLIDE 9 — Skenario 5

### Hold Transaksi & Lanjutkan Nanti
💬 Tier 2 · Aktor: Kasir

> *Antrian panjang jam istirahat — kasir tidak bisa melayani dua orang sekaligus*

**Flow:** Antrian menumpuk → Hold → layani pelanggan berikutnya → pelanggan pertama kembali → Recall → lanjutkan

---

## SLIDE 10 — Cluster B (Header)

# Cluster B — Buka & Tutup Shift
*Skenario 6–7*

---

## SLIDE 11 — Alur Keseluruhan: Shift Kasir

# Alur Shift Kasir

```
Kasir datang pagi
        ↓
Login → pilih outlet
        ↓
Input saldo awal kas (hitung uang fisik)
        ↓
Shift aktif — semua transaksi masuk shift ini
        ↓
[Transaksi berjalan sepanjang hari]
        ↓
Tengah shift: X-Read (cek sementara, shift tidak tutup)
        ↓
Akhir shift: hitung kas fisik di laci
        ↓
Input jumlah fisik ke sistem
        ↓
Sistem bandingkan: kas sistem vs kas fisik
   ├── Sama  → Z-Read bersih
   └── Beda  → selisih diflag, kasir input keterangan
        ↓
Konfirmasi tutup shift → Z-Read final tersimpan
        ↓
Data otomatis masuk laporan keuangan
```

---

## SLIDE 12 — Skenario 6

### Buka Shift Pagi
🎬 Tier 1 · Aktor: Kasir / Manajer Toko

> *Tidak ada pencatatan kas awal → rekonsiliasi akhir hari tidak bisa akurat*

| Cara Lama | Cara Baru |
|-----------|-----------|
| Langsung buka kasir tanpa catat modal awal | Input saldo awal → baseline tercatat → selisih terdeteksi |

**Flow:** Login → pilih outlet → input modal awal → shift mulai + siapa + jam berapa tercatat

---

## SLIDE 13 — Skenario 7

### Tutup Shift & Rekonsiliasi Kas (Z-Read)
🎬 Tier 1 · Aktor: Kasir + Manajer Toko

> *"Laporan keuangan outlet ada yang jarang solid angkanya karena ada selisih"* — Staf BUK

| Cara Lama | Cara Baru |
|-----------|-----------|
| Hitung manual → catat di kertas → kirim ke BMT → sering beda | Sistem hitung, BMT langsung dapat data real-time |

**Flow:** X-Read dulu → hitung fisik → input ke sistem → sistem flag selisih → konfirmasi tutup → Z-Read tersimpan

---

## SLIDE 14 — Cluster C (Header)

# Cluster C — Produk Olahan & HPP
*Skenario 8–10*

---

## SLIDE 15 — Alur Keseluruhan: Produksi

# Alur Produksi Olahan

```
Daftarkan bahan baku
(nama, satuan, harga beli per unit)
        ↓
Buat resep produk
(komponen bahan + gramasi per unit produk)
        ↓
Sistem hitung HPP otomatis
HPP = Σ (gramasi × harga bahan)
        ↓
Bandingkan HPP vs harga jual → margin terlihat
        ↓
Jalankan batch produksi
(pilih resep → set jumlah yang diproduksi)
        ↓
Sistem validasi: stok bahan cukup?
   ├── Tidak → warning, buat PR dulu
   └── Ya    → konfirmasi produksi
        ↓
Operasi atomik:
  Bahan baku berkurang × jumlah produksi
  Produk jadi bertambah ke stok outlet
        ↓
Ada waste? → catat waste (approval supervisor)
        ↓
Laporan laba kotor diperbarui
```

---

## SLIDE 16 — Skenario 8

### Setup Produk Olahan: Resep + Komponen + HPP
🎬 Tier 1 · Aktor: Manajer Produksi

> *"Kita enggak tahu untungnya berapa. Harga dasar kita tulis sama dengan harga jual"* — Staf BUK
> *"Penginnya ada komponennya: tepung sekian, gula sekian"* — Ustazah Hafado

| Cara Lama | Cara Baru |
|-----------|-----------|
| Harga dasar = harga jual, tidak tahu margin | HPP otomatis dari komponen → margin transparan |

**Flow:** Resep Produksi → Tambah Resep → pilih produk → input komponen (Ayam 200g, Tepung 50g...) → HPP otomatis → bandingkan harga jual → margin terlihat

---

## SLIDE 17 — Skenario 9

### Batch Produksi → Bahan Baku Berkurang Otomatis
🎬 Tier 1 · Aktor: Manajer Produksi

> *"Tembak-tembakan. Ngarang jadinya. Tidak tahu berapa tepungnya terpakai"* — Staf BUK

| Cara Lama | Cara Baru |
|-----------|-----------|
| Beli tepung tanpa tahu kebutuhan, sering lebih/kurang | Sistem hitung kebutuhan × jumlah produksi otomatis |

**Flow:** Pilih resep → set jumlah (50 buah) → sistem hitung bahan otomatis → validasi stok → konfirmasi → bahan berkurang + stok produk bertambah

---

## SLIDE 18 — Skenario 10

### Catat Waste Produksi
🖥️ Tier 1 · Aktor: Manajer Produksi

> *Stok tidak pernah akurat karena produk rusak/expired tidak tercatat*

**Flow:** Input waste → pilih jenis (produk gagal / bahan kadaluarsa) → isi jumlah + penyebab → approval supervisor → stok dikoreksi → masuk laporan laba kotor

---

## SLIDE 19 — Cluster D (Header)

# Cluster D — Stok & Pengadaan
*Skenario 11–13*

---

## SLIDE 20 — Alur Keseluruhan: Pengadaan

# Alur Pengadaan End-to-End

```
Stok bahan baku / produk mendekati minimum
        ↓
Alert otomatis di dashboard
        ↓
Staf buat Purchase Request (PR)
(nama barang, jumlah, supplier, urgensi)
        ↓
Kepala Unit Usaha review PR
   ├── Tolak → PR ditolak + alasan
   └── Setuju → lanjut ke PO
        ↓
Buat Purchase Order dari PR
(data auto-fill, edit harga & jumlah jika perlu)
        ↓
PO dikirim ke supplier
        ↓
Barang tiba di gudang
        ↓
Input Penerimaan Barang
(cocokkan dengan PO, isi jumlah aktual)
        ↓
Stok naik otomatis
Hutang ke supplier tercatat otomatis
        ↓
Ada masalah? → Retur Supplier
(stok berkurang kembali, hutang berkurang)
        ↓
Kepala Keuangan bayar hutang
(saldo hutang berkurang)
```

---

## SLIDE 21 — Skenario 11

### Alert Stok Menipis → Buat Purchase Request
🖥️ Tier 1 · Aktor: Staf Inventori

> *Stok tepung habis baru ketahuan pas produksi mau jalan*

| Cara Lama | Cara Baru |
|-----------|-----------|
| Ketahuan habis pas butuh → produksi berhenti | Alert otomatis 2-3 hari sebelum habis |

**Flow:** Dashboard alert: Tepung di bawah minimum → klik → detail stok vs minimum → buat PR → pilih supplier → submit ke atasan

---

## SLIDE 22 — Skenario 12

### Alur Pengadaan End-to-End: PR → PO → Terima Barang
🎬 Tier 1 · Aktor: Staf Inventori → Kepala Unit Usaha

> *"Nota itu kita foto, kita simpan, lalu masukkan manual"* — Staf BUK

| Cara Lama | Cara Baru |
|-----------|-----------|
| Nota difoto → diketik ulang → stok & hutang tidak sinkron | Satu alur, semua domain update otomatis |

**Flow:** PR disetujui → convert ke PO (auto-fill) → kirim ke supplier → barang datang → penerimaan → stok naik + hutang tercatat → BMT tahu otomatis

---

## SLIDE 23 — Skenario 13

### Retur Barang ke Supplier
💬 Tier 2 · Aktor: Staf Inventori

> *Retur tidak tercatat → hutang ke supplier salah hitung → selisih saat pembayaran*

**Flow:** Buka penerimaan bermasalah → buat retur → pilih item + alasan → stok berkurang + hutang berkurang → sistem blokir retur dua kali untuk item yang sama

---

## SLIDE 24 — Cluster E (Header)

# Cluster E — Konsinyasi
*Skenario 14–15*

---

## SLIDE 25 — Alur Keseluruhan: Konsinyasi

# Alur Konsinyasi

```
Daftarkan mitra konsinyasi
(nama, kontak, % bagi hasil)
        ↓
Input produk titipan mitra
(nama produk, harga jual, stok awal)
        ↓
Produk muncul otomatis di POS kasir
        ↓
[Transaksi berjalan — santri beli produk titipan]
        ↓
Sistem catat setiap penjualan ke laporan mitra ini
        ↓
Akhir periode:
Rekap konsinyasi → stok masuk / terjual / sisa / komisi
        ↓
Klik Selesaikan → komisi dihitung otomatis
(tidak bisa dihitung dua kali)
        ↓
Hutang komisi ke mitra tercatat
        ↓
BMT proses pembayaran komisi ke mitra
```

---

## SLIDE 26 — Skenario 14

### Setup Produk Titipan Mitra Baru
🖥️ Tier 2 · Aktor: Manajer Toko

> *"Kalau nitipnya 15 tapi retur uangnya bisa lebih. Harus kembalikan ke BMT"* — Staf BUK

**Flow:** Buat mitra baru (nama, % bagi hasil) → daftarkan produk titipan → produk langsung muncul di POS → penjualan tercatat otomatis ke laporan konsinyasi mitra

---

## SLIDE 27 — Skenario 15

### Tutup Konsinyasi + Hitung Komisi Otomatis
🎬 Tier 1 · Aktor: Manajer Toko + BMT

> *"Ada rekap dua kali dobel. Harusnya Rp1,5 juta tapi totalnya lebih Rp230.000"* — Staf BUK

| Cara Lama | Cara Baru |
|-----------|-----------|
| Retur bisa terhitung dua kali → BMT rugi | Validasi atomik — setiap retur hanya bisa diproses sekali |

**Flow:** Akhir periode → laporan konsinyasi mitra → stok masuk/terjual/sisa/komisi → selesaikan → komisi otomatis → hutang komisi tercatat → BMT bayar

---

## SLIDE 28 — Cluster F (Header)

# Cluster F — Outlet & Multi-Outlet
*Skenario 16–17*

---

## SLIDE 29 — Alur Keseluruhan: Multi-Outlet

# Alur Multi-Outlet

```
Buat outlet
(nama, tipe: Kantin / Mart / Bazar, lokasi)
        ↓
Assign produk yang dijual di outlet ini
Assign kasir yang bertugas
        ↓
Operasional berjalan per outlet
(transaksi, shift, stok masing-masing)
        ↓
Monitor stok per outlet
(nilai kekayaan = jumlah × harga beli)
        ↓
Akhir hari: rekonsiliasi kas per outlet
        ↓
Laporan per outlet tersedia terpisah
        ↓
Komparasi multi-outlet dari satu halaman
(BMT tidak perlu terima laporan terpisah)
```

---

## SLIDE 30 — Skenario 16

### Buat Outlet Bazar/Market Day Sementara
💬 Tier 2 · Aktor: Manajer / Admin BUK

> *"Penginnya setiap transaksi sesuai dengan momennya, tidak menggunakan rekening lain"* — Staf BUK

**Flow:** Buat outlet "Bazar OSMN April 2026" → assign produk + kasir → semua transaksi masuk outlet ini → selesai → tutup outlet → laporan bazar bersih terpisah

---

## SLIDE 31 — Skenario 17

### Cek Nilai Kekayaan Stok Outlet
🖥️ Tier 1 · Aktor: Manajer Toko

> *"Angkanya enggak sesuai. Ke mana itu uangnya kok enggak ada?"* — Staf BUK

| Cara Lama | Cara Baru |
|-----------|-----------|
| Selisih misterius tidak bisa ditelusuri | Setiap perubahan stok ada log, bisa di-trace |

**Flow:** Monitoring stok → jumlah × harga beli = nilai kekayaan → ada selisih → flag → investigasi dari log mutasi

---

## SLIDE 32 — Cluster G (Header)

# Cluster G — Laporan & Dashboard
*Skenario 18–20*

---

## SLIDE 33 — Alur Keseluruhan: Laporan

# Alur Laporan Unit Usaha

```
Transaksi berjalan sepanjang hari
(POS, produksi, pengadaan, konsinyasi)
        ↓
Dashboard real-time terupdate otomatis
(omset hari ini, outlet terlaris, produk terlaris)
        ↓
Alert aktif:
  ├── Stok di bawah minimum
  └── Hutang dagang jatuh tempo
        ↓
Laporan Laba Kotor per produk
(harga jual − HPP = margin per produk)
        ↓
Laporan per outlet
(bandingkan omset, transaksi, stok tiap outlet)
        ↓
Komparasi multi-outlet
(BMT rekonsiliasi semua outlet dari satu halaman)
        ↓
Export CSV / Excel untuk laporan ke pimpinan
```

---

## SLIDE 34 — Skenario 18

### Kepala Unit Usaha Cek Dashboard Performa Harian
🖥️ Tier 1 · Aktor: Kepala Unit Usaha

> *Selama ini harus kumpulkan laporan dari kasir, staf gudang, produksi — manual semua*

**Di dashboard:** Omset hari ini · outlet paling ramai · produk terlaris · alert stok kritis · hutang jatuh tempo — tidak perlu tanya ke siapapun

---

## SLIDE 35 — Skenario 19

### Laporan Laba Kotor per Produk
🎬 Tier 1 · Aktor: Kepala Unit Usaha

> *"Kita enggak tahu untungnya berapa"* — Staf BUK *(masalah paling sering disebut)*

| Cara Lama | Cara Baru |
|-----------|-----------|
| Tidak tahu untung/rugi per produk | Margin transparan, berbasis data real |

**Flow:** Laporan → periode bulan ini → harga jual vs HPP per produk → sort dari margin terbesar → identifikasi produk margin negatif → keputusan: naikkan harga atau stop

---

## SLIDE 36 — Skenario 20

### Laporan Penjualan Multi-Outlet Komparasi
💬 Tier 2 · Aktor: Kepala Unit Usaha + BMT

> *"Kalau semakin banyak outlet nantinya akan merepotkan pihak BMT"* — Staf BUK

**Flow:** Laporan → pilih semua outlet → komparasi: kantin putra/putri/mart/bazar → BMT rekonsiliasi dari satu halaman → tidak perlu laporan terpisah per outlet

---

## SLIDE 37 — Cluster H (Header)

# Cluster H — KDS: Dapur Terhubung ke Kasir
*Skenario 21–24 · Aktor: Kasir · Koki · Kepala Dapur*

---

## SLIDE 38 — Alur Keseluruhan: KDS

# Alur Kitchen Display System

```
LANGKAH 1 — Kasir selesaikan transaksi di POS seperti biasa
(tidak ada tombol "Kirim ke Dapur" di POS)
        ↓
LANGKAH 2 — Staff buka KDS → Integrasi POS (halaman terpisah)
        ↓
Tampil tabel: transaksi POS hari ini di outlet
   ├── Badge "Belum Dikirim" (kuning) → tombol "Kirim" tersedia
   └── Badge "Sudah di Dapur" (hijau) → tidak bisa dikirim ulang (idempoten)
        ↓
Kirim per baris (satu per satu) ATAU
klik "Kirim Semua yang Belum (N)" → bulk kirim sekaligus
        ↓
Order masuk antrian KDS dapur
        ↓
Koki lihat antrian di Tampilan Koki (auto-refresh 10 detik):
   ├── PENDING  → kartu kuning, tombol "Mulai Masak"
   ├── COOKING  → kartu biru, tombol "Selesai Masak"
   └── READY    → kartu hijau, tombol "Diambil ✓"
        ↓
Koki klik "Mulai Masak" → status COOKING
   └── Lebih dari 15 menit → ring merah di kartu (highlight prioritas)
        ↓
Koki klik "Selesai Masak" → status READY
        ↓
Kasir ambil & serahkan ke pelanggan → klik "Diambil ✓" → COMPLETED
        ↓
Order selesai → masuk laporan harian KDS
        ↓
Kepala dapur pantau dari Monitor Kepala (auto-refresh 10 detik):
   ├── 4 KPI: Total Hari Ini / Aktif / Selesai / Dibatalkan
   ├── Tabel semua order hari ini + durasi berjalan
   │       └── Durasi >15 mnt → teks merah bold
   │       └── Durasi >8 mnt → teks oranye
   ├── Hanya PENDING/COOKING yang bisa dibatalkan (modal alasan wajib)
   └── Log Aktivitas real-time di bawah tabel
```

---

## SLIDE 39 — Skenario 21

### Kirim Pesanan POS ke Dapur via Integrasi POS
🎬 Tier 1 · Aktor: Staff / Kepala Dapur

> *Selama ini koki tahu pesanan dari teriakan kasir atau bon kertas — kalau ramai jam istirahat, pasti ada yang terlewat*

| Cara Lama | Cara Baru |
|-----------|-----------|
| Kasir teriak ke dapur / kirim bon kertas | Transaksi POS dikirim ke antrian dapur secara digital |
| Bon hilang / tertukar → pesanan tidak dibuat | Idempoten — setiap transaksi hanya bisa dikirim sekali, tidak ada duplikat |

**Flow:** KDS → Integrasi POS → tampil tabel transaksi POS hari ini → baris yang belum dikirim badge "Belum Dikirim" → klik **"Kirim"** per baris ATAU klik **"Kirim Semua yang Belum (N)"** → order masuk antrian dapur → badge berubah ke "Sudah di Dapur" → tidak bisa dikirim ulang meski diklik lagi

*Catatan: Kasir menyelesaikan transaksi di POS seperti biasa — tidak ada tombol "Kirim ke Dapur" di POS*

---

## SLIDE 40 — Skenario 22

### Koki Kelola Antrian & Status Masak
🎬 Tier 1 · Aktor: Koki

> *Jam ramai ada 10+ pesanan masuk sekaligus — koki tidak tahu harus mana dulu*

| Cara Lama | Cara Baru |
|-----------|-----------|
| Urutan pesanan dari ingatan / bon kertas | Layar besar urut berdasarkan waktu masuk, highlight order terlambat |

**Flow:** KDS → Tampilan Koki → grid kartu PENDING/COOKING/READY (auto-refresh 10 detik) → nomor antrian **sangat besar** di tiap kartu → kartu dengan ring merah = sudah >15 menit (prioritas!) → klik **"Mulai Masak"** (PENDING→COOKING) → klik **"Selesai Masak"** (COOKING→READY) → klik **"Diambil ✓"** (READY→COMPLETED)

---

## SLIDE 41 — Skenario 23

### Kepala Dapur Monitor Semua Order Real-Time
🖥️ Tier 1 · Aktor: Kepala Dapur / Manajer Kantin

> *Kepala dapur tidak punya gambaran: berapa pesanan masih proses, ada yang terlambat tidak*

**Flow:** KDS → Monitor Kepala (auto-refresh 10 detik) → 4 KPI: **Total Hari Ini / Aktif / Selesai / Dibatalkan** → tabel semua order hari ini (No./Tipe/Items/Status/Jam Masuk/Durasi/Aksi) → kolom Durasi: merah bold jika >15 mnt, oranye jika >8 mnt → tombol **"Batalkan"** hanya tersedia untuk PENDING/COOKING → klik → modal: input alasan wajib → konfirmasi → order dibatalkan + Log Aktivitas di bawah terupdate

---

## SLIDE 42 — Skenario 24

### Laporan Dapur: Dashboard Harian + Laporan Detail
💬 Tier 2 · Aktor: Kepala Dapur / Kepala Unit Usaha

> *Tidak pernah tahu jam berapa paling sibuk, produk mana paling banyak dipesan — semua hanya perkiraan*

**Flow (2 halaman berbeda):**

**KDS → Dashboard Harian** → 6 KPI cards → grafik bar per jam (06.00–21.00) → langsung kelihatan jam puncak → tabel Top 5 produk terlaris → status stasiun realtime

**KDS → Laporan Harian** → filter tanggal + filter status → 4 summary cards (Total/Selesai/Dibatalkan/Rata-rata Durasi) → tabel per order → klik **"Detail"** di baris → modal: lihat items per produk + status + alasan batal (jika ada) → rekap produk: Total Dipesan / Total Selesai / Total Dibatalkan → klik **"Export CSV"** → file .csv terunduh

---

## SLIDE 43 — Rekap

# Rekap 24 Skenario

| # | Skenario | Tier | Format |
|---|----------|------|--------|
| 1 | Santri beli dengan wallet/NFC | 1 | 🎬 |
| 2 | Split payment wallet + tunai | 1 | 🎬 |
| 3 | Transaksi dengan promo aktif | 1 | 🖥️ |
| 4 | Input manual saat scanner gangguan | 1 | 🖥️ |
| 5 | Hold & recall transaksi | 2 | 💬 |
| 6 | Buka shift pagi | 1 | 🎬 |
| 7 | Tutup shift & Z-Read | 1 | 🎬 |
| 8 | Setup produk olahan + resep + HPP | 1 | 🎬 |
| 9 | Batch produksi → bahan baku otomatis | 1 | 🎬 |
| 10 | Catat waste produksi | 1 | 🖥️ |
| 11 | Alert stok menipis → buat PR | 1 | 🖥️ |
| 12 | PR → PO → Terima Barang end-to-end | 1 | 🎬 |
| 13 | Retur barang ke supplier | 2 | 💬 |
| 14 | Setup produk titipan mitra | 2 | 🖥️ |
| 15 | Tutup konsinyasi + komisi otomatis | 1 | 🎬 |
| 16 | Buat outlet bazar sementara | 2 | 💬 |
| 17 | Cek nilai kekayaan stok outlet | 1 | 🖥️ |
| 18 | Dashboard performa harian | 1 | 🖥️ |
| 19 | Laporan laba kotor per produk | 1 | 🎬 |
| 20 | Laporan multi-outlet komparasi | 2 | 💬 |
| 21 | Kasir kirim pesanan ke dapur otomatis | 1 | 🎬 |
| 22 | Koki kelola antrian & status masak | 1 | 🎬 |
| 23 | Kepala dapur monitor order real-time | 1 | 🖥️ |
| 24 | Laporan dapur: jam sibuk & produk terlaris | 2 | 💬 |

**Tier 1: 17 · Tier 2: 7**

---

## SLIDE 44 — Penutup

# Tanya Jawab

**Fitur yang belum ada hari ini:**

| Gap | Rencana |
|-----|---------|
| QRIS terhubung langsung ke bank | Integrasi real — fase berikutnya |
| Nama item olahan by-weight / by-custom | UX improvement POS |
| Nasabah eksternal BMT / koperasi | Di luar scope pesantren inti — perlu diskusi |
