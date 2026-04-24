# Workshop 3 — PPSB
> 20 skenario · 6 cluster · Durasi: 2–2.5 jam
> 🎬 Demo fasilitator · 🖥️ Latihan mandiri · 💬 Q&A saja

---

## SLIDE 1 — Cover

# Pesantren OS
## Workshop PPSB
**Pendaftaran · Verifikasi · Penilaian · Onboarding**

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
## Pendaftaran
*Skenario 1–4 · Aktor: Calon Santri & Orang Tua*

---

## SLIDE 4 — Alur Keseluruhan: Pendaftaran

# Alur Pendaftaran Online

```
Calon santri / orang tua buka portal dari rumah
        ↓
Daftar akun → verifikasi email
        ↓
Isi formulir pendaftaran (5 langkah — data tersimpan per langkah)
   ├── Langkah 1: Data diri calon santri
   ├── Langkah 2: Data orang tua / wali
   ├── Langkah 3: Data pendidikan sebelumnya
   ├── Langkah 4: Pilih lembaga (MTs / MA / MI / RA) + gelombang
   └── Langkah 5: Review & kirim
        ↓
Upload dokumen yang diminta
   └── Status tiap dokumen: Menunggu / Diterima / Ditolak
        ↓
Bayar DP pendaftaran
   └── Pilih VA / QRIS / Transfer → konfirmasi otomatis
        ↓
Dapat nomor registrasi
        ↓
Pantau status pendaftaran real-time dari portal
   └── Timeline: Daftar → Bayar → Dokumen → Ujian → Hasil
```

---

## SLIDE 5 — Skenario 1

### Calon Santri Daftar Online dari Rumah
🎬 Tier 1 · Aktor: Calon Santri / Orang Tua

> *"Tidak pakai Excel lagi, tidak pakai Word lagi — semuanya sudah dicantumkan"* — Mas Helmi

| Cara Lama | Cara Baru |
|-----------|-----------|
| Isi form Word/Excel, kirim via email/WA | Semua online, status real-time |
| Tidak tahu sudah diterima atau belum | Nomor registrasi langsung + pantau status |

**Flow:** Buka portal → formulir 5 langkah (data tersimpan per langkah) → upload dokumen → bayar DP → dapat nomor registrasi

---

## SLIDE 6 — Skenario 2

### Orang Tua Upload Dokumen yang Diminta
🖥️ Tier 1 · Aktor: Orang Tua

> *"Dokumen yang diupload bisa diakses oleh lembaganya untuk menjadi dokumen yang harus disimpan"* — Ustaz Abdul Wahid

**Flow:** Login portal → daftar dokumen yang diminta → upload KTP ayah/ibu, akta, KK, foto → status tiap dokumen: Menunggu / Diterima / Ditolak → kalau ditolak: ada catatan alasan dari panitia → upload ulang

---

## SLIDE 7 — Skenario 3

### Cek Status Pendaftaran Real-Time
🖥️ Tier 1 · Aktor: Orang Tua / Calon Santri

> *"Antara data di sistem dengan data manual kita berbeda"* — Ustazah Nadia

| Cara Lama | Cara Baru |
|-----------|-----------|
| Harus WA panitia untuk tanya status | Timeline real-time di portal, update otomatis |

**Flow:** Login portal → status pendaftaran → timeline: Daftar → Bayar → Dokumen → Ujian → Hasil → setiap update dari panitia langsung terlihat

---

## SLIDE 8 — Skenario 4

### Orang Tua Bayar DP dari Portal
💬 Tier 2 · Aktor: Orang Tua

> *Orang tua tidak perlu datang ke kantor untuk bayar biaya pendaftaran*

**Flow:** Buka tagihan pendaftaran di portal → pilih VA / QRIS / Transfer → bayar → konfirmasi otomatis masuk ke sistem keuangan → status update real-time

---

## SLIDE 9 — Cluster B (Header)

# Cluster B
## Verifikasi Dokumen
*Skenario 5–8 · Aktor: Panitia & Koordinator*

---

## SLIDE 10 — Alur Keseluruhan: Verifikasi Dokumen

# Alur Verifikasi Dokumen

```
Panitia buka daftar pendaftar di panel
        ↓
Filter: dokumen belum diverifikasi
        ↓
Klik nama pendaftar → modal DetailPendaftarModal terbuka
        ↓
Pilih Tab Berkas
        ↓
Split view: kiri (daftar dokumen) · kanan (preview placeholder)
        ↓
Per dokumen: 3 aksi tersedia
   ├── ✓ Terima → status dokumen = Diterima
   │
   ├── ✗ Tolak + catatan alasan (wajib)
   │       → status = DOKUMEN_KURANG
   │       → orang tua bisa upload ulang dari portal
   │
   └── ✗✗ Diskualifikasi + catatan (wajib)
           → status pendaftar = TIDAK_LULUS
           → modal langsung tertutup
        ↓
Setelah ada dokumen ditolak:
   → tombol WA muncul di Tab Berkas
   → template WA: semua dokumen ditolak + alasan masing-masing
   → panitia klik → WhatsApp web terbuka → kirim manual
        ↓
Semua dokumen Diterima + bayar lunas
        ↓
Pendaftar masuk daftar eligible ujian (otomatis)
```

---

## SLIDE 11 — Skenario 5

### Panitia Verifikasi Dokumen Pendaftar
🎬 Tier 1 · Aktor: Panitia Verifikasi

> *"Kami bisa WA secara pribadi dari nomornya langsung dari sistem"* — Ustazah Nadia

| Cara Lama | Cara Baru |
|-----------|-----------|
| Terima dokumen fisik/email → cek manual → balas WA satu per satu | Split view: daftar dokumen kiri — 3 tombol aksi langsung dari sistem |

**Flow:** Daftar pendaftar → klik nama → Tab Berkas → per dokumen: klik **Terima ✓** → atau klik **Tolak** (input catatan wajib) → atau klik **Diskualifikasi** (input catatan wajib → modal tutup langsung, pendaftar = TIDAK_LULUS) → aksi tersimpan real-time

---

## SLIDE 12 — Skenario 6

### Kirim WA Kontekstual ke Orang Tua
🖥️ Tier 1 · Aktor: Panitia

> *"Kami bisa WA dari nomornya kan, kita bisa mengakses dari nama"* — Ustazah Nadia

**Flow:** Setelah ada dokumen ditolak di Tab Berkas → tombol **WA** muncul otomatis di bawah daftar dokumen → klik → template WA sudah disiapkan: daftar dokumen yang ditolak + alasan masing-masing → *contoh: "Dokumen KTP Ibu [nama] perlu diulang karena: foto blur. Silakan upload ulang di portal."* → panitia tinggal klik Kirim di WhatsApp web

*Catatan: WA tidak dikirim otomatis — panitia harus klik tombol secara manual*

---

## SLIDE 13 — Skenario 7

### Filter Pendaftar Valid untuk Ikut Ujian
🎬 Tier 1 · Aktor: Koordinator PPSB

> *"Mana yang valid untuk ikut ujian berapa orang — belum otomatis"* — Ustazah Nadia

| Cara Lama | Cara Baru |
|-----------|-----------|
| Cocokkan data sistem vs catatan manual → sering beda | Filter otomatis → satu klik dapat daftar valid |

**Flow:** Daftar pendaftar → filter status: **UJIAN_DIJADWALKAN** → tampil hanya pendaftar yang dokumen lengkap + bayar lunas → export → langsung bisa dipakai untuk absensi hari ujian

---

## SLIDE 14 — Skenario 8

### Batalkan Pendaftaran yang Tidak Jadi Lanjut
🖥️ Tier 1 · Aktor: Panitia / Koordinator

> *"Ketika kita ingin menghapus data — hanya iseng-iseng atau tidak jadi. Kita harus catat manual"* — Ustazah Nadia

| Cara Lama | Cara Baru |
|-----------|-----------|
| Hapus dari sistem tapi data tetap muncul di laporan | Soft cancel — data tersimpan untuk audit, tidak ganggu operasional |

**Flow:** PPSB → Pembatalan → tombol **"Buat Manual"** (untuk pembatalan inisiasi panitia) → modal: isi ID pendaftaran + nama calon + alasan (Pindah Sekolah/Alasan Ekonomi/Diterima Pesantren Lain/dll) + keterangan → status: DIAJUKAN → koordinator Setujui (pilih: perlu refund atau tidak + nominal) atau Tolak (alasan wajib) → jika disetujui + perlu refund: klik "Proses Refund" → modal simulasi → Selesaikan

---

## SLIDE 15 — Cluster C (Header)

# Cluster C
## Penilaian Ujian
*Skenario 9–12 · Aktor: Penguji & Panitia*

---

## SLIDE 16 — Alur Keseluruhan: Penilaian Ujian

# Alur Penilaian Ujian

```
Hari ujian: peserta hadir
        ↓
Panitia tandai kehadiran
   └── Tidak hadir → klik "Tandai Tidak Hadir" di Tab Ujian
       (hanya bisa jika belum ada nilai dan status UJIAN_DIJADWALKAN)
        ↓
Penguji login sesuai komponen tugasnya
   ├── Penguji A: Baca Quran (bobot 40%)
   ├── Penguji B: Akademik (bobot 40%)
   └── Penguji C: Wawancara (bobot 20%)
        ↓
PPSB → Penilaian → penguji hanya lihat komponen tugasnya
        ↓
Pilih peserta → input nilai 0–100 + catatan
   └── Nilai bisa diedit sebelum panitia finalisasi
   └── Semua perubahan tercatat di edit log
        ↓
Panitia monitor semua komponen (mode read-only)
   └── Warning jika ada peserta dengan nilai belum lengkap
        ↓
Koordinator buka Tab Ujian di DetailPendaftarModal
   └── Lihat DRAFT / FINAL badge per komponen
   └── Klik "Finalkan" → dialog konfirmasi → nilai terkunci
        ↓
Nilai akhir dihitung berdasarkan bobot masing-masing komponen
```

---

## SLIDE 17 — Skenario 9

### Penguji Input Nilai Komponen
🎬 Tier 1 · Aktor: Penguji (Baca Quran / Akademik / Wawancara)

> *"Penguji hanya lihat komponen tugasnya, tidak bisa lihat nilai penguji lain"*

| Cara Lama | Cara Baru |
|-----------|-----------|
| Nilai ditulis di kertas → rekap manual ke Excel | Input langsung di sistem, per komponen per penguji |

**Flow:** Login sebagai penguji → PPSB → Penilaian → panel kiri: daftar peserta ujian → klik nama → panel kanan: hanya komponen yang ditugaskan muncul → input nilai 0–100 + catatan → submit → bisa diedit sebelum finalisasi → semua perubahan tercatat di edit log

---

## SLIDE 18 — Skenario 10

### Panitia Monitor Semua Nilai Real-Time
🖥️ Tier 1 · Aktor: Koordinator PPSB / Panitia

> *Panitia ingin tahu progress penilaian tanpa tanya ke masing-masing penguji*

**Flow:** Login sebagai panitia/koordinator → PPSB → Penilaian → tampilan berbeda dari penguji: semua komponen semua peserta terlihat (read-only) → warning merah: peserta yang nilainya belum lengkap → rekap: sudah dinilai vs belum

---

## SLIDE 19 — Skenario 11

### Finalisasi Nilai → Kelulusan Otomatis
🎬 Tier 1 · Aktor: Koordinator PPSB

> *"Status kelulusannya opsinya kurang"* — Ustazah Nadia

| Cara Lama | Cara Baru |
|-----------|-----------|
| Hitung bobot manual di Excel, ketik status satu per satu | Sistem hitung otomatis, status langsung muncul |

**Flow:** Koordinator buka detail pendaftar → Tab Ujian → lihat badge **DRAFT** / **FINAL** per komponen → klik **"Finalkan"** → dialog konfirmasi muncul → konfirmasi → nilai terkunci, badge berubah ke FINAL → sistem hitung nilai akhir berdasarkan bobot → status: **Lulus Murni / Lulus Bersyarat / Lulus dengan Catatan / Tidak Lulus**

---

## SLIDE 20 — Skenario 12

### Tandai Peserta Tidak Hadir Ujian
💬 Tier 2 · Aktor: Panitia

> *Peserta sudah daftar tapi tidak datang hari ujian*

**Flow:** Buka detail pendaftar → Tab Ujian → tombol **"Tandai Tidak Hadir"** tersedia (hanya muncul jika: belum ada hasilUjian DAN status = UJIAN_DIJADWALKAN) → klik → status pendaftar update → nilai otomatis 0 untuk semua komponen → masuk waiting list jika kuota masih ada

---

## SLIDE 21 — Cluster D (Header)

# Cluster D
## Kelulusan & Onboarding
*Skenario 13–15 · Aktor: Koordinator & Admin*

---

## SLIDE 22 — Alur Keseluruhan: Kelulusan & Onboarding

# Alur Kelulusan & Onboarding Santri Baru

```
Finalisasi nilai selesai
        ↓
Koordinator klik Publikasi Hasil
        ↓
Hasil muncul di portal orang tua
   └── Orang tua login → lihat status anak: Lulus / Tidak Lulus
   └── Tidak ada kebocoran sebelum publikasi resmi
        ↓
Orang tua konfirmasi daftar ulang (Lulus)
        ↓
Koordinator: Commit ke Buku Induk
        ↓
Sistem otomatis jalankan 4 aksi sekaligus (atomik):
   ├── Buat MasterSantri (santri aktif di semua modul)
   ├── Buat tagihan SPP pertama
   ├── Aktifkan wallet santri
   └── Tulis audit log
        ↓
Santri aktif di semua modul tanpa input ulang:
   ├── Akademik → santri sudah ada di kelas
   ├── Keuangan → tagihan SPP pertama sudah terbuat
   └── Boarding → santri siap dialokasikan ke kamar
```

---

## SLIDE 23 — Skenario 13

### Publikasi Hasil Kelulusan
🎬 Tier 1 · Aktor: Koordinator PPSB

> *Orang tua ingin tahu hasil tanpa harus datang ke pesantren*

**Flow:** Setelah finalisasi → klik Publikasi Hasil → hasil muncul di portal orang tua → orang tua login → lihat status anak: Lulus / Tidak Lulus → tidak ada kebocoran sebelum publikasi resmi

---

## SLIDE 24 — Skenario 14

### Onboarding: Commit Santri ke Buku Induk
🎬 Tier 1 · Aktor: Koordinator PPSB

> *"Data santri yang masuk akan menjadi database untuk MTs dan MA"* — Ustaz Abdul Wahid

| Cara Lama | Cara Baru |
|-----------|-----------|
| Input ulang data di sistem akademik, keuangan, asrama — 3× input data yang sama | Satu klik, semua domain update sekaligus |

**Flow:** Santri konfirmasi daftar ulang → **Commit ke Buku Induk** → sistem otomatis jalankan 4 aksi atomik: buat MasterSantri + buat tagihan SPP pertama + aktifkan wallet + tulis audit log → santri aktif di semua modul

---

## SLIDE 25 — Skenario 15

### Data Santri Otomatis Tersedia di Modul Lain
🖥️ Tier 1 · Aktor: Admin Akademik / Admin Keuangan

> *"Single source of information"*

**Flow:** Setelah commit → buka Akademik → santri sudah ada di daftar → buka Keuangan → tagihan SPP pertama sudah terbuat → buka Boarding → santri siap dialokasikan ke kamar → tidak perlu input ulang di manapun

---

## SLIDE 26 — Cluster E (Header)

# Cluster E
## Data Management
*Skenario 16–18 · Aktor: Panitia & Koordinator*

---

## SLIDE 27 — Alur Keseluruhan: Data Management

# Alur Data Management PPSB

```
Daftar semua pendaftar (semua status)
        ↓
Filter & cari sesuai kebutuhan
   ├── Per lembaga: MTs / MA / MI / RA
   ├── Per status: Daftar / Verifikasi / Ujian / Lulus / Tidak Lulus
   ├── Per gelombang
   └── Cari nama / nomor registrasi
        ↓
Kelola kondisi khusus:
   │
   ├── WAITING LIST
   │   └── Slot terbuka (ada yang batal daftar ulang)
   │           ↓
   │       PPSB → Waiting List
   │           ↓
   │       Antrian berdasarkan NOMOR ANTRIAN (bukan nilai)
   │       + prioritas: REGULAR / PRESTASI / BEASISWA
   │           ↓
   │       Filter: per lembaga / gelombang / status / prioritas
   │           ↓
   │       Koordinator klik "Promosi" → modal: input keterangan → konfirmasi
   │           ↓
   │       Status berubah → audit log tercatat otomatis
   │
   └── AUDIT TRAIL
       └── PPSB → Audit Trail
               ↓
           Log: aktor / aksi / data sebelum vs sesudah / waktu
               ↓
           Filter per tanggal / per panitia
               ↓
           Tidak bisa diedit atau dihapus
```

---

## SLIDE 28 — Skenario 16

### Filter & Cari Pendaftar dengan Berbagai Kriteria
🖥️ Tier 1 · Aktor: Panitia / Koordinator

> *"Di list — semua yang sudah memasukkan nama di sistem tanpa membedakan valid atau tidak"* — Ustazah Nadia

**Flow:** Daftar pendaftar → filter: per lembaga (MTs/MA/MI/RA) / per status / per gelombang → cari nama / nomor registrasi → tampil hanya yang relevan → klik nama → detail pendaftar buka

---

## SLIDE 29 — Skenario 17

### Waiting List: Promosi Pendaftar
💬 Tier 2 · Aktor: Koordinator PPSB

> *Ada yang lulus tapi tidak jadi daftar ulang → slot terbuka untuk waiting list*

**Flow:** PPSB → Waiting List → tampil antrian berdasarkan **nomor antrian** (FIFO) + badge prioritas: REGULAR (abu) / PRESTASI (biru) / BEASISWA (hijau) → filter: lembaga / gelombang / status / prioritas → koordinator pilih pendaftar → klik **"Promosi"** → modal: input keterangan → konfirmasi → status berubah ke DIPROMOSIKAN → audit log tercatat otomatis

*Catatan: urutan berdasarkan nomor antrian, bukan nilai ujian*

---

## SLIDE 30 — Skenario 18

### Audit Trail Semua Aksi Panitia
💬 Tier 2 · Aktor: Koordinator / Pimpinan

> *Akuntabilitas — siapa ubah apa, kapan*

**Flow:** PPSB → Audit Trail → filter per tanggal / per panitia → log tampil: aktor / aksi yang dilakukan / data sebelum vs sesudah / timestamp → contoh: *"Ustazah Nadia — APPROVE_DOKUMEN — Ahmad — 10 April 2026 14:32"* → tidak bisa diedit atau dihapus

---

## SLIDE 31 — Cluster F (Header)

# Cluster F
## Laporan & Statistik
*Skenario 19–20 · Aktor: Koordinator & Pimpinan*

---

## SLIDE 32 — Alur Keseluruhan: Laporan & Statistik

# Alur Laporan & Statistik PPSB

```
Koordinator / Pimpinan buka Dashboard PPSB
        ↓
Lihat statistik real-time tanpa tanya ke panitia:
   ├── Total pendaftar keseluruhan
   ├── Per lembaga (MTs / MA / MI / RA)
   ├── Per status (Daftar / Verifikasi / Ujian / Lulus / Tidak Lulus)
   ├── Progress bar: pendaftar vs kuota per gelombang
   └── Perbandingan gelombang sebelumnya
        ↓
Butuh laporan untuk Dapodik / EMIS?
        ↓
PPSB → Ekspor Dapodik
   ├── Pilih jenis data: Santri Baru / Santri Aktif / Kelulusan / Guru & Tenaga
   ├── Pilih periode (tahun ajaran)
   ├── Pilih format: Excel (.xlsx) / XML Dapodik / Excel EMIS
   ├── Cek warning: santri yang belum lengkap NIK / tanggal lahir
   ├── Klik "Pratinjau Data" → preview 10 record pertama
   └── Klik "Ekspor" → simulasi → alert konfirmasi + riwayat tersimpan
        ↓
Riwayat ekspor tersimpan: kapan / siapa / format / berapa record
```

---

## SLIDE 33 — Skenario 19

### Dashboard Statistik Pendaftaran
🖥️ Tier 1 · Aktor: Koordinator / Pimpinan

> *Koordinator dan pimpinan ingin tahu progress gelombang sekarang tanpa tanya ke panitia*

**Di dashboard:** Total pendaftar · per lembaga · per status (Daftar/Verifikasi/Ujian/Lulus/Tidak Lulus) · progress bar per gelombang vs kuota · perbandingan gelombang sebelumnya

---

## SLIDE 34 — Skenario 20

### Ekspor Data untuk Dapodik/EMIS
💬 Tier 2 · Aktor: Admin Akademik / Operator Dapodik

> *Data santri baru harus dilaporkan ke Dapodik setiap semester*

**Flow:** PPSB → Ekspor Dapodik → pilih **jenis data** (Santri Baru/Aktif/Kelulusan/Guru & Tenaga) → pilih **tahun ajaran** → pilih **format** (Excel/.xlsx / XML Dapodik / Excel EMIS) → sistem tampilkan warning jika ada santri tanpa NIK/tanggal lahir → klik "Pratinjau Data" → preview 10 record → klik **"Ekspor"** → simulasi: alert *"Ekspor berhasil! (Demo — file tidak benar-benar diunduh)"* + riwayat dicatat: kapan / siapa / format / jumlah record

---

## SLIDE 35 — Rekap

# Rekap 20 Skenario

| # | Skenario | Tier | Format |
|---|----------|------|--------|
| 1 | Calon santri daftar online | 1 | 🎬 |
| 2 | Upload dokumen dari portal | 1 | 🖥️ |
| 3 | Cek status pendaftaran real-time | 1 | 🖥️ |
| 4 | Bayar DP dari portal | 2 | 💬 |
| 5 | Panitia verifikasi dokumen (3 aksi) | 1 | 🎬 |
| 6 | Kirim WA kontekstual ke orang tua | 1 | 🖥️ |
| 7 | Filter pendaftar valid untuk ujian | 1 | 🎬 |
| 8 | Batalkan pendaftaran + refund simulasi | 1 | 🖥️ |
| 9 | Penguji input nilai komponen | 1 | 🎬 |
| 10 | Panitia monitor semua nilai | 1 | 🖥️ |
| 11 | Finalisasi nilai → kelulusan otomatis | 1 | 🎬 |
| 12 | Tandai peserta tidak hadir | 2 | 💬 |
| 13 | Publikasi hasil kelulusan | 1 | 🎬 |
| 14 | Commit santri ke buku induk | 1 | 🎬 |
| 15 | Data otomatis tersedia di modul lain | 1 | 🖥️ |
| 16 | Filter & cari pendaftar | 1 | 🖥️ |
| 17 | Waiting list: promosi by nomor antrian | 2 | 💬 |
| 18 | Audit trail aksi panitia | 2 | 💬 |
| 19 | Dashboard statistik pendaftaran | 1 | 🖥️ |
| 20 | Ekspor Dapodik/EMIS (simulasi) | 2 | 💬 |

**Tier 1: 14 · Tier 2: 6**

---

## SLIDE 36 — Penutup

# Tanya Jawab

**Fitur yang belum ada hari ini:**

| Gap | Rencana |
|-----|---------|
| Template surat resmi per lembaga (penerimaan, penolakan, panggilan ujian) | P3 — akan dikembangkan |
| Notifikasi otomatis ke calon santri via WhatsApp/email | Integrasi WA — fase berikutnya |
| Refund terhubung ke sistem keuangan (bukan simulasi) | Integrasi backend — developer |
