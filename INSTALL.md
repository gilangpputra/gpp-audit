# Panduan Instalasi Lokal — Pesantren OS
> Untuk pengguna macOS dan Windows · Tidak perlu keahlian teknis

---

## Sebelum Mulai

Panduan ini akan memandu kamu menginstal **Pesantren OS** di laptop sendiri.
Estimasi waktu: **± 20–30 menit**.

Yang akan diinstall:

| Komponen | Fungsi |
|----------|--------|
| **Node.js** | Menjalankan aplikasi web |
| **Git** | Mengunduh kode aplikasi |
| **PostgreSQL** | Database (tempat penyimpanan data) |
| **Aplikasi** | Panel staf + Portal publik + API |

---

## Langkah 1 — Install Node.js

Node.js adalah program yang dibutuhkan untuk menjalankan Pesantren OS.

### macOS

1. Buka browser, pergi ke [nodejs.org](https://nodejs.org)
2. Klik tombol **"20.x.x LTS"** (bukan yang "Current")
3. File `.pkg` akan terunduh — klik dua kali untuk membuka
4. Ikuti wizard instalasi sampai selesai (klik "Continue" terus, lalu "Install")

### Windows

1. Buka browser, pergi ke [nodejs.org](https://nodejs.org)
2. Klik tombol **"20.x.x LTS"** (bukan yang "Current")
3. File `.msi` akan terunduh — klik dua kali untuk membuka
4. Centang **"I accept the terms"**, klik "Next" terus sampai selesai

### Verifikasi Instalasi

Buka **Terminal** (macOS) atau **Command Prompt** (Windows), lalu ketik:

```
node -v
```

✅ Hasilnya harus seperti ini: `v20.x.x`

> **Cara buka Terminal:**
> - macOS: tekan `Cmd + Space`, ketik "Terminal", Enter
> - Windows: tekan tombol Windows, ketik "cmd", Enter

---

## Langkah 2 — Install Git

Git digunakan untuk mengunduh kode aplikasi dari internet.

### macOS

1. Buka browser, pergi ke [git-scm.com/download/mac](https://git-scm.com/download/mac)
2. Klik link download untuk **macOS**
3. Jalankan installer, ikuti wizard sampai selesai

> **Alternatif macOS:** Jika diminta install "Xcode Command Line Tools" saat kamu mengetik `git` di Terminal — pilih **Install**. Git sudah termasuk di dalamnya.

### Windows

1. Buka browser, pergi ke [git-scm.com/download/win](https://git-scm.com/download/win)
2. Klik tombol download untuk Windows
3. Jalankan installer — klik "Next" terus tanpa perlu ubah apapun, lalu "Install"

### Verifikasi Instalasi

```
git --version
```

✅ Hasilnya harus seperti ini: `git version 2.x.x`

---

## Langkah 3 — Install PostgreSQL (Database)

PostgreSQL adalah tempat penyimpanan semua data Pesantren OS.

### macOS

1. Buka browser, pergi ke [postgresql.org/download/macosx](https://www.postgresql.org/download/macosx/)
2. Klik **"Download the installer"** (akan diarahkan ke enterprisedb.com)
3. Unduh versi **PostgreSQL 16** untuk macOS
4. Jalankan file `.dmg` yang terunduh
5. Ikuti wizard instalasi:

   | Langkah | Yang Harus Diisi |
   |---------|-----------------|
   | Installation Directory | Biarkan default, klik "Next" |
   | Select Components | Centang semua, klik "Next" |
   | Data Directory | Biarkan default, klik "Next" |
   | **Password** | Ketik: `postgres` |
   | **Port** | Pastikan: `5432` |
   | Locale | Biarkan default, klik "Next" |

6. Klik "Next" → "Finish"

### Windows

1. Buka browser, pergi ke [postgresql.org/download/windows](https://www.postgresql.org/download/windows/)
2. Klik **"Download the installer"**
3. Unduh versi **PostgreSQL 16** untuk Windows x86-64
4. Jalankan file `.exe` yang terunduh
5. Ikuti wizard instalasi (sama seperti macOS di atas):

   | Langkah | Yang Harus Diisi |
   |---------|-----------------|
   | Installation Directory | Biarkan default, klik "Next" |
   | Select Components | Centang semua, klik "Next" |
   | Data Directory | Biarkan default, klik "Next" |
   | **Password** | Ketik: `postgres` |
   | **Port** | Pastikan: `5432` |
   | Locale | Biarkan default, klik "Next" |

6. Klik "Next" → "Finish"

> ⚠️ **Penting:** Pastikan password-nya `postgres` (huruf kecil semua). Ini akan dipakai nanti.

---

## Langkah 4 — Buat Database

Setelah PostgreSQL terinstal, kita perlu membuat database untuk aplikasi.

1. Buka aplikasi **pgAdmin** — ini otomatis terinstal bersama PostgreSQL
   - macOS: cari di Launchpad atau folder Applications
   - Windows: cari di Start Menu → PostgreSQL → pgAdmin

2. pgAdmin akan terbuka di browser. Saat diminta **Master Password**, masukkan password sesukamu (ini untuk pgAdmin, bukan untuk database).

3. Di panel kiri, klik segitiga kecil di sebelah **"Servers"** untuk expand

4. Klik kanan **"PostgreSQL 16"** → pilih **"Connect Server"**

5. Masukkan password: `postgres` → klik **OK**

6. Setelah terhubung, klik kanan **"Databases"** → pilih **"Create"** → **"Database..."**

7. Di kolom **"Database"**, ketik: `pesantren_os`

8. Klik **"Save"**

✅ Database `pesantren_os` sekarang sudah ada di daftar.

---

## Langkah 5 — Unduh Aplikasi

Sekarang kita unduh kode Pesantren OS ke laptop kamu.

1. Buka Terminal (macOS) atau Command Prompt (Windows)

2. Ketik perintah berikut satu per satu, tekan Enter setelah masing-masing:

```
git clone https://github.com/USERNAME/pesantren-os.git pesantren-os
```

> ⚠️ Ganti `https://github.com/USERNAME/pesantren-os.git` dengan URL repository yang diberikan.

3. Masuk ke folder aplikasi:

```
cd pesantren-os
```

4. Install semua dependensi aplikasi:

```
npm install
```

> Proses ini membutuhkan waktu 2–5 menit. Tunggu sampai selesai.

✅ Selesai jika tidak ada pesan error merah.

---

## Langkah 6 — Konfigurasi Aplikasi

Aplikasi membutuhkan file konfigurasi untuk terhubung ke database.

1. Masuk ke folder API:

   **macOS / Terminal:**
   ```
   cd _brief/api
   ```

   **Windows / Command Prompt:**
   ```
   cd _brief\api
   ```

2. Salin file konfigurasi contoh:

   **macOS:**
   ```
   cp .env.example .env
   ```

   **Windows:**
   ```
   copy .env.example .env
   ```

3. Buka file `.env` yang baru dibuat:
   - macOS: `open .env` lalu pilih TextEdit, atau gunakan aplikasi apapun
   - Windows: `notepad .env`

4. **Hapus semua isinya** dan ganti dengan teks berikut (copy-paste seluruhnya):

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pesantren_os

PORT=3001
NODE_ENV=development

CORS_ORIGINS=http://localhost:5173,http://localhost:5174

JWT_SECRET_PLATFORM=local-dev-secret-platform
JWT_SECRET_STAF=local-dev-secret-staf
JWT_SECRET_CALON_SANTRI=local-dev-secret-calon-santri
JWT_SECRET_ORTU=local-dev-secret-ortu
JWT_SECRET_SANTRI=local-dev-secret-santri
JWT_SECRET_KARYAWAN=local-dev-secret-karyawan

JWT_EXPIRY_PLATFORM=8h
JWT_EXPIRY_STAF=8h
JWT_EXPIRY_PORTAL=30d

PLATFORM_ADMIN_EMAIL=pesantrenos@skymavericks.studio
PLATFORM_ADMIN_PASSWORD=password
```

5. Simpan file (Cmd+S / Ctrl+S)

> ⚠️ Konfigurasi ini hanya untuk laptop lokal. **Jangan dipakai di server produksi.**

---

## Langkah 7 — Setup Database

Sekarang kita buat semua tabel dan akun admin pertama.

Pastikan kamu masih di dalam folder `_brief/api`. Jika tidak, jalankan lagi:

```
cd _brief/api
```

Jalankan perintah ini satu per satu:

**1. Buat semua tabel database:**
```
npm run db:migrate
```

✅ Berhasil jika muncul pesan seperti: `migrations applied` atau tidak ada error.

**2. Buat akun admin pertama:**
```
npm run seed:admin
```

✅ Berhasil jika muncul pesan seperti: `Admin seeded` atau `Platform admin created`.

---

## Langkah 8 — Jalankan Aplikasi

Aplikasi terdiri dari 4 bagian yang harus dijalankan sekaligus. Kamu perlu **4 jendela Terminal/Command Prompt yang berbeda**.

---

### Terminal 1 — Jalankan API (Server)

1. Buka Terminal / Command Prompt baru
2. Masuk ke folder API:

   **macOS:**
   ```
   cd pesantren-os/_brief/api
   ```
   **Windows:**
   ```
   cd pesantren-os\_brief\api
   ```
3. Jalankan:
   ```
   npm run dev
   ```

✅ Berhasil jika muncul: `Server running on port 3001`

---

### Terminal 2 — Jalankan Panel Staf

1. Buka Terminal / Command Prompt **baru** (jangan tutup Terminal 1)
2. Masuk ke folder aplikasi:
   ```
   cd pesantren-os
   ```
3. Jalankan:
   ```
   npm run dev:panel
   ```

✅ Berhasil jika muncul: `➜ Local: http://localhost:5174/`

---

### Terminal 3 — Jalankan Portal Publik

1. Buka Terminal / Command Prompt **baru** lagi (jangan tutup Terminal 1 dan 2)
2. Masuk ke folder aplikasi:
   ```
   cd pesantren-os
   ```
3. Jalankan:
   ```
   npm run dev:portal
   ```

✅ Berhasil jika muncul: `➜ Local: http://localhost:5173/`

---

### Terminal 4 — Jalankan Admin Panel

1. Buka Terminal / Command Prompt **baru** lagi (jangan tutup Terminal 1, 2, dan 3)
2. Masuk ke folder aplikasi:
   ```
   cd pesantren-os
   ```
3. Jalankan:
   ```
   npm run dev:admin
   ```

✅ Berhasil jika muncul URL di terminal (biasanya `http://localhost:5175/`)

---

## Langkah 9 — Login Pertama

Sekarang buka browser dan akses aplikasi:

| Aplikasi | URL | Untuk Siapa |
|----------|-----|-------------|
| **Panel Staf** | http://localhost:5174 | Admin, staf, guru |
| **Portal Publik** | http://localhost:5173 | Calon santri, orang tua |
| **Admin Panel** | http://localhost:5175 | Konfigurasi sistem |

### Login ke Panel Staf

1. Buka [http://localhost:5174](http://localhost:5174)
2. Masukkan email: `pesantrenos@skymavericks.studio`
3. Masukkan password: `password`
4. Klik **Login**

✅ Kamu akan masuk ke dashboard utama Pesantren OS.

> ⚠️ **Ganti password** setelah login pertama melalui menu Profil / Pengaturan Akun.

---

## Langkah 10 — Cara Menjalankan Ulang (Setiap Hari)

Setiap kali ingin menggunakan aplikasi, kamu perlu menjalankan ulang 3 Terminal di atas (Langkah 8). Database tidak perlu disetup ulang.

**Urutan yang benar:**
1. Jalankan Terminal 1 (API) dulu — tunggu sampai muncul port 3001
2. Baru jalankan Terminal 2 (Panel)
3. Lalu jalankan Terminal 3 (Portal)
4. Terakhir jalankan Terminal 4 (Admin)

**Untuk berhenti:** tekan `Ctrl + C` di masing-masing Terminal.

---

## Troubleshooting — Jika Ada Masalah

### Error: "port 5432 already in use" atau "address already in use"
> PostgreSQL sudah berjalan. Ini normal — tidak perlu diinstall ulang.
> Lanjut ke Langkah 4.

### Error: "npm: command not found" atau "'npm' is not recognized"
> Node.js belum terinstal dengan benar. Ulangi Langkah 1.
> Setelah install, tutup dan buka ulang Terminal.

### Error: "connection refused" saat buka aplikasi di browser
> Terminal 1 (API) belum berjalan. Buka Terminal 1 dan jalankan `npm run dev`.

### Error: "password authentication failed for user postgres"
> Password PostgreSQL salah. Pastikan isi file `.env` persis sama dengan Langkah 6.

### Error: "Cannot find module" atau "MODULE_NOT_FOUND"
> Dependencies belum terinstal. Masuk ke folder `pesantren-os` dan jalankan `npm install` lagi.

### Error: "ENOENT: no such file or directory, open '.env'"
> File `.env` belum dibuat. Ulangi Langkah 6.

### Halaman kosong / putih di browser
> Cek apakah ketiga Terminal berjalan tanpa error.
> Coba refresh browser dengan `Ctrl + Shift + R` (Windows) atau `Cmd + Shift + R` (macOS).

---

## Ringkasan URL Aplikasi

| URL | Aplikasi |
|-----|----------|
| http://localhost:3001 | API (tidak perlu dibuka, hanya untuk backend) |
| http://localhost:5174 | Panel Staf (admin, guru, keuangan, dll) |
| http://localhost:5173 | Portal Publik (calon santri, orang tua) |
| http://localhost:5175 | Admin Panel (konfigurasi sistem) |

---

*Panduan ini dibuat untuk Pesantren OS · Stack: React + Vite + Hono + Drizzle + PostgreSQL*
