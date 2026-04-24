# Deck A — PPSB
> Final Version · 22 slides
> 1–14: Main Presentation · 15–22: Demo Guide
> Last revised: 22 April 2026

---

## SLIDE 1 — Cover

# Pesantren OS
## PPSB — Penerimaan Peserta Didik Baru

*Dari promosi pertama sampai santri resmi terdaftar — satu alur tanpa celah.*

*Pesantren Madinatunnajah — April 2026*

---

## SLIDE 2 — Masalah yang Teridentifikasi

# Apa yang Selama Ini Menyulitkan Tim PPSB?

**Cluster 1 — Promosi & Informasi**
- Tidak ada halaman informasi PPDB yang bisa diperbarui sendiri tanpa bantuan developer
- Banner/pengumuman PPDB harus diedit manual di website lama — atau tidak ada website sama sekali
- Foto fasilitas dan kegiatan pesantren tersebar di Google Drive, tidak tampil di satu tempat

**Cluster 2 — Pendaftaran & Pengumpulan Data**
- Data calon santri tersebar di Google Form, WhatsApp, dan Excel — tidak satu tempat
- Berkas fisik masih dikirim via pos atau diantar langsung
- Tidak ada bukti terima dokumen yang resmi ke calon santri

**Cluster 3 — Verifikasi & Validasi**
- Koordinator tidak bisa monitor siapa saja yang sudah divalidasi berkasnya
- Validasi siapa yang valid ikut ujian masih manual — cek satu per satu di Excel
- Dokumen upload calon santri tidak bisa diakses langsung oleh lembaga

**Cluster 4 — Seleksi & Ujian**
- Nilai ujian masih ditulis di kertas, direkap manual ke Excel
- Penguji tidak tahu jadwal dan komponen ujian yang harus mereka nilai
- Hasil ujian tidak bisa langsung dilihat — harus tunggu rekap manual
- Tidak ada sistem untuk mencegah penguji melihat nilai penguji lain

**Cluster 5 — Pasca-Seleksi**
- Status kelulusan tidak lengkap — butuh lebih dari sekadar "lulus" atau "tidak lulus"
- Panitera cek WhatsApp manual untuk tahu siapa yang sudah bayar DP konfirmasi
- Tidak ada sistem antrian waiting list — penolakan tidak terstruktur

**Cluster 6 — Daftar Ulang & Onboarding**
- Data daftar ulang tidak otomatis masuk ke kamar dan kelas
- Pembatalan pendaftaran tidak ada alur refund yang jelas
- Data PPSB tidak otomatis menjadi master data santri setelah diterima
- Helpdesk pertanyaan calon santri hanya lewat WhatsApp — tidak ada history

---

## SLIDE 3 — Gambaran Besar

# Alur PPSB dari Promosi sampai Santri Aktif

```
PROMOSI       DAFTAR         VERIFIKASI       SELEKSI
(CMS)    →   (Portal)   →   (Dokumen+DP)  →  (Ujian)
                                                  ↓
ONBOARDING ← DAFTAR ULANG ← PENGUMUMAN ← PENILAIAN
(Santri Aktif)  (Konfirmasi)   (Lulus/TL)   (Nilai Final)
```

**8 fase, semua dalam satu sistem:**

| Fase | Siapa yang Kerja | Di Mana |
|------|-----------------|---------|
| 0. Promosi | Admin CMS / Humas | Panel → CMS |
| 1. Pendaftaran | Calon Santri | Portal → /daftar |
| 2. Verifikasi Dokumen | Tim Validasi | Panel → PPSB → Berkas |
| 3. Konfirmasi DP | Calon Santri (upload) + Teller (konfirmasi) | Portal + Panel → Keuangan |
| 4. Ujian & Penilaian | Penguji + Panitia | Panel → PPSB → Penilaian |
| 5. Pengumuman | Koordinator PPSB | Panel → PPSB → Kelulusan |
| 6. Daftar Ulang | Orang Tua | Portal Ortu → Daftar Ulang |
| 7. Onboarding | Koordinator PPSB | Panel → PPSB → Onboarding |

Setiap fase mengalir ke fase berikutnya. Tidak ada data yang diketik ulang.

---

## SLIDE 4 — Fase 0: Promosi via CMS

# Sebelum Calon Santri Mendaftar — Website Harus Siap

**Apa itu CMS di Pesantren OS?**

CMS (Content Management System) adalah modul yang memungkinkan tim humas/admin mengelola seluruh konten website pesantren — tanpa bantuan developer, langsung dari browser.

**Konfigurasi CMS khusus PPDB — 5 komponen:**

**1. Halaman Statis PPDB**

Panel → CMS → Halaman Statis → Buat Halaman baru

Buat halaman `/ppdb` dengan isi:
- Persyaratan pendaftaran per lembaga (MI / MTs / MA / RA)
- Biaya pendaftaran dan DP konfirmasi
- Jadwal seleksi (ujian tulis, baca Quran, wawancara)
- FAQ yang sering ditanya calon wali santri
- Tombol/link langsung ke portal pendaftaran

Halaman bisa diperbarui kapan saja. Revisi tersimpan otomatis — bisa rollback ke versi sebelumnya jika perlu.

**2. Banner Utama Website**

Panel → CMS → Banner → Buat Banner
- Banner "Pendaftaran Santri Baru 2026/2027 Dibuka!"
- Upload gambar, isi judul, link tujuan → aktifkan
- Bisa dijadwalkan: aktif mulai tanggal X, nonaktif tanggal Y
- Bisa ditumpuk — beberapa banner bergiliran tampil di homepage

**3. Galeri Fasilitas & Kegiatan**

Panel → CMS → Galeri → Buat Album
- Album: "Fasilitas Pesantren", "Kegiatan Santri", "Prestasi Alumni"
- Upload foto langsung dari panel — tersimpan di Media Library
- Tampil di website publik: pesantren.id/galeri
- Foto berpengaruh besar pada keputusan orang tua — ini konten paling dilihat

**4. Artikel & Panduan**

Panel → CMS → Artikel → Buat Artikel
- "Panduan Lengkap Mendaftar di Pesantren Madinatunnajah"
- "Fasilitas Asrama yang Kami Siapkan"
- "Testimoni Orang Tua Santri Angkatan 2025"
- Semua artikel perlu approval editor sebelum tayang di website

**5. Pengumuman PPDB (Terjadwal)**

Panel → CMS → Pengumuman → Buat Pengumuman

| Pengumuman | Jadwal Tayang |
|------------|---------------|
| Pembukaan Pendaftaran Gelombang 1 | Sesuai tanggal buka |
| Jadwal Ujian Seleksi | H-7 ujian |
| Pengumuman Kelulusan | Hari H pengumuman |
| Info Daftar Ulang | Setelah pengumuman |

Pengumuman bisa dijadwalkan di awal — sistem publish otomatis pada waktunya.

**Alur dari CMS ke Pendaftar:**

```
Admin input konten di CMS Panel
        ↓
Website publik auto-update
        ↓
Calon santri/wali baca info → klik link → buka portal pendaftaran
        ↓
Portal /daftar → mulai isi formulir
```

---

## SLIDE 5 — Fase 1: Pendaftaran Online

# Calon Santri Daftar dari Rumah — Tanpa Datang Dulu

**Alur di Portal (dari sudut pandang calon santri / wali):**

1. Buka website pesantren → klik tombol di banner atau halaman PPDB
2. Diarahkan ke portal: `portal.pesantren.id/daftar`
3. Buat akun dengan email → verifikasi
4. Isi formulir pendaftaran 5 langkah bertahap:
   - Langkah 1: Data Diri (nama, NIK, TTL, jenis kelamin, lembaga yang dituju)
   - Langkah 2: Data Orang Tua / Wali
   - Langkah 3: Asal Sekolah & Riwayat Pendidikan
   - Langkah 4: Upload Berkas (akta lahir, foto, KK, ijazah/SKHU)
   - Langkah 5: Review & Submit
5. Setelah submit → calon santri dapat nomor pendaftaran
6. Status bisa dipantau kapan saja dari portal

**Yang otomatis terjadi di panel PPSB saat submit:**
- Data muncul di daftar pendaftar → siap diverifikasi
- Berkas upload tersimpan di sistem → bisa dibuka kapan saja
- Tidak ada email, tidak ada chat manual — semua lewat sistem

**Gelombang pendaftaran:**
- Setiap gelombang punya kuota, tanggal buka, tanggal tutup
- Konfigurasi per gelombang di Panel → PPSB → Konfigurasi Gelombang
- Sistem otomatis tutup pendaftaran jika kuota terpenuhi

---

## SLIDE 6 — Fase 2: Verifikasi Dokumen & Konfirmasi DP

# Tim Validasi Periksa Berkas — Semua di Satu Layar

**Di Panel → PPSB → Daftar Pendaftar:**

Koordinator atau Tim Validasi buka daftar pendaftar → filter per status → klik nama untuk buka detail.

**DetailPendaftarModal — 4 Tab:**

| Tab | Isi |
|-----|-----|
| Profil | Data diri, data orang tua, asal sekolah |
| Berkas | Preview dokumen + aksi per berkas |
| Ujian & Nilai | Hasil seleksi (diisi oleh penguji) |
| Progres | Timeline status + navigasi Prev/Next |

> **Catatan:** Tab Keuangan, Akademik, dan Asrama akan aktif di fase selanjutnya setelah konfigurasi modul masing-masing selesai.

**Tab Berkas — alur verifikasi per dokumen:**

Setiap dokumen bisa diberi 3 aksi:
- **Terima** → dokumen valid
- **Tolak & Minta Revisi** → wajib isi catatan alasan → calon santri bisa upload ulang dari portal
- **Diskualifikasi** → dokumen tidak bisa diperbaiki → status pendaftar berubah

Status verifikasi dokumen otomatis mempengaruhi eligibilitas ujian.

**Konfirmasi DP — alur yang benar:**

1. Calon santri upload bukti transfer dari portal
2. Antrian masuk ke **Panel → Keuangan → Tagihan → Konfirmasi Transfer**
3. Teller/Bendahara review bukti → konfirmasi atau tolak
4. Status tagihan DP berubah → pendaftar bisa lanjut ke proses berikutnya

*Catatan: Konfirmasi DP dilakukan di modul Keuangan oleh Teller/Bendahara — bukan otomatis.*

**Tombol WhatsApp kontekstual:**
- Di tab Berkas: template sudah disiapkan — "Dokumen Anda ditolak — silakan upload ulang [nama dokumen]"
- Klik tombol WA → WhatsApp web terbuka dengan teks yang sudah terisi
- Pengiriman tetap dilakukan manual oleh staf (bukan auto-send)

---

## SLIDE 7 — Fase 3: Seleksi & Ujian

# Ujian Terstruktur — Penguji Tahu Tugasnya, Panitia Monitor Semua

**Komponen ujian (dapat dikonfigurasi per gelombang):**

| Komponen | Penguji | Bobot |
|----------|---------|-------|
| Baca Quran | Ustaz Mansur | 40% |
| Akademik | Ustaz Rasyid | 40% |
| Wawancara | Ustaz Hambali | 20% |

Komponen, bobot, dan penguji bisa diubah di Konfigurasi Gelombang — tanpa ubah kode.

**Sudut pandang Penguji:**

1. Login dengan akun penguji → hanya melihat komponen yang ditugaskan
2. Buka Panel → PPSB → Penilaian → daftar peserta yang harus dinilai
3. Klik nama peserta → panel kanan: form input nilai per sub-komponen
4. Nilai bisa diedit sebelum panitia finalisasi — semua perubahan dicatat di edit log
5. Penguji tidak bisa melihat nilai dari penguji lain

**Sudut pandang Panitia:**

1. Login panitia → mode monitor semua komponen (read-only)
2. Lihat progress: siapa yang sudah dinilai, siapa yang belum
3. Warning otomatis jika ada nilai kosong
4. Tombol "Finalkan" per peserta setelah semua komponen terisi
5. "Tandai Tidak Hadir" jika peserta tidak datang

Nilai akhir dihitung otomatis berdasarkan bobot per komponen.

---

## SLIDE 8 — Fase 4: Pengumuman Kelulusan

# Pengumuman yang Terstruktur — Bukan Sekadar "Lulus/Tidak Lulus"

**Status kelulusan yang tersedia:**

| Status | Artinya |
|--------|---------|
| LULUS | Diterima tanpa syarat |
| LULUS_BERSYARAT | Diterima dengan catatan (misal: harus melengkapi berkas tertentu) |
| LULUS_DENGAN_CATATAN | Diterima dengan rekomendasi khusus dari panitia |
| TIDAK_LULUS | Tidak diterima siklus ini |
| CADANGAN | Masuk waiting list — bisa dipromosikan jika ada slot |

**Proses pengumuman:**

1. Koordinator review nilai final semua peserta
2. Set status kelulusan per peserta (dengan catatan jika diperlukan)
3. Koordinator publikasikan hasil — tampil di portal calon santri
4. Bersamaan → pengumuman CMS tayang otomatis sesuai jadwal yang sudah diset

> **Yang belum tersedia saat ini:** Template surat resmi per lembaga (MI/MTs/MA/RA) — penerimaan, penolakan, panggilan ujian. Fitur ini masuk roadmap fase berikutnya bersama dengan konfigurasi lanjutan per lembaga.

**Waiting List:**

- Peserta CADANGAN masuk antrian waiting list otomatis
- Koordinator bisa promosikan dari waiting list jika ada yang mundur
- Setiap aksi promosi tercatat di audit log

---

## SLIDE 9 — Fase 5: Daftar Ulang

# Konfirmasi dari Orang Tua — Sistem Tunggu, Bukan Staf

**Alur daftar ulang:**

1. Orang tua login ke Portal Ortu → `portal.pesantren.id/ortu/masuk`
2. Buka menu Daftar Ulang → tampil form konfirmasi
3. Isi form: konfirmasi kedatangan, pilihan asrama (jika ada pilihan), upload foto formal terbaru
4. Submit → status daftar ulang berubah di panel

**Di panel PPSB:**

- Koordinator lihat siapa yang sudah dan belum daftar ulang
- Filter: sudah konfirmasi / belum konfirmasi / melewati batas waktu
- Template WA pengingat sudah disiapkan sistem — tinggal klik, kirim manual

**Batas waktu daftar ulang:**

Jika tidak daftar ulang sampai tanggal X → status otomatis berubah → slot bisa diberikan ke waiting list

**Pembatalan:**

- Calon santri mundur setelah diterima → alur pembatalan formal di sistem
- Koordinator setujui atau tolak pembatalan
- Refund DP dicatat di sistem *(simulasi — integrasi payment gateway penuh oleh tim teknis)*
- Slot yang kosong → dipromosikan ke waiting list berikutnya

---

## SLIDE 10 — Fase 6: Onboarding ke Buku Induk

# Satu Klik — Calon Santri Resmi Jadi Santri Aktif

Ini adalah momen paling penting di seluruh alur PPSB.

Saat koordinator klik "Onboarding" di panel, sistem mengeksekusi **4 hal sekaligus secara atomik** — semua berhasil, atau semua dibatalkan:

**Yang terjadi dalam satu tombol:**

```
1. Data calon santri → disalin ke Buku Induk (Master Santri)
   → Nomor Induk Santri (NIS) digenerate otomatis

2. Status pendaftaran → diubah ke 'AKTIF'
   → Data di PPSB tetap ada untuk arsip

3. Tagihan SPP pertama → dibuat otomatis di modul Keuangan
   → Pro-rata jika masuk di tengah bulan

4. Wallet Santri → dibuat otomatis di modul Keuangan
   → Saldo awal = 0, siap untuk top-up
```

**Setelah onboarding selesai:**

- Santri muncul di Buku Induk → Admin Akademik bisa assign ke kelas
- Keuangan sudah punya tagihan aktif → Bendahara tidak perlu input ulang
- Wallet sudah aktif → orang tua bisa top-up dari Portal Ortu
- Admin Boarding bisa assign ke kamar asrama

> **Catatan:** Penempatan kelas (Akademik) dan penempatan kamar (Boarding) adalah langkah manual terpisah yang dilakukan oleh admin masing-masing modul. Tidak ada penempatan otomatis — koordinasi antar modul berlangsung di sistem yang sama, bukan via notifikasi.

*"Data PPSB tidak otomatis jadi master data lembaga"* — masalah itu selesai di sini.

---

## SLIDE 11 — Waiting List, Pembatalan & Audit Trail

# Tidak Ada yang Terlewat, Tidak Ada yang Menggantung

**Waiting List:**

| Fitur | Cara Kerja |
|-------|-----------|
| Antrian otomatis | Peserta CADANGAN masuk antrian berurutan |
| Promosi manual | Koordinator pilih peserta → promosi dengan satu klik |
| Audit trail | Setiap promosi tercatat: siapa yang promosikan, kapan, alasan |
| Notifikasi ke calon santri | Template WA disiapkan sistem — dikirim manual oleh staf |

**Pembatalan:**

| Skenario | Alur |
|----------|------|
| Calon santri mundur sebelum ujian | Ajukan pembatalan di portal → disetujui admin |
| Calon santri lulus tapi tidak daftar ulang | Status otomatis berubah setelah batas waktu |
| Orang tua ajukan refund DP | Alur refund formal di sistem — tercatat |
| Pembatalan setelah onboarding | Proses di panel dengan approval koordinator |

**Audit Trail PPSB:**

Semua aksi panitia dicatat otomatis — tidak bisa dihapus atau diedit:

- Siapa yang melakukan aksi (nama + role)
- Aksi apa yang dilakukan (terima berkas, input nilai, ubah status, promosi, dll)
- Data sebelum dan sesudah perubahan
- Timestamp akurat

Contoh log: *"Ustazah Nadia — APPROVE_DOKUMEN — Pendaftar: Ahmad Fauzi — 10 April 2026 14:32"*

Filter per tanggal dan per anggota panitia tersedia. → Panel → PPSB → Audit Trail

**Task Assignment (Internal Tim PPSB):**

- Koordinator bisa buat task untuk panitia: verifikasi berkas, hubungi calon santri, dsb.
- Subtask per anggota tim, progress tracking dari panel

**Helpdesk:**

- Calon santri kirim pertanyaan dari portal
- Panitia jawab dari panel — thread percakapan tersimpan
- Bisa dieskalasi ke koordinator
- Tidak ada pertanyaan yang tenggelam di WA grup

---

## SLIDE 12 — Relasi dengan Departemen Lain

# PPSB Bukan Pulau Sendiri — 6 Koneksi Otomatis

```
                    ┌─────────────┐
                    │     CMS     │
                    │  (Promosi)  │
                    └──────┬──────┘
                           │ Website + Konten
                    ┌──────▼──────┐
           ┌────────│    PPSB     │────────┐
           │        └──────┬──────┘        │
           │               │               │
    ┌──────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐
    │  KEUANGAN   │  │  AKADEMIK   │  │   BOARDING  │
    │ (tagihan,   │  │  (kelas,    │  │  (kamar,    │
    │  wallet)    │  │   absensi)  │  │   asrama)   │
    └─────────────┘  └─────────────┘  └─────────────┘
           │
    ┌──────▼──────┐
    │  EXECUTIVE  │
    │  DASHBOARD  │
    │ (KPI PPDB)  │
    └─────────────┘
```

**Detail per koneksi:**

| Koneksi | Trigger | Yang Terjadi |
|---------|---------|--------------|
| PPSB → CMS | Admin buat konten PPDB | Tampil di website publik — calon santri akses info |
| CMS → PPSB | Calon santri klik link di website | Diarahkan ke portal pendaftaran |
| PPSB → Keuangan (DP) | Calon santri upload bukti transfer | Masuk antrian konfirmasi di Keuangan → Teller konfirmasi manual |
| PPSB → Keuangan (Onboarding) | Koordinator commit santri | Tagihan SPP + Wallet dibuat otomatis |
| PPSB → Akademik | Onboarding santri | Santri muncul di Buku Induk → admin Akademik assign ke kelas |
| PPSB → Boarding | Onboarding santri | Santri muncul di Buku Induk → admin Boarding assign ke kamar |
| PPSB → Executive Dashboard | Sepanjang gelombang | KPI: total pendaftar, konversi kelulusan, pendapatan DP |

**Yang PPSB tidak perlu khawatirkan:**
- Tidak perlu koordinasi manual dengan Keuangan untuk tagihan SPP
- Tidak perlu kirim data ke Akademik untuk penempatan kelas
- Tidak perlu kirim data ke Boarding untuk penempatan kamar
- Semua terhubung di satu sistem

---

## SLIDE 13 — Ringkasan: Sebelum vs Sesudah

# Yang Berubah Setelah Sistem Berjalan

| Sebelum | Sesudah |
|---------|---------|
| Data pendaftar di 3 tempat: Form, WA, Excel | Satu portal — semua masuk otomatis ke panel |
| Berkas dikirim fisik / via pos | Upload digital dari portal — bisa dibuka kapan saja |
| Validasi berkas manual, koordinator tidak tahu progress | Split view daftar + preview berkas, status real-time |
| Nilai ujian direkap manual di Excel | Input langsung di sistem per penguji, nilai akhir otomatis |
| Penguji bisa lihat nilai penguji lain | RBAC: tiap penguji hanya lihat komponen tugasnya |
| Status lulus hanya "ya/tidak" | 5 status kelulusan dengan catatan |
| Waiting list tidak terstruktur | Antrian waiting list dengan promosi + audit trail |
| Pembatalan tidak ada alur formal | Alur pembatalan dengan approval + refund tercatat |
| Semua aksi panitia tidak terdokumentasi | Audit Trail: semua aksi tercatat, tidak bisa dihapus |
| Data PPSB harus diinput ulang ke sistem lain | Onboarding atomik: 1 klik → Buku Induk + Keuangan otomatis |
| Helpdesk hanya WA grup — pertanyaan tenggelam | Helpdesk dengan thread — tercatat, bisa dieskalasi |
| Website statis, tidak bisa diubah sendiri | CMS: humas ubah konten sendiri dari browser |

---

## SLIDE 14 — Penutup

# Satu Alur, Delapan Fase, Nol Data yang Terlewat

**Yang sudah berjalan hari ini:**

- CMS: halaman statis, banner, galeri, artikel, pengumuman (terjadwal)
- Portal pendaftaran: form 5 langkah, upload berkas, cek status real-time
- Panel PPSB: verifikasi berkas, penilaian (RBAC per komponen), waiting list, audit trail
- Helpdesk + task assignment + pembatalan + ekspor Dapodik/EMIS
- Onboarding atomik ke Buku Induk + Keuangan

**Yang masuk roadmap berikutnya:**

| Fitur | Rencana |
|-------|---------|
| Template surat resmi per lembaga (MI/MTs/MA/RA) | Fase berikutnya — konfigurasi per lembaga |
| Notifikasi otomatis ke calon santri via WhatsApp/email | Integrasi WA — modul Komunikasi |
| Refund terhubung ke rekening bank nyata | Integrasi backend — tim teknis |

**Langkah selanjutnya:**

1. Validasi alur bersama tim PPSB — apakah sesuai operasional?
2. Konfigurasi: komponen ujian, bobot, gelombang, kuota per lembaga
3. Siapkan konten CMS untuk PPDB gelombang berikutnya
4. Jadwalkan demo langsung di ruangan

---

---

# DEMO SLIDES

---

## SLIDE 15 — Panduan Demo

# Yang Akan Kita Demo — 18 Sesi, Semua Sub-modul

| # | Sesi | Sub-modul | Format |
|---|------|-----------|--------|
| 1 | CMS — Halaman Statis PPDB | CMS → Halaman Statis | 🎬 |
| 2 | CMS — Banner + Pengumuman | CMS → Banner + Pengumuman | 🎬 |
| 3 | CMS — Galeri + Artikel | CMS → Galeri + Artikel | 🖥️ |
| 4 | Portal — Daftar Online | Portal → /daftar (5 langkah) | 🎬 |
| 5 | Portal — Cek Status + Upload Ulang | Portal → /status | 🖥️ |
| 6 | Panel — Daftar Pendaftar + Filter | PPSB → Daftar Pendaftar | 🖥️ |
| 7 | Panel — Detail Modal (4 Tab) | DetailPendaftarModal | 🎬 |
| 8 | Panel — Verifikasi Berkas | Tab Berkas + WA template | 🎬 |
| 9 | Panel — Penilaian (Penguji) | PPSB → Penilaian — penguji view | 🎬 |
| 10 | Panel — Penilaian (Panitia Monitor) | PPSB → Penilaian — panitia view | 🖥️ |
| 11 | Panel — Kelulusan + Set Status | PPSB → Seleksi & Kelulusan | 🎬 |
| 12 | Panel — Waiting List + Promosi | PPSB → Waiting List | 🖥️ |
| 13 | Panel — Pembatalan + Refund | PPSB → Pembatalan | 💬 |
| 14 | Panel — Helpdesk | PPSB → Helpdesk | 🖥️ |
| 15 | Panel — Task Assignment | PPSB → Task Assignment | 💬 |
| 16 | Panel — Onboarding ke Buku Induk | PPSB → Onboarding | 🎬 |
| 17 | Portal Ortu — Daftar Ulang | Portal Ortu → Daftar Ulang | 🖥️ |
| 18 | Panel — Audit Trail + Ekspor Dapodik | Audit Trail + Ekspor | 🖥️ |

> 🎬 Fasilitator demo · 🖥️ Peserta coba sendiri · 💬 Dibahas verbal

---

## SLIDE 16 — Demo 1: CMS — Halaman Statis PPDB

# Demo CMS — Buat Halaman Informasi Pendaftaran

**Aktor:** Admin CMS / Humas
**Skenario:** Buat halaman `/ppdb` berisi persyaratan, jadwal seleksi, dan link ke portal.

**Login:** panel → akun dengan role Admin CMS atau Humas

**Langkah:**

1. Panel → CMS → Halaman Statis
2. Klik **"Buat Halaman"**
3. Isi **Judul**: "Pendaftaran Santri Baru 2026/2027"
4. **Slug** otomatis tergenerate: `/ppdb-2026-2027` — klik slug untuk edit manual jika perlu
5. Isi **Konten** dengan editor markdown:
   - `## Persyaratan Pendaftaran`  → list dokumen per lembaga
   - `## Jadwal Seleksi` → tabel 3 kolom: tanggal / sesi / lokasi
   - `## Biaya & Cara Bayar DP`
   - `## FAQ` → accordion pertanyaan umum
   - Tambahkan tombol: `[Daftar Sekarang](/daftar)`
6. Set **Halaman Induk**: tidak perlu (halaman root)
7. Set **Status**: Published
8. Klik **Simpan**
9. Buka tab baru → `portal.pesantren.id/halaman/ppdb-2026-2027`

**Tunjukkan kepada peserta:**
- Editor tidak perlu keahlian HTML atau coding
- Klik **Riwayat Revisi** → semua versi tersimpan, bisa rollback
- Klik **Edit Slug** → bisa dibuat `/ppdb` atau `/daftar-2026` sesuai kebutuhan
- Halaman langsung tampil di website publik tanpa perlu deploy ulang

---

## SLIDE 17 — Demo 2: CMS — Banner + Pengumuman

# Demo CMS — Banner Homepage + Pengumuman Terjadwal

**Aktor:** Admin CMS / Humas

**Bagian A — Banner PPDB:**

1. Panel → CMS → Banner → klik **"Buat Banner"**
2. Upload gambar banner (JPG/PNG) → preview tampil
3. Isi **Judul**: "Pendaftaran Santri Baru Dibuka — Daftar Sekarang!"
4. Isi **Link Tujuan**: `/daftar`
5. Set **Tipe**: Hero (banner besar di atas homepage)
6. Set **Jadwal**: Aktif Mulai `2026-05-01` · Nonaktif `2026-07-31`
7. Status: **Aktif**
8. Klik Simpan → buka homepage → **banner langsung tampil**

**Tunjukkan:** bisa buat beberapa banner bergiliran; prioritas diatur dari urutan di daftar.

**Bagian B — Pengumuman Terjadwal:**

1. Panel → CMS → Pengumuman → klik **"Buat Pengumuman"**
2. Judul: "Pengumuman Kelulusan Gelombang 1 — 2026/2027"
3. Isi konten: cara cek hasil (nomor pendaftaran), link ke portal status
4. Target audiens: **Publik**
5. **Jadwalkan Publish**: isi tanggal dan jam hari H pengumuman
6. Simpan → status badge: **Terjadwal**

**Tunjukkan:** sistem akan publish otomatis tanpa perlu ada staf yang online saat itu. Berguna untuk pengumuman di luar jam kerja atau hari libur.

---

## SLIDE 18 — Demo 3: CMS — Galeri + Artikel

# Demo CMS — Upload Foto Fasilitas + Artikel Panduan

**Aktor:** Admin CMS / Humas

**Bagian A — Galeri Fasilitas:**

1. Panel → CMS → Galeri → klik **"Buat Album Baru"**
2. Nama album: "Fasilitas Pesantren 2026"
3. Deskripsi: "Gedung belajar, asrama, masjid, kantin"
4. Status: **Aktif**
5. Simpan → album terbuat
6. Klik album → klik **"Upload Foto"** → pilih beberapa gambar (JPG)
7. Setiap foto bisa diberi judul dan keterangan
8. Buka website publik → `/galeri` → **album langsung tampil**

**Tunjukkan:** klik foto → lightbox dengan navigasi kiri/kanan. Ini yang paling dilihat calon wali santri sebelum memutuskan mendaftar.

**Bagian B — Artikel Panduan:**

1. Panel → CMS → Artikel → klik **"Buat Artikel"**
2. Judul: "Panduan Lengkap Mendaftar di Pesantren Madinatunnajah"
3. Isi konten artikel dengan editor
4. Pilih **Kategori**: Panduan Pendaftaran
5. Upload **Gambar Sampul**
6. Set status: **Draft** → submit ke editor untuk approval
7. Editor login → Panel → CMS → Approval → klik **Setujui**
8. Status berubah ke **Published** → artikel tampil di website

**Tunjukkan:** semua artikel butuh approval sebelum tayang — tidak bisa bypass. Ini mencegah konten tidak resmi tayang tanpa persetujuan.

---

## SLIDE 19 — Demo 4: Portal — Pendaftaran Online (5 Langkah)

# Demo Portal — Calon Santri Mendaftar dari Rumah

**Aktor:** Calon Santri / Orang Tua
**Buka browser incognito → `portal.pesantren.id`**

**Langkah:**

1. Homepage → banner PPDB tampil → klik banner
2. Diarahkan ke halaman PPDB yang baru dibuat
3. Klik tombol "Daftar Sekarang" → masuk ke `/daftar`
4. Klik **"Daftar Akun"** → isi email + password → konfirmasi
5. Login → form pendaftaran 5 langkah tampil

**Langkah 1 — Data Diri:**
- Isi nama lengkap, NIK, tempat/tanggal lahir, jenis kelamin
- Pilih **lembaga tujuan**: MTs / MA / MI / RA
- Pilih **gelombang** → kuota tersisa tampil otomatis

**Langkah 2 — Data Orang Tua:**
- Isi nama ayah, ibu, nomor WA, pekerjaan, alamat

**Langkah 3 — Asal Sekolah:**
- Isi nama sekolah asal, kota, tahun lulus

**Langkah 4 — Upload Berkas:**
- Akta lahir, foto terbaru, Kartu Keluarga, ijazah/SKHU
- Setiap file upload → preview thumbnail muncul
- Bisa ganti file sebelum submit

**Langkah 5 — Review & Submit:**
- Semua data ditampilkan ulang untuk dicek
- Klik **"Kirim Pendaftaran"**
- **Nomor pendaftaran muncul** (contoh: `2026-MTS-0042`)

**Pindah ke panel:**
- Buka Panel → PPSB → Daftar Pendaftar → **data baru langsung muncul**

---

## SLIDE 20 — Demo 5: Portal — Halaman Status

# Demo Portal — Calon Santri Cek Status + Upload Ulang Berkas

**Aktor:** Calon Santri / Orang Tua (setelah mendaftar)

**Langkah — Cek Status:**

1. Portal → login dengan akun yang sudah mendaftar
2. Halaman status otomatis muncul setelah login
3. **Tunjukkan badge status** sesuai posisi sekarang:
   - `Terkirim` (biru) → sudah submit, belum diverifikasi
   - `Dok. Kurang` (oranye) → ada berkas yang ditolak
   - `Dok. Lengkap` (teal) → berkas oke, siap ujian
   - `Ujian Dijadwal` (ungu) → jadwal ujian sudah ditetapkan
   - `Lulus` (hijau) → diterima
4. **Timeline** tampil di bawah: langkah mana yang sudah lewat, mana yang belum

**Langkah — Upload Ulang Berkas (saat ada yang ditolak):**

1. Status badge: `Dok. Kurang`
2. Scroll ke bawah → daftar dokumen tampil
3. Dokumen yang ditolak: badge **merah** + catatan alasan dari panitia
   - Contoh: "Foto blur, tidak bisa dibaca. Mohon upload ulang dengan foto yang lebih jelas."
4. Klik **"Upload Ulang"** di dokumen yang ditolak
5. Pilih file baru → preview → konfirmasi → **upload berhasil**
6. Status dokumen berubah ke "Menunggu Verifikasi"
7. Tunjukkan: notifikasi ke panitia otomatis masuk di daftar dokumen pending

**Yang perlu diperlihatkan:**
- Calon santri tidak perlu WA ke panitia — semua terkomunikasi lewat sistem
- Catatan alasan tolak dari panitia langsung muncul di sini
- Proses upload ulang bisa dilakukan kapan saja dari rumah

---

## SLIDE 21 — Demo 6: Panel — Daftar Pendaftar + Filter

# Demo Panel — Navigasi Daftar Pendaftar

**Aktor:** Panitia PPSB / Koordinator
**Login:** akun dengan role PANITIA_PPSB atau KOORDINATOR_PPSB

**Langkah:**

1. Panel → PPSB → Daftar Pendaftar
2. **Tunjukkan tampilan awal:** daftar semua pendaftar dengan badge status berwarna
   - Draft (abu) · Terkirim (biru) · Dok. Kurang (oranye) · Dok. Lengkap (teal)
   - Ujian Dijadwal (ungu) · Lulus (hijau) · Tidak Lulus (merah) · Cadangan (kuning)

**Filter yang tersedia:**

3. Filter **per status** → pilih "Dok. Kurang" → hanya pendaftar bermasalah tampil
4. Filter **per lembaga** → pilih "MTs" → hanya calon MTs tampil
5. Kolom **cari** → ketik nama atau nomor registrasi → hasil instan
6. Klik **Export CSV** → file unduhan dengan semua data yang terfilter

**Navigasi detail:**

7. Klik baris pendaftar mana saja → **DetailPendaftarModal** terbuka
8. Modal punya 4 tab: **Profil / Berkas / Ujian & Nilai / Progres**
9. Navigasi **Prev / Next** (hanya tersedia di Tab Progres) — pindah antar pendaftar tanpa tutup modal
10. Klik **tombol WA** di header → teks WA umum sudah disiapkan

**Yang perlu diperlihatkan:**
- Tidak perlu Excel untuk cari tahu siapa yang pending verifikasi
- Filter + export = pengganti rekap manual
- Navigasi Prev/Next hanya ada di Tab Progres — bukan di semua tab

---

## SLIDE 22 — Demo 7: Panel — Tab Berkas (Verifikasi Dokumen)

# Demo Panel — Verifikasi Berkas Pendaftar

**Aktor:** Tim Validasi / Panitia PPSB
**Prasyarat:** Ada pendaftar dengan status Terkirim atau Dok. Kurang

**Langkah:**

1. Daftar Pendaftar → klik nama pendaftar
2. Modal terbuka → klik **Tab Berkas**
3. **Tampilan split view:**
   - Kiri: daftar semua dokumen yang diminta (akta, foto, KK, ijazah)
   - Kanan: area preview — klik dokumen untuk preview

**Aksi per dokumen — demo semua 3 pilihan:**

**Terima:**
4. Klik "Akta Lahir" di daftar kiri → preview tampil di kanan
5. Klik tombol **"✓ Terima"** → badge berubah hijau "Diterima"

**Tolak & Minta Revisi:**
6. Klik "Foto Terbaru" → preview tampil
7. Klik **"✗ Tolak"** → modal kecil muncul → wajib isi catatan alasan
8. Isi: "Foto tidak berlatar putih dan tidak formal" → konfirmasi
9. Badge berubah oranye "Ditolak" + catatan muncul
10. **Tombol WA kontekstual** muncul di bawah daftar:
    - Teks sudah disiapkan: *"[Nama], dokumen Foto Terbaru perlu diulang: Foto tidak berlatar putih..."*
    - Klik → WhatsApp web terbuka dengan teks terisi → staf tinggal klik Kirim

**Diskualifikasi:**
11. Klik dokumen lain → klik **"✗✗ Diskualifikasi"** → isi alasan
12. Status pendaftar langsung berubah ke TIDAK_LULUS
13. Modal tertutup otomatis → pendaftar hilang dari antrian aktif

---

## SLIDE 23 — Demo 8: Panel — Penilaian (Penguji)

# Demo Panel — Penguji Input Nilai Komponen

**Aktor:** Penguji (Baca Quran / Akademik / Wawancara)
**Skenario:** Ustaz Mansur (Penguji Baca Quran) input nilai untuk peserta ujian hari ini.

**Login:** akun `ustaz.mansur@pesantren.id` — role PENGUJI

**Langkah:**

1. Login → Panel → PPSB → Penilaian
2. **Tunjukkan:** tampilan penguji berbeda dari panitia
   - Hanya komponen "Baca Quran" yang muncul
   - Komponen Akademik dan Wawancara tidak terlihat sama sekali
3. Panel kiri: daftar peserta yang perlu dinilai
   - Badge status: Belum Dinilai (abu) / Sudah Dinilai (hijau)
4. Klik nama peserta pertama → panel kanan terbuka: form nilai

**Input nilai:**

5. Isi nilai **Kelancaran**: 85
6. Isi nilai **Tajwid**: 78
7. Isi nilai **Makhraj**: 90
8. Tambah catatan: "Tajwid perlu diperbaiki di huruf qaf dan ain"
9. Klik **"Simpan Nilai"** → badge peserta berubah hijau

**Edit nilai:**

10. Klik peserta yang sudah dinilai → ubah nilai Tajwid dari 78 ke 82
11. Klik Simpan → **edit log otomatis tercatat** (nilai lama / baru / waktu / oleh siapa)
12. Tunjukkan: nilai bisa diedit sampai panitia klik Finalkan

**Yang perlu diperlihatkan:**
- Penguji tidak bisa melihat nilai dari komponen lain
- Edit log ada — semua perubahan terekam, tidak bisa dihapus

---

## SLIDE 24 — Demo 9: Panel — Penilaian (Panitia Monitor + Finalkan)

# Demo Panel — Panitia Monitor Semua Nilai + Finalisasi

**Aktor:** Koordinator PPSB / Panitia
**Login:** akun `koordinator@pesantren.id` — role KOORDINATOR_PPSB

**Langkah — Mode Monitor:**

1. Panel → PPSB → Penilaian
2. **Tunjukkan tampilan berbeda dari penguji:**
   - Semua komponen semua peserta terlihat (read-only)
   - Progress bar: sudah dinilai X dari Y peserta
3. **Warning merah** otomatis muncul untuk peserta yang belum lengkap nilainya
4. Klik peserta → detail semua komponen tampil (tidak bisa diedit oleh panitia)

**Tandai Tidak Hadir:**

5. Pilih peserta yang tidak datang → klik **"Tandai Tidak Hadir"**
6. Konfirmasi dialog
7. Status berubah → semua nilai otomatis 0 → masuk waiting list

**Finalisasi:**

8. Semua peserta sudah dinilai → warning merah hilang
9. Klik **"Finalkan"** di peserta pertama → dialog konfirmasi:
   - *"Setelah difinalkan, nilai tidak bisa diubah lagi. Lanjutkan?"*
10. Konfirmasi → **badge berubah dari DRAFT ke FINAL**
11. Nilai akhir otomatis terhitung: (BQ×40% + AKD×40% + WWC×20%)
12. Status pendaftar berubah ke UJIAN_SELESAI

**Yang perlu diperlihatkan:**
- Panitia monitor tapi tidak bisa edit nilai — cegah interferensi
- Warning empty value memastikan tidak ada yang terlewat sebelum finalisasi
- Nilai akhir dihitung otomatis — tidak ada rekap manual Excel

---

## SLIDE 25 — Demo 10: Panel — Seleksi & Kelulusan

# Demo Panel — Set Status Kelulusan

**Aktor:** Koordinator PPSB
**Prasyarat:** Nilai sudah FINAL untuk semua peserta

**Langkah:**

1. Panel → PPSB → Seleksi & Kelulusan
2. Tampil daftar semua peserta dengan **nilai akhir** dan **status ujian**
3. Klik baris peserta → panel detail terbuka di kanan
4. Review nilai akhir: ditampilkan per komponen + total terbobot

**Set status kelulusan per peserta:**

5. Pilih status dari dropdown:
   - **LULUS** → diterima tanpa syarat
   - **LULUS_BERSYARAT** → diterima, perlu lengkapi berkas tertentu
   - **LULUS_DENGAN_CATATAN** → diterima, ada rekomendasi khusus
   - **TIDAK_LULUS** → tidak diterima
   - **CADANGAN** → masuk waiting list
6. Jika bukan LULUS → wajib isi catatan (alasan / syarat / rekomendasi)
7. Klik **"Simpan Status"**

**Publikasi:**

8. Setelah semua peserta diset → klik **"Publikasi Hasil"**
9. Konfirmasi: *"Hasil akan langsung terlihat di portal calon santri"*
10. Buka portal di tab baru → login akun calon santri → **badge status berubah: LULUS**

**Yang perlu diperlihatkan:**
- 5 pilihan status — bukan hanya lulus/tidak
- Catatan wajib untuk status selain LULUS — rekam jejak keputusan
- Publikasi = satu klik, semua peserta langsung bisa cek di portal

---

## SLIDE 26 — Demo 11: Panel — Waiting List + Promosi

# Demo Panel — Kelola Antrian Waiting List

**Aktor:** Koordinator PPSB
**Skenario:** Ada peserta LULUS yang tidak daftar ulang → slot terbuka → promosi dari waiting list.

**Langkah:**

1. Panel → PPSB → Waiting List
2. Tampil daftar dengan badge prioritas:
   - **REGULER** (abu) → antrian biasa
   - **PRESTASI** (biru) → ada bukti prestasi akademik
   - **BEASISWA** (hijau) → kandidat penerima beasiswa
3. Urutan berdasarkan **nomor antrian** (FIFO — pertama masuk pertama dilayani, bukan berdasarkan nilai)
4. Filter per lembaga → pilih "MTs" → hanya waiting list MTs tampil
5. Filter per prioritas → pilih "PRESTASI" → hanya kandidat prestasi tampil

**Promosi:**

6. Pilih peserta paling atas → klik **"Promosi"**
7. Modal terbuka: isi **keterangan** promosi (misal: "Slot tersedia dari Budi yang mundur")
8. Klik **"Konfirmasi Promosi"**
9. Status berubah ke **DIPROMOSIKAN** → badge hijau
10. **Audit log tercatat otomatis:** siapa yang promosikan, kapan, dari urutan berapa

**Yang perlu diperlihatkan:**
- Urutan waiting list transparan — tidak bisa dimanipulasi tanpa log
- Setiap promosi ada audit trail — pertanggungjawaban koordinator tercatat
- Filter prioritas membantu temukan kandidat terbaik di antrian

---

## SLIDE 27 — Demo 12: Panel — Pembatalan + Refund

# Demo Panel — Alur Pembatalan Pendaftaran

**Aktor:** Koordinator PPSB (aksi manual inisiasi dari dalam)

**Langkah — Buat Pembatalan Manual:**

1. Panel → PPSB → Pembatalan
2. Tampil summary: berapa yang DIAJUKAN / DISETUJUI / SELESAI
3. Klik **"Buat Pembatalan"** (untuk pembatalan yang diinisiasi panitia)
4. Isi form:
   - **Pendaftaran ID**: ketik / cari nama → pilih
   - **Alasan**: dropdown → Pindah Sekolah / Alasan Ekonomi / Diterima Pesantren Lain / Tidak Berminat / Lainnya
   - **Keterangan**: isi detail situasi
5. Submit → status: **DIAJUKAN**

**Approval:**

6. Klik pengajuan yang DIAJUKAN → panel detail terbuka
7. Klik **"Setujui"** → modal:
   - Toggle **"Perlu Refund DP?"** → jika ya: isi nominal refund
   - Isi catatan keputusan
8. Konfirmasi → status: **DISETUJUI**

**Proses Refund (simulasi):**

9. Status DISETUJUI → tombol **"Proses Refund"** muncul
10. Klik → modal simulasi: konfirmasi nominal + metode (Transfer Bank)
11. Konfirmasi → status: **SELESAI** + badge "Refund Diproses"

**Yang perlu diperlihatkan:**
- Refund adalah simulasi — integrasi dengan bank nyata oleh tim teknis
- Setiap status perubahan tercatat dengan catatan alasan
- Data pendaftar tidak dihapus — soft delete, tetap ada untuk laporan

---

## SLIDE 28 — Demo 13: Panel — Helpdesk

# Demo Panel — Tangani Pertanyaan Calon Santri

**Aktor:** Panitia PPSB (jawab tiket) / Koordinator (eskalasi)

**Langkah — Lihat Tiket Masuk:**

1. Panel → PPSB → Helpdesk
2. Summary bar atas: BARU / DIPROSES / DIESKALASI / SELESAI
3. Filter per **kategori**: Teknis Pendaftaran / Pembayaran / Dokumen / Lainnya
4. Filter per **status** → pilih "BARU" → tiket belum ditangani tampil

**Tangani tiket:**

5. Klik tiket dari Budi: "Saya sudah upload KK tapi statusnya tetap Menunggu"
6. **Split view:** kiri daftar tiket, kanan thread percakapan (bubble chat)
7. Status otomatis berubah ke **DIBACA** saat panitia buka
8. Isi balasan di kolom bawah: "Mohon tunggu 1x24 jam untuk verifikasi. Pastikan file berformat JPG/PDF maksimal 5MB."
9. Klik **"Kirim"** → pesan muncul di thread dengan timestamp
10. Ubah status ke **DIPROSES**

**Eskalasi:**

11. Tiket lain: masalah yang tidak bisa diselesaikan panitia biasa
12. Klik **"Eskalasi ke Koordinator"** → status: DIESKALASI
13. Koordinator login → tiket dengan badge DIESKALASI langsung terlihat

**Yang perlu diperlihatkan:**
- Semua percakapan tersimpan — tidak hilang seperti WA
- Riwayat per tiket bisa dilihat kapan saja
- Eskalasi formal — koordinator tahu tanpa perlu diinfokan manual

---

## SLIDE 29 — Demo 14: Panel — Task Assignment

# Demo Panel — Bagi Tugas Panitia

**Aktor:** Koordinator PPSB

**Langkah — Buat Task Baru:**

1. Panel → PPSB → Task Assignment
2. Summary atas: DITUGASKAN / deadline hari ini / OVERDUE
3. Tab **"Semua"** → daftar semua task; Tab **"Saya"** → task milik yang login
4. Klik **"+ Buat Task"**
5. Form:
   - **Judul**: "Verifikasi berkas gelombang 1 — batch 15–30"
   - **Deskripsi**: detail instruksi
   - **Ditugaskan ke**: pilih nama panitia
   - **Deadline**: pilih tanggal
   - **Subtask** (opsional): klik "+ Tambah Subtask"
     - "Cek akta lahir semua pending"
     - "Konfirmasi DP yang belum lunas"
6. Klik **"Simpan"** → task muncul di daftar

**Update progress:**

7. Panitia login → Tab "Saya" → klik task yang ditugaskan
8. Centang subtask yang sudah selesai satu per satu
9. Jika semua subtask selesai → sistem otomatis sarankan status SELESAI
10. Koordinator melihat progress bar berubah real-time

**Yang perlu diperlihatkan:**
- Tidak perlu WA grup untuk distribusi tugas
- Koordinator tahu siapa mengerjakan apa dan berapa persen selesai
- Overdue badge merah — langsung terlihat tanpa harus tanya satu per satu

---

## SLIDE 30 — Demo 15: Panel — Onboarding ke Buku Induk

# Demo Panel — 1 Klik, Santri Resmi Aktif di Semua Modul

**Aktor:** Koordinator PPSB
**Prasyarat:** Peserta LULUS + daftar ulang sudah dikonfirmasi via Portal Ortu

**Langkah:**

1. Panel → PPSB → Daftar Pendaftar
2. Filter status: **DAFTAR_ULANG** → hanya yang siap onboarding tampil
3. Klik nama peserta → modal terbuka → klik **Tab Progres**
4. Timeline tampil: ✅ Daftar → ✅ Bayar → ✅ Verifikasi → ✅ Ujian → ✅ Lulus → ✅ Daftar Ulang → **⬜ Onboarding**
5. Klik tombol **"Onboarding Sekarang"**
6. Dialog konfirmasi: *"Data akan disalin ke Buku Induk. Tindakan ini tidak bisa dibatalkan."*
7. Klik **"Ya, Lanjutkan"**

**Verifikasi 4 hal terjadi sekaligus (buka tab terpisah):**

8. Panel → Buku Induk → **santri baru muncul** dengan NIS otomatis (2026001)
9. Panel → Keuangan → Tagihan → **tagihan SPP April muncul** atas nama santri
10. Panel → Keuangan → Wallet → **wallet terbuat**, saldo 0
11. Status di PPSB berubah ke **AKTIF**

**Yang perlu diperlihatkan:**
- Tidak ada input ulang di Keuangan
- Tidak ada copy-paste nama santri ke sistem lain
- 4 hal sekaligus, semua konsisten, tidak bisa sebagian

---

## SLIDE 31 — Demo 16: Portal Ortu — Daftar Ulang

# Demo Portal Ortu — Orang Tua Konfirmasi Daftar Ulang

**Aktor:** Orang Tua (via Portal Ortu)
**Skenario:** Anaknya dinyatakan lulus, orang tua mengkonfirmasi kehadiran daftar ulang.

**Login:** `portal.pesantren.id/ortu/masuk` → akun orang tua demo

**Langkah:**

1. Login → Dashboard Ortu → notifikasi: *"Daftar ulang tersedia untuk [nama anak]"*
2. Klik notifikasi atau menu **Daftar Ulang** di sidebar
3. Halaman daftar ulang terbuka: status anak, tanggal batas daftar ulang

**Isi form konfirmasi:**

4. Toggle **"Kami konfirmasi hadir pada tanggal daftar ulang"** → ON
5. Pilih **asrama pilihan** (jika tersedia pilihan kamar)
6. Upload **foto formal terbaru** anak (untuk Buku Induk)
7. Isi **catatan khusus** (alergi makanan, kondisi kesehatan, dll) — opsional
8. Klik **"Kirim Konfirmasi"**

**Verifikasi di panel:**

9. Buka Panel → PPSB → Daftar Pendaftar
10. Status anak berubah ke **DAFTAR_ULANG** → siap onboarding oleh koordinator

**Yang perlu diperlihatkan:**
- Orang tua tidak perlu datang ke pesantren hanya untuk konfirmasi
- Data foto dan catatan langsung masuk ke sistem — tidak perlu diinput ulang
- Batas waktu terlihat jelas — orang tua tahu deadline

---

## SLIDE 32 — Demo 17: Panel — Audit Trail

# Demo Panel — Lacak Semua Aksi Panitia

**Aktor:** Koordinator PPSB / Pimpinan

**Langkah:**

1. Panel → PPSB → Audit Trail
2. Tampil daftar log terbaru — format: **aktor | aksi | target | data | waktu**

**Contoh log yang ada:**
- *"Ustazah Nadia — APPROVE_DOKUMEN — Ahmad Fauzi — Akta Lahir — 10 Apr 14:32"*
- *"Ustaz Mansur — INPUT_NILAI — Budi Santoso — BQ: 85→87 (edit) — 10 Apr 10:15"*
- *"Super Admin — UBAH_STATUS — Rina Kartika — CADANGAN→DIPROMOSIKAN — 11 Apr 09:00"*

**Filter:**

3. Filter **per tanggal** → set range: 10 Apr s/d hari ini
4. Filter **per panitia** → pilih "Ustazah Nadia" → hanya aksi Nadia tampil
5. Klik baris log → **detail diff tampil**: data sebelum (merah) vs sesudah (hijau)

**Yang perlu diperlihatkan:**
- Tidak ada tombol Hapus atau Edit di halaman ini — tidak bisa dimanipu
- Diff sebelum/sesudah tersimpan — bukan hanya nama aksi
- Berguna untuk: audit internal, pertanggungjawaban panitia, investigasi jika ada keluhan

---

## SLIDE 33 — Demo 18: Panel — Ekspor Dapodik/EMIS

# Demo Panel — Ekspor Data untuk Laporan ke Pemerintah

**Aktor:** Admin Akademik / Operator Dapodik

**Langkah:**

1. Panel → PPSB → Ekspor Dapodik
2. Pilih **Jenis Data**:
   - Santri Baru / Santri Aktif / Kelulusan / Guru & Tenaga
3. Pilih **Tahun Ajaran**: 2025/2026
4. Pilih **Format**:
   - Excel (.xlsx) → untuk laporan internal / EMIS
   - XML Dapodik → untuk upload ke aplikasi Dapodik Kemendikbud
   - Excel EMIS → untuk laporan ke Kemenag

**Validasi sebelum ekspor:**

5. Sistem otomatis scan data → tampil **warning** jika ada:
   - Santri tanpa NIK
   - Santri tanpa tanggal lahir
   - Santri tanpa lembaga terdaftar
6. Klik warning → langsung diarahkan ke data yang bermasalah

**Pratinjau + Ekspor:**

7. Klik **"Pratinjau Data"** → preview 10 record pertama dengan semua kolom
8. Verifikasi data sudah benar
9. Klik **"Ekspor"** → simulasi unduhan:
   - Alert: *"Ekspor berhasil — 42 record (Demo mode)"*
   - Log tercatat: kapan / siapa / jenis / format / jumlah record
10. Klik tab **"Riwayat Ekspor"** → semua ekspor historis tampil

**Yang perlu diperlihatkan:**
- Data sudah ada di sistem — tidak perlu rekap ulang dari buku/Excel
- Warning NIK kosong membantu temukan data bermasalah sebelum lapor
- Riwayat ekspor = bukti bahwa laporan sudah dikirim (penting saat audit)

---

## SLIDE 34 — Rekap Demo

# Rekap 18 Sesi Demo

| # | Sesi | Durasi Est. | Format |
|---|------|-------------|--------|
| 1 | CMS — Halaman Statis PPDB | 5 mnt | 🎬 |
| 2 | CMS — Banner + Pengumuman | 4 mnt | 🎬 |
| 3 | CMS — Galeri + Artikel | 4 mnt | 🖥️ |
| 4 | Portal — Pendaftaran Online | 8 mnt | 🎬 |
| 5 | Portal — Cek Status + Upload Ulang | 4 mnt | 🖥️ |
| 6 | Panel — Daftar Pendaftar + Filter | 4 mnt | 🖥️ |
| 7 | Panel — Detail Modal (4 Tab) | 4 mnt | 🎬 |
| 8 | Panel — Verifikasi Berkas | 5 mnt | 🎬 |
| 9 | Panel — Penilaian (Penguji) | 5 mnt | 🎬 |
| 10 | Panel — Penilaian (Panitia Monitor) | 4 mnt | 🖥️ |
| 11 | Panel — Kelulusan + Set Status | 4 mnt | 🎬 |
| 12 | Panel — Waiting List + Promosi | 4 mnt | 🖥️ |
| 13 | Panel — Pembatalan + Refund | 4 mnt | 💬 |
| 14 | Panel — Helpdesk | 4 mnt | 🖥️ |
| 15 | Panel — Task Assignment | 3 mnt | 💬 |
| 16 | Panel — Onboarding ke Buku Induk | 5 mnt | 🎬 |
| 17 | Portal Ortu — Daftar Ulang | 4 mnt | 🖥️ |
| 18 | Panel — Audit Trail + Ekspor Dapodik | 5 mnt | 🖥️ |

**Total estimasi: ~80 menit demo**
Rekomendasi: bagi jadi 2 sesi (CMS+Portal = sesi 1, Panel = sesi 2)

> 🎬 Fasilitator demo · 🖥️ Peserta coba sendiri · 💬 Dibahas verbal
