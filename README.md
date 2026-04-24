# Pesantren OS — Monorepo

Sistem manajemen terpadu Pesantren Madinatunnajah.

## Struktur

```
pesantren-os/
├── apps/
│   ├── portal/          ← Portal Calon Santri (publik, port 5173)
│   └── panel/           ← Panel Internal Staf (port 5174)
└── packages/
    └── shared/          ← Types, Mock DB, Utils (shared antar app)
```

## Setup

```bash
# 1. Install semua dependency (dari root)
npm install

# 2. Jalankan Portal (terminal 1)
npm run dev:portal

# 3. Jalankan Panel (terminal 2)
npm run dev:panel
```

## Akun Demo

### Portal Calon Santri (localhost:5173)
| Email | Kondisi |
|-------|---------|
| ortu.ali@gmail.com | Sudah aktif sebagai santri |
| ortu.sari@gmail.com | Status daftar ulang (siap onboarding) |
| ortu.budi@gmail.com | Proses verifikasi dokumen |

Password: **apapun** (mock)

### Panel Internal (localhost:5174)
| Email | Role |
|-------|------|
| admin@madinatunnajah.ac.id | Super Admin |
| ppsb@madinatunnajah.ac.id | Koordinator PPSB |
| bendahara@madinatunnajah.ac.id | Bendahara |
| validasi@madinatunnajah.ac.id | Tim Validasi |

Password: **apapun** (mock)

## Halaman yang Sudah Ada

### Portal (/portal)
- `/` — Landing page pesantren
- `/masuk` — Login calon santri
- `/daftar-akun` — Registrasi akun baru
- `/daftar` — Formulir pendaftaran multi-step (4 langkah)
- `/status` — Dashboard status pendaftaran

### Panel (/panel)
- `/login` — Login staf
- `/dashboard` — Overview statistik + tunggakan + aktivitas
- `/ppsb/pendaftar` — Tabel semua pendaftar + filter
- `/ppsb/verifikasi` — Verifikasi dokumen (approve/reject)
- `/ppsb/seleksi` — Input nilai ujian + ranking
- `/ppsb/onboarding` — **Commit ke Buku Induk** (Domain 7 — baru)
- `/master/santri` — Buku Induk Santri
- `/finance/tagihan` — Tagihan per santri + wallet

## Arsitektur Mock DB

Semua data ada di `packages/shared/src/mock/db.ts`.
Foreign key konsisten. Ketika Supabase siap, hanya file ini yang diganti — tidak perlu refactor store.

```
akunCalonSantri → calonSantri → pendaftaran
                                    ↓
                              dokumenPendaftaran
                              hasilUjian
                              kelulusan
                                    ↓ (setelah onboarding)
                              masterSantri
                                    ↓
                              tagihan → pembayaran
                              wallet → transaksiWallet
```

## Sprint Plan

- **Minggu 1** ✅ Setup monorepo + Portal Calon Santri
- **Minggu 2** ✅ Panel Internal: PPSB lengkap + Onboarding + Master Santri
- **Minggu 3** Finance + Commerce POS + Polish demo
