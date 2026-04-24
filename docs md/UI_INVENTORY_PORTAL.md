# UI Inventory — Pesantren OS Portal
# Untuk keperluan desain ulang visual di Google Stitch
# PENTING: Dokumen ini hanya mendeskripsikan STRUKTUR dan KONTEN.
# Jangan ubah field, navigasi, atau logika — hanya tampilan visual yang didesain ulang.

---

## PANDUAN BACA

Setiap halaman dideskripsikan dengan format:
- PAGE: nama halaman dan URL
- LAYOUT: struktur utama
- NAVIGATION: item navigasi
- SECTION: setiap blok konten
  - Komponen apa saja yang ada
  - Field apa saja (label, tipe, nilai)
  - Aksi/tombol apa saja
- STATE: variasi tampilan (kosong, terisi, modal terbuka)

Warna tema aktif per portal:
- Website Publik: primary = hijau tua (#15803d / green-700)
- Portal Orang Tua: primary = biru (#2563eb / blue-600)
- Portal Santri: primary = hijau emerald (#059669 / emerald-600)
- Portal Karyawan: primary = biru gelap (#1d4ed8 / blue-700)

---

# KELOMPOK 1 — WEBSITE PUBLIK
# 7 halaman dengan PublicLayout (navbar + footer)

## SHARED LAYOUT: PublicLayout

NAVBAR (sticky, selalu ada di semua halaman publik):
- Kiri: Logo pesantren (icon M + teks nama pesantren + kota)
- Tengah: Menu navigasi dinamis dari CMS (urutan dapat berubah)
  - Beranda → /
  - Tentang Kami → /halaman/tentang-kami
  - Berita → /berita
  - Pengumuman → /pengumuman
  - Galeri → /galeri
  - Pendaftaran → /penerimaan
- Kanan: Tombol "Masuk" (outline) → /portal | Tombol "Daftar Sekarang" (primary) → /penerimaan
- Mobile: Hamburger menu → dropdown semua nav item + 2 tombol CTA

FOOTER (selalu ada):
- Kiri: Nama pesantren, alamat, telp, email
- Kanan: Ikon media sosial (Facebook, Instagram, YouTube) — muncul jika diisi di config
- Bawah: Teks copyright

---

## PAGE 1: Beranda
URL: /

SECTION 1 — Hero Banner (full-width, min-height 420px):
- Jika ada banner CMS aktif:
  - Background: gambar banner dengan overlay gelap
  - Teks Arab: بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ (kecil, di atas)
  - Judul banner (h1, besar, putih)
  - Teks deskripsi (putih, di bawah judul)
  - Tombol CTA (dari data banner, warna putih dengan teks primary)
- Jika tidak ada banner: gradient putih-hijau, teks nama pesantren, tagline, tombol "Informasi Pendaftaran"

SECTION 2 — Statistik (background primary/hijau):
- Grid horizontal: 3-5 kartu statistik
- Setiap kartu: ikon, angka besar (putih bold), label (putih kecil)
- Contoh data: "1.200+ Santri Aktif", "38 Tahun Berdiri", "12 Program Unggulan"
- KONDISI: section ini hanya muncul jika ada data statistik

SECTION 3 — Keunggulan (background putih):
- Judul section + subtitle
- Grid 2-3 kolom kartu keunggulan
- Setiap kartu: ikon dalam kotak hijau muda, judul, deskripsi singkat
- Kartu punya border, efek hover
- KONDISI: section ini hanya muncul jika ada data keunggulan

SECTION 4 — Testimoni (background abu-abu muda):
- Judul "Kata Mereka" + subtitle
- Grid 2-3 kolom kartu testimoni
- Setiap kartu: ikon kutip, teks kutipan (italic), foto/inisial, nama, peran
- KONDISI: section ini hanya muncul jika ada data testimoni

SECTION 5 — Galeri Kegiatan (background putih):
- Header: judul + link "Lihat Semua →" → /galeri
- Grid 3 kolom kartu album foto
- Setiap kartu: gambar cover (h=176px), nama album
- Efek hover: scale gambar
- KONDISI: section ini hanya muncul jika ada album galeri aktif

SECTION 6 — CTA Pendaftaran (background primary/hijau, text putih):
- Jika gelombang pendaftaran buka: "Pendaftaran [TA] Masih Buka" + batas tanggal
- Jika tidak buka: "Bergabung dengan Pesantren..." + teks persiapan
- Tombol "Informasi Pendaftaran" → /penerimaan

SECTION 7 — Berita Terbaru (background abu-abu muda):
- Header: judul + link "Lihat Semua →" → /berita
- Grid 3 kolom kartu artikel (maks 3 artikel terbaru yang published)
- Setiap kartu: gambar sampul (h=160px), badge kategori, judul, tanggal
- KONDISI: section ini hanya muncul jika ada artikel published

SECTION 8 — Pengumuman Terbaru (background putih):
- Header: judul + link "Lihat Semua →" → /pengumuman
- Daftar list (bukan grid), maks 3 pengumuman terbaru
- Setiap item: ikon megafon, judul pengumuman, tanggal, panah kanan
- KONDISI: section ini hanya muncul jika ada pengumuman published

---

## PAGE 2: Penerimaan Peserta Didik Baru
URL: /penerimaan

SECTION 1 — Hero:
- Background: gradient hijau muda ke putih
- Teks Arab kecil di atas
- Judul: "Penerimaan Peserta Didik Baru Tahun Ajaran [TA]"
- Deskripsi singkat
- 2 tombol CTA:
  - Jika gelombang buka: "Mulai Pendaftaran" (primary) → /daftar-akun
  - Jika tidak buka: tombol disabled "Pendaftaran Belum Dibuka" (abu-abu)
  - "Sudah Punya Akun" (outline) → /masuk

SECTION 2 — Lembaga yang Membuka Pendaftaran:
- Judul section + subtitle
- Grid 3 kolom kartu lembaga (dari data dinamis)
- Setiap kartu:
  - Ikon buku dalam kotak hijau muda
  - Badge status (Pendaftaran Buka = hijau / Segera Dibuka = kuning / Tutup = abu)
  - Nama lembaga (contoh: MTs, MA, MI)
  - Singkatan lembaga
  - Total kuota (dari data jalur)

SECTION 3 — Tahapan Pendaftaran:
- Judul section + subtitle
- List vertikal 6 langkah, setiap langkah:
  - Nomor (1-6) dalam kotak primary
  - Judul langkah (Buat Akun, Isi Formulir, Upload Dokumen, Bayar, Ikuti Seleksi, Pengumuman)
  - Deskripsi singkat

SECTION 4 — CTA Penutup (background primary):
- Jika gelombang buka:
  - Badge "Gelombang X — Pendaftaran Buka"
  - Judul "Jangan Lewatkan Kesempatan Ini"
  - Batas tanggal pendaftaran
  - Tombol "Daftar Sekarang" → /daftar-akun
- Jika tidak buka:
  - Badge "Pendaftaran Segera Dibuka"
  - Judul "Persiapkan Dokumen Anda"
  - Tombol "Cek Status Pendaftaran" → /masuk

---

## PAGE 3: Portal Hub (Pemilih Portal)
URL: /portal

LAYOUT: Halaman sederhana, centered, min-height 70vh, background abu-abu

SECTION utama:
- Judul tengah: "Portal Pesantren Madinatunnajah"
- Subtitle: "Pilih portal sesuai peran Anda"
- Grid 2x2 kartu portal (4 kartu):

KARTU 1 — Calon Santri:
- Ikon: UserPlus (biru)
- Judul: "Calon Santri"
- Deskripsi: "Daftar dan pantau status penerimaan peserta didik baru."
- Link: "Masuk / Daftar →" → /masuk

KARTU 2 — Orang Tua:
- Ikon: Users (hijau)
- Judul: "Orang Tua"
- Deskripsi: "Pantau tagihan, akademik, dan aktivitas putra-putri Anda."
- Link: "Masuk Portal Ortu →" → /ortu/login

KARTU 3 — Santri Aktif:
- Ikon: GraduationCap (ungu)
- Judul: "Santri Aktif"
- Deskripsi: "Lihat nilai, absensi, jadwal, dan kelola izin keluar."
- Link: "Masuk Portal Santri →" → /santri/masuk

KARTU 4 — Karyawan:
- Ikon: Briefcase (kuning-oranye)
- Judul: "Karyawan"
- Deskripsi: "Absensi, slip gaji, cuti, dan dokumen kepegawaian."
- Link: "Masuk Portal Karyawan →" → /karyawan/masuk

Setiap kartu: border tipis, hover menambah shadow + border berwarna sesuai portal

---

## PAGE 4: Berita & Artikel
URL: /berita

LAYOUT: Halaman penuh, background abu-abu muda

HEADER:
- Background putih, border bawah
- Judul "Berita & Artikel" (h1)
- Subtitle: "Kabar terkini dari Pesantren Madinatunnajah"

SECTION — Artikel Unggulan (featured):
- Card horizontal (landscape) — maks 1 artikel bertanda is_featured
- Gambar sampul di kiri (40% lebar), konten di kanan
- Badge "Unggulan" (kuning) + badge kategori
- Judul besar, excerpt (3 baris), tanggal, jumlah views
- Klik → /berita/:slug
- KONDISI: hanya muncul jika ada artikel featured

SECTION — Filter:
- Input search (ikon kaca pembesar, placeholder "Cari artikel…")
- Chip filter kategori: "Semua" + daftar kategori aktif (toggle, active = primary)

SECTION — Grid Artikel:
- Grid 3 kolom (mobile: 1 kolom, tablet: 2, desktop: 3)
- Setiap kartu: gambar sampul (h=160px), badge kategori, judul (2 baris max), excerpt, tanggal, jumlah views
- STATE KOSONG: teks "Tidak ada artikel ditemukan"

---

## PAGE 5: Pengumuman
URL: /pengumuman

LAYOUT: Halaman penuh, background abu-abu muda, max-width sempit (max-w-3xl)

HEADER:
- Background putih, border bawah
- Ikon Megaphone + judul "Pengumuman" + subtitle

SECTION — Filter:
- Input search (placeholder "Cari pengumuman…")
- Chip filter audiens: "Semua", "Umum", "Santri", "Orang Tua"

SECTION — List Pengumuman:
- Setiap item adalah card (bukan grid):
  - Badge audiens berwarna (Umum=abu, Santri=biru, Orang Tua=ungu)
  - Badge "Kedaluwarsa" (oranye) jika tanggal berlaku sudah lewat
  - Judul pengumuman (2 baris max)
  - Tanggal publish + tanggal berlaku s/d (jika ada)
  - Badge "PDF" di kanan jika ada lampiran
  - Hover: shadow naik
  - Klik → /pengumuman/:id
- STATE KOSONG: ikon Megaphone besar + teks "Tidak ada pengumuman saat ini"

---

## PAGE 6: Galeri Foto
URL: /galeri

LAYOUT: Halaman penuh, background abu-abu muda

HEADER:
- Background putih, border bawah
- Judul "Galeri Foto" + subtitle

SECTION — Grid Album:
- Grid 3 kolom
- Setiap kartu album:
  - Gambar cover album (h=176px, object-cover)
  - Overlay gelap + badge jumlah foto (pojok kanan bawah gambar)
  - Hover: scale gambar + overlay gelap
  - Nama album
  - Deskripsi (1 baris, truncate)
  - Tanggal dibuat
  - Klik → /galeri/:albumId
- STATE KOSONG: ikon Images besar + "Belum ada album galeri" + teks segera hadir

---

## PAGE 7: Halaman Statis (CMS)
URL: /halaman/:slug atau /halaman/:parent/:slug
Contoh: /halaman/tentang-kami, /halaman/tentang-kami/sejarah

LAYOUT: Background abu-abu muda

HEADER:
- Background putih, border bawah
- Breadcrumb: Beranda > [Parent Halaman jika ada] > Judul Halaman
- Judul halaman (h1)
- Tanggal terakhir diperbarui (kecil, abu-abu)

SECTION — Konten:
- Layout 2 kolom (jika ada child pages):
  - Kolom kiri (flex-1): card putih berisi konten artikel (markdown di-render: h1, h2, h3, bold, italic, list, blockquote)
  - Kolom kanan (lebar tetap 192px): sidebar "Di halaman ini" dengan daftar child pages sebagai link
- Layout 1 kolom jika tidak ada child pages

STATE TIDAK DITEMUKAN:
- Ikon FileText besar
- Teks "Halaman tidak ditemukan"
- Subtitle: "Halaman yang Anda cari tidak tersedia atau belum dipublikasikan."
- Tombol "Kembali ke Beranda"

---

# KELOMPOK 2 — PORTAL CALON SANTRI
# 4 halaman, tanpa PublicLayout (halaman standalone)

## PAGE 8: Login Calon Santri
URL: /masuk

LAYOUT: Fullscreen centered, background krem/sand
- Logo M (primary, rounded-2xl) + judul "Portal Calon Santri" + nama pesantren
- Card putih (max-w-sm) berisi form

FORM LOGIN:
- Field: Email (type=email, placeholder "contoh@email.com", required)
- Field: Password (type=password + toggle show/hide, placeholder "••••••••", required)
- Tombol submit: "Masuk" (primary, full-width) — saat loading: spinner + "Memproses..."
- Error banner: teks error (merah muda) di atas form jika login gagal
- Link: "Belum punya akun? Daftar di sini" → /daftar-akun

DEMO BOX (kuning muda, di bawah card):
- Teks "Demo — gunakan akun berikut:"
- Email: ortu.ali@gmail.com
- Password: apapun

FOOTER HALAMAN: link "← Kembali ke beranda" → /

---

## PAGE 9: Register Calon Santri
URL: /daftar-akun

LAYOUT: Fullscreen centered, background krem/sand
- Logo M + judul "Buat Akun Pendaftaran" + nama pesantren
- Card putih (max-w-sm) berisi form

FORM REGISTER:
- Field 1: Nama Lengkap Orang Tua / Wali (type=text, placeholder "Nama sesuai KTP", required)
- Field 2: Email Aktif (type=email, placeholder "email@contoh.com", required)
- Field 3: Nomor HP / WhatsApp (type=tel, placeholder "08xxxxxxxxxx", required)
- Field 4: Password (type=password + toggle show/hide, placeholder "Min. 8 karakter", required)
- Field 5: Konfirmasi Password (type=password, placeholder "Ulangi password", required)
- Tombol submit: "Buat Akun" (primary, full-width)
- Error banner: validasi password tidak sama / kurang dari 8 karakter

LINK: "Sudah punya akun? Masuk" → /masuk
FOOTER: link "← Kembali ke beranda" → /

---

## PAGE 10: Formulir Pendaftaran (5 Langkah)
URL: /daftar
AKSES: Hanya setelah login (private)

LAYOUT: Background krem/sand
HEADER: Bar putih tipis — logo M + teks "Formulir Pendaftaran"

PROGRESS STEPPER (horizontal, 5 langkah):
- Step 1: Data Calon Santri
- Step 2: Data Orang Tua
- Step 3: Pilihan Lembaga
- Step 4: Upload Dokumen
- Step 5: Bayar & Kirim
- Visual: lingkaran bernomor (done = centang + primary, active = primary + ring, todo = abu)
- Connector: garis horizontal antar step

AREA KONTEN (card putih):

### STEP 1 — Data Calon Santri:
- Nama Lengkap (text, required)
- NIK (text, required)
- Tempat Lahir (text, required)
- Tanggal Lahir (date, required)
- Jenis Kelamin (radio: Laki-laki / Perempuan)
- Asal Sekolah (text, required)
- Kelas Asal (text, required)

### STEP 2 — Data Orang Tua:
- Nama Ayah (text, required)
- Nama Ibu (text, required)
- No. HP / WhatsApp (tel, pre-fill dari akun, required)
- Email Orang Tua (email, pre-fill dari akun, required)
- Alamat Lengkap (textarea, required)

### STEP 3 — Pilihan Lembaga:
- Pilih Lembaga (select: MTs / MA / MI / RA, required)
- Pilih Jalur Masuk (select dari data jalur yang aktif, required)
- Pilih Gelombang (select dari data gelombang yang buka, required)
- Info biaya formulir muncul setelah jalur dipilih

### STEP 4 — Upload Dokumen:
- Daftar dokumen wajib (dari konfigurasi)
- Setiap dokumen: nama + tombol "Upload" → trigger file picker
- Setelah upload: nama file + ukuran file + tombol hapus
- Validasi: minimal 2 dokumen harus diupload
- Tipe file: PDF, JPG, PNG

### STEP 5 — Konfirmasi & Bayar:
- Ringkasan data: nama calon, lembaga, jalur, dokumen yang diupload
- Pilihan metode bayar (radio): QRIS / Virtual Account / Transfer Manual
- Biaya formulir ditampilkan
- Tombol "Simulasikan Bayar" → loading 1.8 detik → status bayar berhasil
- Jika biaya = 0: langsung bisa submit tanpa bayar

NAVIGASI BAWAH:
- Tombol "Kembali" (outline) — tidak ada di step pertama
- Tombol "Lanjut" (primary) — disabled jika validasi step belum terpenuhi
- Di step terakhir: tombol "Kirim Pendaftaran" (primary) — loading saat submit

---

## PAGE 11: Status Pendaftaran
URL: /status
AKSES: Hanya setelah login (private)

LAYOUT: Background krem/sand
HEADER BAR (sticky): logo M + "Portal Pendaftaran" di kiri | Tombol "Keluar" di kanan

SECTION — Kartu Profil:
- Avatar lingkaran (ikon User)
- Nama lengkap akun
- Email akun

KONDISI A — Sudah Ada Pendaftaran:

KARTU STATUS:
- Kiri: label "Nomor Pendaftaran" + nomor (bold)
- Kanan: Badge status berwarna:
  - Draft = abu
  - Terkirim = biru
  - Dokumen Kurang = oranye
  - Dokumen Lengkap = teal
  - Ujian Dijadwalkan = ungu
  - Ujian Selesai = biru
  - Lulus = hijau
  - Tidak Lulus = merah
  - Daftar Ulang = hijau
  - Santri Aktif = hijau
- Grid 2x2 info: Lembaga | Gelombang | Tanggal Daftar | Nama Calon Santri

KARTU DOKUMEN:
- Judul "Dokumen"
- Daftar per dokumen: nama dokumen + badge status (Diterima=hijau / Ditolak=merah / Menunggu=abu)

KARTU KHUSUS — Jika status DAFTAR_ULANG (hijau muda):
- Judul "Selamat! Anda Dinyatakan Lulus"
- Info uang pangkal
- Tombol "Konfirmasi Daftar Ulang →"

KARTU KHUSUS — Jika status AKTIF (biru muda):
- Judul "Selamat Datang di Pesantren Madinatunnajah!"
- NIS santri

KONDISI B — Belum Ada Pendaftaran:
- Card putih centered: ikon FileText + "Belum Ada Pendaftaran" + teks + Tombol "Mulai Pendaftaran" → /daftar

---

# KELOMPOK 3 — PORTAL ORANG TUA
# 11 halaman (1 login + layout + 9 konten)
# Layout: Navbar atas dengan menu horizontal (desktop) + bottom nav (mobile)

## SHARED LAYOUT: OrtuLayout

HEADER/NAVBAR (sticky):
- Logo M (primary biru) + "Portal Orang Tua"
- Nav horizontal desktop: Dashboard | Tagihan | Wallet | Izin | Akademik | Boarding | Daftar Ulang
- Kanan: nama user yang login + tombol logout
- Mobile: 5 item di bottom navigation bar (fixed di bawah layar)

---

## PAGE 12: Login Orang Tua
URL: /ortu/login

LAYOUT: Fullscreen centered, background abu-abu muda
- Logo M + judul "Portal Orang Tua" + nama pesantren
- Card putih berisi form login

FORM LOGIN:
- Field: Email (type=email, required)
- Field: Password (type=password + toggle show/hide, required)
- Tombol: "Masuk" (primary, full-width)
- Error banner jika gagal

DEMO BOX (kuning muda):
- 3 chip akun demo: nama akun orang tua (klik = auto-fill email)
- Password: apapun

LINK: "← Kembali ke beranda"

---

## PAGE 13: Dashboard Orang Tua
URL: /ortu/dashboard

SECTION — Header:
- Sapaan: "Selamat datang," + nama orang tua
- Selector santri (dropdown) — muncul jika orang tua punya lebih dari 1 santri

SECTION — Kartu Santri Aktif:
- Background primary (biru)
- Label "Santri Aktif"
- Nama lengkap santri (besar)
- Kelas · Lembaga · NIS: [nomor]

SECTION — Banner Peringatan (opsional):
- Muncul jika dokumen santri (foto/akta/KK) belum lengkap
- Background kuning muda, ikon peringatan
- Teks "Berkas belum lengkap"
- Tombol "Lengkapi →" → /ortu/daftar-ulang

SECTION — Widget Cards (2x2 grid):
- Card 1 (Tagihan Pending): ikon CreditCard merah, jumlah tagihan belum bayar, total nominal → klik ke /ortu/tagihan
- Card 2 (Saldo Wallet): ikon Wallet hijau, nominal saldo → klik ke /ortu/wallet
- Card 3 (Kehadiran): ikon Calendar biru, persentase kehadiran bulan ini → klik ke /ortu/akademik
- Card 4 (Izin Aktif): ikon Shield ungu, jumlah izin aktif → klik ke /ortu/izin

SECTION — Pengumuman:
- Daftar 2 pengumuman (demo/hardcode sementara)
- Setiap item: judul + isi + tanggal, border kiri biru
- Badge "Demo" di header section

---

## PAGE 14: Tagihan
URL: /ortu/tagihan

HEADER:
- Judul "Tagihan"
- Selector santri (dropdown) jika multi-anak

FILTER:
- Dropdown filter status: Semua / UNPAID / PARTIAL / PAID / OVERDUE / WAIVED

LIST TAGIHAN (vertical stack):
Setiap kartu tagihan:
- Atas kiri: nama tagihan (contoh: SPP Maret 2026)
- Atas kiri bawah: Jatuh tempo: [tanggal]
- Atas kanan: Badge status berwarna:
  - UNPAID = merah
  - OVERDUE = merah gelap
  - PARTIAL = kuning
  - PAID = hijau
  - WAIVED = abu
- Bawah kiri: nominal besar (bold) + jika partial: "Sudah dibayar: Rp..."
- Bawah kanan (jika UNPAID/OVERDUE/PARTIAL):
  - Tombol "Upload Bukti" (outline) → buka modal upload
  - Tombol "Bayar Online" (primary) → buka modal bayar

STATE KOSONG: teks "Tidak ada tagihan untuk ditampilkan"

MODAL BAYAR ONLINE:
- Judul "Bayar Online"
- Info tagihan (nama + nominal)
- Pilihan metode (radio list): VA BCA / VA Mandiri / VA BRI / QRIS / GoPay / OVO / DANA (tiap item ada badge "Simulasi")
- Tahap 1: Tombol "Lihat Instruksi Pembayaran"
- Tahap 2 (setelah klik): Kotak info biru berisi instruksi + nomor virtual account (jika VA)
- Tombol "✓ Konfirmasi Sudah Bayar (Demo)" (hijau) — mengubah status tagihan ke PAID
- Tombol "Tutup"

MODAL UPLOAD BUKTI:
- Judul "Upload Bukti Transfer"
- Area drag-drop: ikon Upload + teks + keterangan format file
- Tombol "Batal" + "Upload (Simulasi)"

---

## PAGE 15: Wallet Santri
URL: /ortu/wallet

HEADER:
- Judul "Wallet Santri"
- Selector santri (dropdown) jika multi-anak

SECTION — Kartu Saldo (background primary/biru):
- Ikon Wallet + nama santri
- Saldo besar (bold, putih)
- NIS santri
- Badge status wallet: AKTIF (hijau) atau DIBLOKIR (merah)

TABS (3 tab):
- Mutasi | Top Up | Pengaturan

### TAB MUTASI:
- Filter bulan (input type=month)
- List mutasi:
  - Setiap item: ikon ArrowUp (masuk/hijau) atau ArrowDown (keluar/merah), label transaksi, tanggal-waktu, nominal +/- berwarna
- STATE KOSONG: "Tidak ada mutasi"

### TAB TOP UP:
- Input nominal (number, placeholder "Minimal Rp 10.000")
- Quick amount chips: 50rb / 100rb / 200rb / 500rb (klik = isi input)
- Pilihan metode pembayaran (radio, sama seperti modal tagihan, ada badge "Demo")
- Tombol "Top Up (Simulasi)"
- Setelah berhasil: tampilan sukses dengan ✅ + tombol "Top Up Lagi"

### TAB PENGATURAN:
- 3 baris info (read-only):
  - Limit Harian: nilai atau "Tidak dibatasi"
  - Limit per Transaksi: nilai atau "Tidak dibatasi"
  - Status Wallet: AKTIF (hijau) atau nilai lain (merah)
- Teks info: "Untuk mengubah limit, hubungi staf pesantren."

---

## PAGE 16: Izin Santri
URL: /ortu/izin

HEADER: Judul "Izin Santri"

TABS (3 tab): Ajukan Izin | Status Izin | Histori

### TAB AJUKAN IZIN:
FORM dalam card (max-w-lg):
- Judul "Form Pengajuan Izin"
- Jenis Izin (select): Pulang / Sakit / Keluarga / Keperluan Akademik / Lainnya
- Tanggal Mulai (date, min=hari ini)
- Tanggal Selesai (date, min=tanggal mulai)
- Alasan (textarea, placeholder "Jelaskan alasan izin...", 3 baris)
- Tombol "Ajukan Izin" (primary, disabled jika form belum lengkap)
- Teks info: "Izin yang disetujui akan otomatis memperbarui status absensi santri"

### TAB STATUS IZIN:
- Daftar izin aktif (yang belum dibatalkan)
- Setiap item: jenis izin + rentang tanggal + alasan + badge status (MENUNGGU=kuning, DISETUJUI=hijau, DITOLAK=merah)
- Jika status MENUNGGU: link "Batalkan" (merah, kecil)
- STATE KOSONG: teks "Belum ada pengajuan izin aktif" + link "+ Ajukan Izin"

### TAB HISTORI:
- Semua izin termasuk yang dibatalkan
- Format list sederhana: jenis + rentang tanggal + alasan + badge status

---

## PAGE 17: Akademik
URL: /ortu/akademik

HEADER: Judul "Akademik"

TABS (4 tab): Jadwal | Nilai | Absensi | Rapor

### TAB JADWAL:
- Dikelompokkan per hari (Senin–Sabtu)
- Setiap hari: header baris abu-abu bertuliskan hari
- Di bawahnya: daftar slot pelajaran: jam mulai-selesai | nama mata pelajaran | ruangan
- STATE KOSONG: "Jadwal belum tersedia"

### TAB NILAI:
- Daftar nilai per mata pelajaran
- Setiap item: nama mapel di kiri, nilai akhir (badge hijau=lulus/merah=tidak lulus) + KKM di kanan
- Di bawah nilai: huruf nilai dan predikat (kecil, abu)
- STATE KOSONG: "Nilai belum tersedia"

### TAB ABSENSI:
Card Rekap Kehadiran:
- Judul + angka persentase besar (primary)
- Progress bar horizontal
- Grid 4 kolom: Hadir | Sakit | Izin | Alpha (masing-masing: angka + label)

### TAB RAPOR:
- Daftar rapor per semester
- Setiap item: ikon FileText + nama semester + nama kelas + badge status rapor (SIAP=hijau, DIBLOKIR=merah, DRAFT=kuning)
- Jika SIAP: tombol "Unduh" kecil (demo = alert)
- STATE KOSONG: "Rapor belum tersedia"

---

## PAGE 18: Boarding (Info Asrama)
URL: /ortu/boarding

HEADER: Judul "Info Boarding"

SECTION 1 — Info Kamar / Asrama:
- Ikon Home + judul
- Jika ada data kamar: grid 2 kolom: Asrama | Kamar (nama-nama)
- Jika tidak ada data: placeholder abu-abu, ikon Info, teks "Data kamar belum tersedia", badge dependency kuning

SECTION 2 — Shortcut Izin:
- Card yang bisa diklik (full-width) → /ortu/izin
- Ikon Shield ungu, judul "Ajukan / Lihat Izin", deskripsi, panah →

SECTION 3 — Catatan Kesehatan:
- Ikon Heart merah + judul
- Placeholder abu-abu: ikon besar, teks "Catatan kesehatan akan tersedia setelah modul Boarding selesai", badge dependency

---

## PAGE 19: Beasiswa
URL: /ortu/beasiswa

HEADER:
- Judul "Beasiswa"
- Tombol "Ajukan Beasiswa" (primary) → buka modal

STATE KOSONG (belum ada pengajuan):
- Ikon FileText besar
- Teks "Belum ada pengajuan beasiswa"
- Link "+ Ajukan Beasiswa"

STATE BERISI:
- Daftar card pengajuan:
  - Jenis beasiswa (judul)
  - Nama santri
  - Alasan pengajuan (teks)
  - Catatan admin (jika ada, kotak biru kecil)
  - Badge status: MENUNGGU=kuning / DISETUJUI=hijau / DITOLAK=merah
  - Tanggal pengajuan (kecil, abu)

MODAL AJUKAN BEASISWA:
- Judul "Ajukan Beasiswa"
- Pilih santri (select) — muncul jika multi-anak
- Jenis Beasiswa (select): Beasiswa Penuh / Parsial / Keringanan SPP / Prestasi / Bantuan Ekonomi
- Alasan Pengajuan (textarea, 4 baris)
- Area upload dokumen pendukung (drag-drop, demo)
- Tombol "Batal" + "Ajukan"

---

## PAGE 20: Laporan
URL: /ortu/laporan

HEADER:
- Judul "Laporan"
- Subtitle: nama santri + kelas
- Tombol "Unduh (Demo)" dengan ikon download

SECTION 1 — Ringkasan Kehadiran:
- Judul + ikon BarChart2
- Angka persentase besar + progress bar horizontal
- Teks: "X hadir dari Y pertemuan"
- Jika < 80%: banner peringatan merah "⚠️ Kehadiran di bawah 80%"

SECTION 2 — Nilai Rata-rata per Mapel:
- Judul
- Angka rata-rata keseluruhan (besar) + label "rata-rata keseluruhan"
- List per mapel: nama mapel | progress bar (hijau=lulus/merah=tidak) | nilai angka
- STATE KOSONG: "Nilai belum tersedia"

SECTION 3 — Ringkasan Keuangan:
- Judul
- Grid 2 kolom:
  - Terlunasi: nominal (hijau)
  - Outstanding: nominal (merah jika ada, abu jika 0)

---

## PAGE 21: Daftar Ulang
URL: /ortu/daftar-ulang

HEADER: Judul "Konfirmasi Daftar Ulang"

SECTION — Form atau Info:
(Halaman konfirmasi daftar ulang setelah santri dinyatakan lulus)
- Info santri yang perlu daftar ulang
- Form konfirmasi: field-field konfirmasi kehadiran
- Tombol "Konfirmasi" (primary)

---

# KELOMPOK 4 — PORTAL SANTRI
# 10 halaman (1 login + layout + 9 konten)
# Layout: Navbar atas + Sidebar kiri (desktop) + Bottom nav (mobile)

## SHARED LAYOUT: SantriLayout

HEADER/NAVBAR (sticky):
- Logo S (emerald/hijau) + "Student Portal"
- Kanan: nama santri + NIS + kelas (hidden di mobile) + tombol logout

SIDEBAR KIRI (desktop, lebar 192px):
- Card putih dengan rounded corners
- 9 item navigasi dengan ikon:
  1. Dashboard (LayoutDashboard)
  2. Nilai & Akademik (BookOpen)
  3. Absensi (CalendarCheck)
  4. Wallet (Wallet)
  5. LMS — badge "Beta" (Monitor)
  6. Izin (Shield)
  7. Boarding (Home)
  8. Pengumuman (Bell)
  9. Kalender (Calendar)
- Active state: background emerald muda, teks emerald

BOTTOM NAV (mobile, 5 item): Dashboard | Nilai | Absensi | Wallet | LMS

---

## PAGE 22: Login Santri
URL: /santri/masuk

LAYOUT: Fullscreen centered, background abu-abu muda
- Logo S (emerald) + judul "Student Portal" + nama pesantren
- Card putih berisi form login

FORM LOGIN:
- Field: Email / NIS (text, required)
- Field: Password (type=password + toggle, required)
- Tombol: "Masuk" (emerald/primary, full-width)
- Error banner jika gagal

DEMO BOX (hijau muda):
- 3 chip akun santri demo (klik = auto-fill)
- Password: apapun

---

## PAGE 23: Dashboard Santri
URL: /santri/dashboard

SECTION — Header Card (gradient emerald-teal):
- Tanggal hari ini (nama hari + tanggal lengkap)
- "Assalamu'alaikum, [Nama depan santri]"
- 3 badge: NIS | Kelas | Lembaga

SECTION — Widget Cards (2x2 grid):
- Card 1 (Jadwal Hari Ini): ikon BookOpen biru, nama mapel + jam (jika ada jadwal hari ini), atau "Tidak ada jadwal"
- Card 2 (Saldo Wallet): ikon Wallet emerald, nominal saldo, status wallet
- Card 3 (Kehadiran Bulan Ini): ikon CalendarCheck kuning, persentase + progress bar (hijau≥80%/kuning≥60%/merah<60%)
- Card 4 (Hafalan Terbaru): ikon Star ungu, nama surah + ayat, badge status hafalan

SECTION — Tugas & Ujian Mendatang:
- Header + badge "LMS — Segera Hadir" (kuning)
- Placeholder: "Fitur tugas dan ujian online akan tersedia setelah LMS selesai."

SECTION — Pengumuman Terbaru:
- Header + badge "CMS P3" (abu)
- 3 item dummy pengumuman (hardcode): judul + teks "Konten akan tersedia setelah CMS P3 selesai"

---

## PAGE 24: Nilai & Akademik
URL: /santri/nilai

TABS: Nilai | Remedial | Rapor

### TAB NILAI:
- Selector semester (dropdown)
- List per mata pelajaran:
  - Nama mapel
  - Nilai komponen: Tugas / UTS / UAS / Praktik (masing-masing ada nilainya)
  - Nilai Akhir (besar, bold) + badge lulus/tidak lulus
  - Predikat + huruf nilai

### TAB REMEDIAL:
- List mapel yang perlu remedial
- Setiap item: nama mapel + nilai asli + jadwal remedial + status

### TAB RAPOR:
- List rapor per semester
- Setiap item: nama semester + status + tombol Unduh (jika SIAP, demo)

---

## PAGE 25: Absensi
URL: /santri/absensi

SECTION — Rekap Bulanan:
- Selector bulan
- 4 angka statistik: Hadir | Sakit | Izin | Alpha
- Progress bar kehadiran + persentase

SECTION — Detail Per Tanggal:
- List atau kalender per hari
- Setiap item: tanggal + hari + status (badge berwarna)

---

## PAGE 26: Wallet
URL: /santri/wallet

SECTION — Kartu Saldo:
- Background emerald
- Nama santri + NIS
- Nominal saldo (besar, putih)
- Status wallet (AKTIF/DIBLOKIR)

TABS: Mutasi | Riwayat Belanja

### TAB MUTASI:
- Filter bulan
- List transaksi: ikon naik/turun + label + tanggal + nominal berwarna

### TAB RIWAYAT BELANJA:
- List pembelian di kantin/koperasi pesantren
- Setiap item: nama produk + outlet + tanggal + nominal

---

## PAGE 27: LMS (Learning Management System)
URL: /santri/lms

LAYOUT: Halaman skeleton dengan badge "Beta"

4 SECTION dengan badge "Segera Hadir":
- Materi Pelajaran
- Tugas
- Ujian Online
- Forum Diskusi

Setiap section: ikon + judul + teks "Fitur ini sedang dalam pengembangan"

---

## PAGE 28: Izin
URL: /santri/izin

TABS: Ajukan | Status | QR Gate Pass

### TAB AJUKAN:
FORM:
- Jenis izin (select): Pulang / Kegiatan / Sakit / Lainnya
- Tanggal Mulai (date)
- Tanggal Selesai (date)
- Alasan (textarea)
- Tombol "Ajukan Izin" (emerald)

### TAB STATUS:
- Daftar izin yang diajukan santri
- Setiap item: jenis + rentang tanggal + alasan + badge status
- Jika MENUNGGU: tombol "Batalkan"

### TAB QR GATE PASS:
- Muncul jika ada izin yang DISETUJUI
- QR Code besar (representasi teks) sebagai bukti izin
- Info: nama santri + NIS + rentang izin + tujuan
- Teks: "Tunjukkan QR ini ke petugas gerbang"

---

## PAGE 29: Boarding
URL: /santri/boarding

TABS: Kamar | Kegiatan | Disiplin | Kesehatan

### TAB KAMAR:
- Info kamar: nama asrama + nomor kamar + lantai + kapasitas
- Daftar teman sekamar (nama)

### TAB KEGIATAN:
- List kegiatan asrama (nama + waktu + status kehadiran santri)

### TAB DISIPLIN:
- Total poin pelanggaran
- List pelanggaran: tanggal + jenis + poin + catatan musyrif

### TAB KESEHATAN:
- Riwayat kunjungan UKS: tanggal + keluhan + tindakan

(Semua tab bisa ada placeholder jika data belum tersedia)

---

## PAGE 30: Pengumuman
URL: /santri/pengumuman

LAYOUT: List pengumuman (sementara hardcode/dummy)

HEADER: Judul "Pengumuman"

LIST:
- 5 item dummy (judul pengumuman)
- Setiap item: judul + teks "Konten akan tersedia setelah CMS P3 selesai"
- Badge "CMS P3" di header

---

## PAGE 31: Kalender Akademik
URL: /santri/kalender

SECTION — List Event (dari db.eventKalender):
- Dikelompokkan per bulan
- Setiap event: tanggal + nama event + jenis (Libur/Ujian/Kegiatan) dengan badge warna berbeda
  - Libur = merah
  - Ujian = biru
  - Kegiatan = hijau

---

# KELOMPOK 5 — PORTAL KARYAWAN
# 7 halaman (1 login + layout + 6 konten)
# Layout: Navbar atas + Sidebar kiri (desktop) + Bottom nav (mobile)

## SHARED LAYOUT: KaryawanLayout

HEADER/NAVBAR (sticky):
- Logo K (biru gelap / blue-700) + "Portal Karyawan"
- Kanan: nama karyawan + jabatan + departemen + tombol logout

SIDEBAR KIRI (desktop, lebar 192px):
- Card putih
- 6 item navigasi:
  1. Dashboard (LayoutDashboard)
  2. Profil Saya (User)
  3. Dokumen (FileText)
  4. Absensi (CalendarCheck)
  5. Cuti & Izin (Umbrella)
  6. Slip Gaji (DollarSign)
- Active state: background biru muda, teks biru

BOTTOM NAV (mobile): semua 6 item

---

## PAGE 32: Login Karyawan
URL: /karyawan/masuk

LAYOUT: Fullscreen centered, background abu-abu muda
- Logo K (biru) + judul "Portal Karyawan" + nama pesantren
- Card putih berisi form login

FORM LOGIN:
- Field: Email (type=email, required)
- Field: Password (type=password + toggle, required)
- Tombol: "Masuk" (biru/blue-700, full-width)
- Error banner jika gagal

DEMO BOX (biru muda):
- 4 chip akun karyawan demo (klik = auto-fill)
- Password: apapun

---

## PAGE 33: Dashboard Karyawan
URL: /karyawan/dashboard

SECTION — Welcome Card:
- Sapaan + nama karyawan
- Info jabatan + departemen + masa kerja

SECTION — Notifikasi Dokumen Pending (opsional):
- Banner kuning jika ada dokumen yang perlu diupload

SECTION — Info Jabatan:
- Kartu: jabatan + departemen + status karyawan (Tetap/Kontrak/Honorer) + tanggal bergabung

SECTION — Quick Links (grid 2x2):
- Link ke Absensi (Check-in/out hari ini)
- Link ke Cuti (saldo cuti)
- Link ke Slip Gaji (slip terakhir)
- Link ke Profil

---

## PAGE 34: Profil Karyawan
URL: /karyawan/profil

TABS (3 tab): Data Diri | Riwayat Jabatan | Pelatihan

### TAB DATA DIRI:
- Foto profil (avatar bulat)
- Field read-only: Nama, NIK, Tempat/Tgl Lahir, Jenis Kelamin
- Field read-only: Email, No. HP, Alamat
- Field read-only: Jabatan, Departemen, Status Karyawan
- Tombol "Edit Profil" (jika fitur edit tersedia)

### TAB RIWAYAT JABATAN:
- Timeline riwayat jabatan: jabatan lama → jabatan baru, tanggal, keterangan

### TAB PELATIHAN:
- List pelatihan yang pernah diikuti
- Setiap item: nama pelatihan + penyelenggara + tanggal + status sertifikat

---

## PAGE 35: Dokumen Karyawan
URL: /karyawan/dokumen

SECTION — Summary Cards:
- Total dokumen + dokumen pending + dokumen aktif

SECTION — List Dokumen:
- Setiap item: nama dokumen (KTP, NPWP, Kontrak, dll) + status (VALID/PENDING/KADALUARSA) + tombol unduh/lihat
- Tombol "Upload Dokumen" (outline) per item yang belum ada

MODAL UPLOAD:
- Judul + field nama dokumen
- Area drag-drop
- Tombol "Batal" + "Upload (Simulasi)"

---

## PAGE 36: Absensi Karyawan
URL: /karyawan/absensi

SECTION — Check-In/Out Hari Ini:
- Kartu besar dengan waktu saat ini
- Tombol "Check In" (hijau besar) — jika belum check in
- Jika sudah check in: waktu check in + Tombol "Check Out" (merah)
- Status: TEPAT_WAKTU atau TERLAMBAT (jika check in > 07:30)

SECTION — Riwayat Absensi:
- Filter bulan (dropdown)
- List per hari: tanggal + jam masuk + jam keluar + status (badge berwarna)
- STATUS: HADIR=hijau, TERLAMBAT=kuning, IZIN=biru, ALPHA=merah

---

## PAGE 37: Cuti & Izin Karyawan
URL: /karyawan/cuti

TABS (3 tab): Cuti | Izin Harian | Saldo Cuti

### TAB CUTI:
- Tombol "Ajukan Cuti"
- List pengajuan cuti:
  - Jenis cuti + tanggal mulai-selesai + alasan + status
  - Badge status: MENUNGGU=kuning / DISETUJUI=hijau / DITOLAK=merah

MODAL AJUKAN CUTI:
- Jenis Cuti (select dari db.jenisCuti): Tahunan / Sakit / Melahirkan
- Tanggal Mulai (date)
- Tanggal Selesai (date)
- Alasan (textarea)
- Tombol "Ajukan"

### TAB IZIN HARIAN:
- Tombol "Ajukan Izin Harian"
- List izin: tanggal + jam mulai-selesai + alasan + status

MODAL AJUKAN IZIN HARIAN:
- Tanggal
- Jam Mulai + Jam Selesai
- Alasan
- Tombol "Ajukan"

### TAB SALDO CUTI:
- Kartu per jenis cuti: nama jenis + total hak + terpakai + sisa
- Progress bar sisa cuti

---

## PAGE 38: Slip Gaji
URL: /karyawan/slip-gaji

SECTION — Riwayat Slip Gaji:
- Hanya menampilkan slip dengan status FINAL
- Summary total: total gaji diterima (semua slip)
- List slip per periode:
  - Nama periode (contoh: "Februari 2026")
  - Total gaji bersih (bold)
  - Badge status: FINAL (hijau)
  - Tombol "Lihat Detail" → buka modal

MODAL DETAIL SLIP GAJI:
- Judul: "Slip Gaji [Nama Periode]"
- Nama karyawan + jabatan
- Gaji Pokok
- Tunjangan (per komponen): nama + nominal
- Potongan (per komponen): nama + nominal
- Garis pemisah
- Total Gaji Bersih (besar, bold)
- Tombol "Cetak" (demo)

---

# CATATAN UNTUK STITCH

1. WARNA PRIMER PER PORTAL:
   - Website publik: green-700 (#15803d)
   - Portal Orang Tua: blue-600 (#2563eb)
   - Portal Santri: emerald-600 (#059669)
   - Portal Karyawan: blue-700 (#1d4ed8)

2. KOMPONEN BERULANG:
   - Badge status: rounded-full, xs font, warna sesuai status
   - Card: bg-white, border, rounded-xl, shadow-sm
   - Input field: border-gray-300, rounded-lg, px-3 py-2.5, focus ring primary
   - Tombol primary: rounded-lg, font-medium, hover lebih gelap
   - Tombol outline: border-gray-300, teks abu, hover bg-gray-50
   - Empty state: ikon besar abu + teks abu + subtitle + CTA kecil

3. LAYOUT PATTERN:
   - Website publik: max-width konten (max-w-5xl atau max-w-3xl), centered
   - Portal (Ortu/Santri/Karyawan): sidebar kiri 192px + konten kanan (flex, gap)
   - Mobile: bottom navigation bar (fixed), sidebar disembunyikan

4. MODAL PATTERN:
   - Overlay: bg-black/40
   - Card modal: max-w-md, bg-white, rounded-xl, p-6
   - Header: judul (font-semibold) + optional close button
   - Footer: tombol Batal (outline) + tombol Aksi (primary)

5. NAVIGASI AKTIF:
   - Active nav item mendapat bg-[primary-50] dan teks [primary-700]
   - Non-active: teks abu, hover bg-gray-100

6. LOADING STATE:
   - Tombol: spinner Loader2 + teks "Memproses..."
   - Selalu disable tombol saat loading

7. ERROR STATE:
   - Banner merah muda di atas form
   - Teks error singkat dan spesifik

8. FONT:
   - Teks Arab: font-arabic (khusus)
   - Semua teks UI: font sans-serif standar

9. SEMUA FIELD WAJIB TETAP ADA:
   - Jangan hapus atau gabung field yang berbeda
   - Jangan ubah urutan tab dalam satu halaman
   - Jangan ubah urutan item navigasi
