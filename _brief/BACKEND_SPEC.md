# BACKEND SPEC — Pesantren OS
> Untuk Bobby. Stack target: Supabase (PostgreSQL) + Supabase Auth.
> Semua ID bertipe `string` di frontend. Di Supabase, pakai `uuid` atau `text`.
> Soft delete: semua entitas master pakai `is_active boolean` — jangan hard delete.

---

## KONVENSI UMUM

- Semua tabel punya `id text PRIMARY KEY`, `created_at timestamptz`, `updated_at timestamptz`
- Foreign key: field dengan suffix `_id` merujuk ke tabel lain
- Array/jsonb: field `[]` di TypeScript → `jsonb` di Postgres
- Enum: didefinisikan per tabel di bawah

---

## 1. AUTH & AKUN

### `staf` — akun internal panel
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| email | text UNIQUE | |
| password | text | hash |
| role | text | enum RoleStaf |
| is_active | boolean | |

**Enum RoleStaf:** `SUPER_ADMIN`, `KOORDINATOR_PPSB`, `PANITIA_PPSB`, `PENGUJI`, `BENDAHARA`, `TELLER`, `KEPALA_KEUANGAN`, `ADMIN_KEUANGAN`, `GURU`, `WALI_KELAS`, `ADMIN_AKADEMIK`, `KEPALA_SEKOLAH`, `PEMBINA_EKSKUL`, `GURU_TAHFIDZ`, `MUSYRIF`, `KEPALA_ASRAMA`, `SATPAM`, `PETUGAS_UKS`, `ADMIN_HR`, `MANAJER_PRODUKSI`, `KEPALA_UNIT_USAHA`, `KASIR`, `ADMIN_PROCUREMENT`, `ADMIN_ASET`, `PIMPINAN`

---

### `akun_calon_santri` — akun portal pendaftaran
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| email | text UNIQUE | |
| password | text | |
| pendaftaran_id | text | → pendaftaran.id |

---

### `akun_ortu` — akun portal orang tua
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| email | text UNIQUE | |
| password | text | |
| nama | text | |
| santri_ids | jsonb | array of masterSantri.id |

---

### `akun_santri` — akun portal santri aktif
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| email | text UNIQUE | |
| password | text | |
| santri_id | text | → master_santri.id |
| nis | text | |

---

### `akun_karyawan` — akun portal karyawan
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| email | text UNIQUE | |
| password | text | |
| karyawan_id | text | → karyawan.id |

---

## 2. PPSB

### `lembaga`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| kode | text |
| jenjang | text |
| is_active | boolean |

### `gelombang` — konfigurasi gelombang pendaftaran
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| tahun | int | |
| lembaga_id | text | → lembaga.id |
| kuota | int | |
| tanggal_buka | date | |
| tanggal_tutup | date | |
| status | text | `DRAFT` `BUKA` `TUTUP` |

### `jalur`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| kode | text |

### `komponen_ujian`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| gelombang_id | text | → gelombang.id |
| nama | text | |
| bobot | int | persen, total harus 100 |

### `assign_penguji`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| staf_id | text | → staf.id |
| komponen_id | text | → komponen_ujian.id |

### `calon_santri`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| nik | text | |
| email | text | |
| telepon | text | |
| tanggal_lahir | date | |
| jenis_kelamin | text | `L` `P` |
| asal_sekolah | text | |
| alamat | text | |
| data_ortu | jsonb | nama, telepon, pekerjaan |

### `pendaftaran`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| calon_santri_id | text | → calon_santri.id |
| gelombang_id | text | → gelombang.id |
| jalur_id | text | → jalur.id |
| lembaga_id | text | → lembaga.id |
| status | text | enum StatusPendaftaran |
| bukti_bayar_dp | text | url |
| nominal_dp | int | |
| catatan | text | |

**Enum StatusPendaftaran:** `DRAFT` `SUBMITTED` `VERIFIKASI_DOKUMEN` `LULUS_ADMINISTRASI` `TERJADWAL_UJIAN` `SELESAI_UJIAN` `LULUS` `TIDAK_LULUS` `MENUNGGU_KONFIRMASI` `DAFTAR_ULANG` `AKTIF` `DIBATALKAN`

### `dokumen_pendaftaran`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| pendaftaran_id | text | → pendaftaran.id |
| tipe | text | `FOTO` `AKTA` `KK` `RAPORT` `SKHUN` dll |
| url | text | |
| status | text | `MENUNGGU` `DITERIMA` `DITOLAK` `DISKUALIFIKASI` |
| catatan | text | alasan tolak |

### `hasil_ujian`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| pendaftaran_id | text | → pendaftaran.id |
| nilai_total | numeric | |
| status | text | `DRAFT` `FINAL` `TIDAK_HADIR` |
| nilai_per_komponen | jsonb | [{komponen_id, nilai, penguji_id}] |
| edit_log | jsonb | riwayat perubahan nilai |

### `kelulusan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| pendaftaran_id | text | → pendaftaran.id |
| status | text | `LULUS` `LULUS_BERSYARAT` `TIDAK_LULUS` |
| catatan | text | |
| diumumkan_at | timestamptz | |

### `waiting_list`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| calon_santri_id | text | → calon_santri.id |
| gelombang_id | text | → gelombang.id |
| posisi | int | |
| status | text | `MENUNGGU` `DIPROMOSIKAN` `DIBATALKAN` |

### `ppsb_audit_log`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| pendaftaran_id | text | → pendaftaran.id |
| staf_id | text | → staf.id |
| aksi | text | |
| sebelum | jsonb | |
| sesudah | jsonb | |

### `support_ticket`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| pendaftaran_id | text | → pendaftaran.id |
| subjek | text | |
| status | text | `BARU` `DIPROSES` `SELESAI` `MENUNGGU_KONFIRMASI` |
| prioritas | text | `RENDAH` `SEDANG` `TINGGI` |

### `ticket_percakapan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| ticket_id | text | → support_ticket.id |
| pengirim_tipe | text | `STAF` `CALON_SANTRI` |
| pengirim_id | text | |
| pesan | text | |

### `task_assignment`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| judul | text | |
| assignee_id | text | → staf.id |
| status | text | `DITUGASKAN` `DIKERJAKAN` `SELESAI` |
| due_date | date | |

### `task_subtask`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| task_id | text | → task_assignment.id |
| judul | text | |
| selesai | boolean | |

### `pengajuan_pembatalan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| pendaftaran_id | text | → pendaftaran.id |
| alasan | text | |
| status | text | `DIAJUKAN` `DISETUJUI` `DITOLAK` `SELESAI` |
| refund_nominal | int | |

### `log_ekspor`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tipe | text | `DAPODIK` `EMIS` `EXCEL` |
| tahun_ajaran_id | text | → tahun_ajaran.id |
| status | text | `PROSES` `SUKSES` `GAGAL` |
| file_url | text | |
| staf_id | text | → staf.id |

---

## 3. MASTER SANTRI

### `master_santri`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nis | text UNIQUE | |
| nama | text | |
| nik | text | |
| tanggal_lahir | date | |
| jenis_kelamin | text | `L` `P` |
| lembaga | text | `MTs` `MA` `MI` `RA` |
| status | text | enum StatusMasterSantri |
| golongan_darah | text | `A` `B` `AB` `O` |
| alergi | text | |
| riwayat_penyakit | text | |
| kontak_darurat | jsonb | |
| data_ortu | jsonb | ayah, ibu |
| data_wali | jsonb | |
| foto_url | text | |
| prestasi | jsonb | array prestasi |
| catatan_kesehatan | jsonb | array catatan |
| pendaftaran_id | text | → pendaftaran.id |

**Enum StatusMasterSantri:** `AKTIF` `ALUMNI` `PINDAH` `DIKELUARKAN` `LULUS`

### `riwayat_kelas`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| kelas_id | text | → kelas.id |
| tahun_ajaran_id | text | → tahun_ajaran.id |
| status | text | `NAIK` `TINGGAL` `PINDAH` |

### `audit_log` — general audit trail
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| target_tipe | text | nama entitas |
| target_id | text | id entitas |
| aksi | text | |
| staf_id | text | → staf.id |
| sebelum | jsonb | |
| sesudah | jsonb | |

---

## 4. FINANCE

### `jenis_tagihan`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| kode | text |
| nominal_default | int |
| is_active | boolean |

### `tagihan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| jenis_tagihan_id | text | → jenis_tagihan.id |
| tahun_ajaran_id | text | → tahun_ajaran.id |
| nominal | int | |
| status | text | `BELUM_BAYAR` `PARTIAL` `LUNAS` `DIBATALKAN` |
| due_date | date | |
| bukti_transfer | text | url |
| keterangan | text | |

### `pembayaran`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tagihan_id | text | → tagihan.id |
| nominal | int | |
| metode | text | `TUNAI` `TRANSFER` `WALLET` `QRIS` |
| staf_id | text | → staf.id |

### `wallet` — saldo santri
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| saldo | int | |
| is_blokir | boolean | |

### `transaksi_wallet`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| wallet_id | text | → wallet.id |
| nominal | int | |
| tipe | text | `MASUK` `KELUAR` |
| keterangan | text | |
| ref_id | text | id transaksi terkait |

### `limit_wallet`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| limit_harian | int | |

### `chart_of_accounts` — COA
| Field | Tipe |
|-------|------|
| id | text PK |
| kode_akun | text UNIQUE |
| nama | text |
| tipe | text (`ASET` `LIABILITAS` `EKUITAS` `PENDAPATAN` `BEBAN`) |
| is_active | boolean |

### `periode_akuntansi`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| bulan | int |
| tahun | int |
| status | text (`BUKA` `DITUTUP`) |

### `jurnal_akuntansi` — jurnal otomatis
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tanggal | date | |
| keterangan | text | |
| ref_tipe | text | sumber transaksi |
| ref_id | text | id transaksi asal |
| entries | jsonb | [{kode_akun, debit, kredit}] |

### `jurnal_manual`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tanggal | date | |
| keterangan | text | |
| staf_id | text | → staf.id |
| periode_id | text | → periode_akuntansi.id |
| entries | jsonb | [{kode_akun, debit, kredit}] |

### `anggaran_tahunan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tahun_ajaran_id | text | → tahun_ajaran.id |
| status | text | `DRAFT` `FINAL` |
| items | jsonb | [{kategori, nominal}] |

### `anggaran_operasional`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| tahun_ajaran_id | text | → tahun_ajaran.id |
| status | text | `DRAFT` `AKTIF` `SELESAI` |

### `pos_anggaran_ops`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| anggaran_id | text | → anggaran_operasional.id |
| nama | text | |
| nominal | int | |
| terealisasi | int | |

### `mutasi_bank_dummy` — rekonsiliasi bank
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tanggal | date | |
| nominal | int | |
| keterangan | text | |
| bank | text | `BCA` `BSI` `Mandiri` `BNI` |
| status | text | `MATCHED` `UNMATCHED` `EXCEPTION` |
| jurnal_id | text | → jurnal_manual.id |

### `rekon_exception`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| mutasi_id | text | → mutasi_bank_dummy.id |
| alasan | text | |
| status | text | `OPEN` `IN_REVIEW` `RESOLVED` `DIABAIKAN` |

### `program_wakaf`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| target | int |
| terkumpul | int |
| status | text (`AKTIF` `SELESAI`) |

### `donasi_wakaf`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| program_id | text | → program_wakaf.id |
| nominal | int | |
| donatur_nama | text | |

### `program_donasi`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| target | int |
| status | text |
| is_active | boolean |

### `donatur`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| tipe | text (`PERORANGAN` `LEMBAGA`) |
| kontak | text |

### `transaksi_donasi`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| program_id | text | → program_donasi.id |
| donatur_id | text | → donatur.id |
| nominal | int | |
| status | text | `MENUNGGU_KONFIRMASI` `LUNAS` |

### `kategori_pengeluaran`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| is_active | boolean |

### `pengeluaran`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| kategori_id | text | → kategori_pengeluaran.id |
| nominal | int | |
| keterangan | text | |
| bukti | text | url |
| staf_id | text | → staf.id |

### `pengisian_kas_kecil`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nominal | int | |
| keterangan | text | |
| status | text | `DRAFT` `DISETUJUI` `DIBATALKAN` |
| staf_id | text | → staf.id |

### `pengeluaran_kas_kecil`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nominal | int | |
| keterangan | text | |
| staf_id | text | → staf.id |

### `program_beasiswa`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| tipe | text |
| nominal_per_bulan | int |
| kuota | int |
| is_active | boolean |

### `pengajuan_beasiswa_finance`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| program_id | text | → program_beasiswa.id |
| status | text | `MENUNGGU_REVIEW` `DISETUJUI` `DITOLAK` `PERLU_REVIEW_ULANG` |
| staf_reviewer_id | text | → staf.id |

### `penerimaan_beasiswa_finance`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| program_id | text | → program_beasiswa.id |
| status | text | `AKTIF` `NONAKTIF` |
| tanggal_mulai | date | |
| tanggal_selesai | date | |

### `piutang_non_santri`
| Field | Tipe |
|-------|------|
| id | text PK |
| debitur_nama | text |
| nominal | int |
| sisa | int |
| status | text (`BELUM_LUNAS` `LUNAS` `MENUNGGU_HAPUS`) |
| jatuh_tempo | date |

### `pembayaran_piutang`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| piutang_id | text | → piutang_non_santri.id |
| nominal | int | |
| metode | text | |

### `aturan_denda`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| nominal_per_hari | int |
| tipe | text |
| is_active | boolean |

### `denda_tagihan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tagihan_id | text | → tagihan.id |
| aturan_denda_id | text | → aturan_denda.id |
| jumlah_hari | int | |
| nominal | int | |
| status | text | `AKTIF` `DIBATALKAN` |

### `aturan_notifikasi_wallet`
| Field | Tipe |
|-------|------|
| id | text PK |
| ambang_batas | int |
| is_active | boolean |

### `jadwal_laporan`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| tipe_laporan | text |
| format | text (`PDF` `EXCEL`) |
| frekuensi | text (`HARIAN` `MINGGUAN` `BULANAN`) |
| is_active | boolean |

### `log_pengiriman_laporan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| jadwal_id | text | → jadwal_laporan.id |
| status | text | `SUKSES` `GAGAL` |

### `audit_trail_keuangan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| aksi | text | |
| staf_id | text | → staf.id |
| nominal | int | |
| keterangan | text | |

### `anggaran_bulanan` — legacy
| Field | Tipe |
|-------|------|
| id | text PK |
| bulan | int |
| tahun | int |
| kategori | text |
| nominal_anggaran | int |

### `pengajuan_beasiswa` — portal ortu
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| ortu_id | text | → akun_ortu.id |
| santri_id | text | → master_santri.id |
| program_id | text | → program_beasiswa.id |
| status | text | |

---

## 5. COMMERCE / POS

### `outlet`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| tipe | text (`KANTIN` `MART` `KOPERASI`) |
| alamat | text |
| is_active | boolean |

### `produk`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| harga | int | |
| kategori | text | |
| outlet_id | text | → outlet.id |
| stok | int | |
| satuan | text | |
| barcode | text | |
| is_konsinyasi | boolean | |
| mitra_id | text | → mitra_konsinyasi.id |
| is_active | boolean | |

### `modifier_produk`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| produk_id | text | → produk.id |
| nama | text | |
| tipe | text | `PILIHAN_SATU` `PILIHAN_BANYAK` |
| opsi | jsonb | [{nama, harga_tambah}] |

### `produk_bundling`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| produk_induk_id | text | → produk.id |
| produk_komponen_id | text | → produk.id |
| qty | int | |

### `transaksi_pos`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| outlet_id | text | → outlet.id |
| kasir_id | text | → staf.id |
| total | int | |
| metode_bayar | text | `TUNAI` `WALLET` `QRIS` `SPLIT` |
| status | text | `SELESAI` `VOID` |
| tipe_pesanan | text | `DINE_IN` `TAKEAWAY` |
| items | jsonb | [{produk_id, qty, harga, modifier}] |
| kds_dikirim | boolean | |

### `hold_transaksi`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| outlet_id | text | → outlet.id |
| kasir_id | text | → staf.id |
| items | jsonb | |
| expired_at | timestamptz | |

### `mutasi_stok`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| produk_id | text | → produk.id |
| qty | int | |
| tipe | text | `MASUK` `KELUAR` `ADJUSTMENT` |
| keterangan | text | |

### `waste_log` — waste inventori
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| produk_id | text | → produk.id |
| qty | int | |
| alasan | text | |
| staf_id | text | → staf.id |

### `promo`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| tipe | text | `PERSEN` `NOMINAL` `BELI_X_GRATIS_Y` |
| nilai | int | |
| produk_ids | jsonb | array of produk.id |
| tanggal_mulai | date | |
| tanggal_selesai | date | |
| is_active | boolean | |

### `pelanggan`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| telepon | text |
| email | text |
| total_transaksi | int |

### `shift_kasir`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| outlet_id | text | → outlet.id |
| kasir_id | text | → staf.id |
| tanggal | date | |
| saldo_awal | int | |
| saldo_akhir | int | |
| status | text | `BUKA` `TUTUP` |

### `template_order_favorit`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| kasir_id | text | → staf.id |
| nama | text | |
| items | jsonb | [{produk_id, qty}] |

### `nota_kredit` — bridge Commerce → Finance
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| transaksi_pos_id | text | → transaksi_pos.id |
| nominal | int | |
| alasan | text | |
| status | text | `PENDING_JURNAL` `DIJURNAL` |

### `pos_counter`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| outlet_id | text | → outlet.id |
| tanggal | date | |
| counter | int | nomor struk |

---

## 6. KONSINYASI

### `mitra_konsinyasi`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| kontak | text |
| komisi_persen | int |
| is_active | boolean |

### `transaksi_konsinyasi`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| mitra_id | text | → mitra_konsinyasi.id |
| produk_id | text | → produk.id |
| qty_titip | int | |
| qty_terjual | int | |
| tanggal | date | |

### `pembayaran_komisi`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| mitra_id | text | → mitra_konsinyasi.id |
| nominal | int | |
| status | text | `BELUM_BAYAR` `LUNAS` |

---

## 7. PRODUKSI

### `bahan_baku`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| satuan | text |
| stok | int |
| harga_per_unit | int |
| is_active | boolean |

### `mutasi_bahan_baku`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| bahan_baku_id | text | → bahan_baku.id |
| qty | int | |
| tipe | text | `MASUK` `KELUAR` |
| keterangan | text | |

### `resep_produksi`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| produk_id | text | → produk.id |
| nama | text | |
| komponen | jsonb | [{bahan_baku_id, qty, satuan}] |

### `batch_produksi`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| resep_id | text | → resep_produksi.id |
| qty_produksi | int | |
| status | text | `DRAFT` `PROSES` `SELESAI` |
| staf_id | text | → staf.id |

### `order_mto` — made-to-order
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| produk_id | text | → produk.id |
| qty | int | |
| status | text | `ANTRI` `PROSES` `SELESAI` |
| estimasi_selesai | timestamptz | |

### `waste_log_produksi`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tipe | text | `PRODUK_GAGAL` `BAHAN_KADALUARSA` `SISA_PRODUKSI` |
| bahan_baku_id | text | → bahan_baku.id (nullable) |
| produk_id | text | → produk.id (nullable) |
| qty | int | |
| alasan | text | |
| status | text | `PENDING` `APPROVED` `REJECTED` |
| staf_id | text | → staf.id |

---

## 8. PROCUREMENT

### `supplier`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| kontak | text |
| alamat | text |
| is_active | boolean |

### `purchase_request`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| no_pr | text UNIQUE | |
| keterangan | text | |
| status | text | `DRAFT` `MENUNGGU_PERSETUJUAN` `DISETUJUI` `DITOLAK` `DIBUAT_PO` |
| dibuat_oleh | text | → staf.id |

### `purchase_request_item`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| pr_id | text | → purchase_request.id |
| bahan_baku_id | text | → bahan_baku.id |
| qty | int | |
| satuan | text | |

### `purchase_order`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| no_po | text UNIQUE | |
| pr_id | text | → purchase_request.id |
| supplier_id | text | → supplier.id |
| status | text | `DRAFT` `MENUNGGU_APPROVAL` `DIKIRIM` `DITERIMA` `DIBATALKAN` |
| total | int | |
| dibuat_oleh | text | → staf.id |

### `purchase_order_item`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| po_id | text | → purchase_order.id |
| bahan_baku_id | text | → bahan_baku.id |
| qty | int | |
| harga_satuan | int | |

### `penerimaan_barang` — GRN
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| po_id | text | → purchase_order.id |
| status | text | `DRAFT` `SELESAI` `DITERIMA_SEBAGIAN` |
| diterima_oleh | text | → staf.id |
| invoice_url | text | |

### `penerimaan_barang_item`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| penerimaan_id | text | → penerimaan_barang.id |
| po_item_id | text | → purchase_order_item.id |
| qty_diterima | int | |

### `retur_supplier`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| penerimaan_id | text | → penerimaan_barang.id |
| alasan | text | |
| status | text | `DRAFT` `SELESAI` |

### `retur_supplier_item`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| retur_id | text | → retur_supplier.id |
| bahan_baku_id | text | → bahan_baku.id |
| qty | int | |

### `hutang_dagang`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| po_id | text | → purchase_order.id |
| supplier_id | text | → supplier.id |
| nominal | int | |
| sisa | int | |
| status | text | `BELUM_DIBAYAR` `PARTIAL` `LUNAS` |
| jatuh_tempo | date | |

### `pembayaran_supplier`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| supplier_id | text | → supplier.id |
| total | int | |
| metode | text | |
| status | text | `DRAFT` `SELESAI` |

### `pembayaran_supplier_detail`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| pembayaran_id | text | → pembayaran_supplier.id |
| hutang_id | text | → hutang_dagang.id |
| nominal | int | |

### `rating_supplier`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| po_id | text | → purchase_order.id |
| supplier_id | text | → supplier.id |
| nilai | int | 1–5 |
| catatan | text | |

---

## 9. PAYMENT GATEWAY

### `metode_pembayaran_pg`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| tipe | text (`VA` `QRIS` `EWALLET`) |
| provider | text |
| config | jsonb |
| is_active | boolean |

### `transaksi_pg`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tagihan_id | text | → tagihan.id |
| metode_id | text | → metode_pembayaran_pg.id |
| nominal | int | |
| status | text | `MENUNGGU` `DIBAYAR` `GAGAL` `KADALUARSA` |
| expired_at | timestamptz | |

### `reconciliation_log`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| transaksi_id | text | → transaksi_pg.id |
| status | text | `SUKSES` `GAGAL` |
| keterangan | text | |

---

## 10. AKADEMIK

### `tahun_ajaran`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| tahun_mulai | int |
| tahun_selesai | int |
| is_aktif | boolean |
| semester | jsonb ([{id, nama, urutan}]) |

### `event_kalender`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| tanggal_mulai | date | |
| tanggal_selesai | date | |
| tipe | text | `LIBUR` `UJIAN` `KEGIATAN` |
| is_libur | boolean | |
| tahun_ajaran_id | text | → tahun_ajaran.id |

### `kelas`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| lembaga | text | |
| wali_kelas_id | text | → staf.id |
| tahun_ajaran_id | text | → tahun_ajaran.id |
| is_active | boolean | |

### `mata_pelajaran`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| kode | text | |
| lembaga | text | |
| kkm | int | |
| komponen_nilai | jsonb | [{nama, bobot}] total 100 |

### `pengajaran_assignment`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| guru_id | text | → staf.id |
| mapel_id | text | → mata_pelajaran.id |
| kelas_id | text | → kelas.id |
| semester_id | text | id semester dalam tahun_ajaran |

### `slot_jadwal`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| kelas_id | text | → kelas.id |
| mapel_id | text | → mata_pelajaran.id |
| guru_id | text | → staf.id |
| hari | text | `Senin`–`Jumat` |
| jam_mulai | text | |
| jam_selesai | text | |
| semester_id | text | |

### `absensi_record`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| slot_jadwal_id | text | → slot_jadwal.id |
| tanggal | date | |
| status | text | `HADIR` `SAKIT` `IZIN` `ALPHA` `TERLAMBAT` |

### `koreksi_absensi`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| absensi_id | text | → absensi_record.id |
| status_lama | text | |
| status_baru | text | |
| alasan | text | |
| staf_id | text | → staf.id |

### `nilai_santri`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| mapel_id | text | → mata_pelajaran.id |
| semester_id | text | |
| komponen | jsonb | [{nama, nilai}] |
| nilai_akhir | numeric | |
| nilai_huruf | text | |

### `remedial_record`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| mapel_id | text | → mata_pelajaran.id |
| semester_id | text | |
| status | text | `PERLU_REMEDIAL` `REMEDIAL_DIJADWALKAN` `LULUS` |
| tanggal_ujian | date | |
| nilai_remedial | numeric | |

### `jurnal_kelas`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| kelas_id | text | → kelas.id |
| mapel_id | text | → mata_pelajaran.id |
| guru_id | text | → staf.id |
| tanggal | date | |
| materi | text | |
| kehadiran_count | int | |

### `catatan_anekdot`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| tipe | text | `POSITIF` `NEGATIF` `NETRAL` |
| catatan | text | |
| staf_id | text | → staf.id |
| tanggal | date | |

### `status_rapor_santri`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| semester_id | text | |
| status | text | `DRAFT` `SIAP` `DIBLOKIR` `TERBIT` |

### `bank_soal`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| mapel_id | text | → mata_pelajaran.id |
| pertanyaan | text | |
| tipe | text | `PG` `ESSAY` |
| tingkat_kesulitan | text | `MUDAH` `SEDANG` `SULIT` |
| jawaban_benar | text | |
| pilihan | jsonb | untuk PG |

### `ujian_akademik`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| mapel_id | text | → mata_pelajaran.id |
| kelas_id | text | → kelas.id |
| semester_id | text | |
| tipe | text | `UTS` `UAS` |
| status | text | `DRAFT` `AKTIF` `SELESAI` |
| soal_ids | jsonb | array of bank_soal.id |

### `setoran_hafalan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| juz | int | |
| ayat_mulai | int | |
| ayat_selesai | int | |
| nilai | int | |
| status | text | `MENUNGGU` `DISETUJUI` `DITOLAK` |
| guru_id | text | → staf.id |
| tanggal | date | |

### `ekskul`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| pembina_id | text | → staf.id |
| is_active | boolean | |

### `nilai_ekskul`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| ekskul_id | text | → ekskul.id |
| semester_id | text | |
| kehadiran_persen | int | |
| nilai | int | |

### `rekor_kenaikan_kelas`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| kelas_asal_id | text | → kelas.id |
| kelas_tujuan_id | text | → kelas.id |
| tahun_ajaran_id | text | → tahun_ajaran.id |
| status | text | `NAIK` `TINGGAL` |

### `job_ekspor`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tipe | text | `DAPODIK` `EMIS` |
| status | text | `PROSES` `SUKSES` `GAGAL` |
| file_url | text | |
| staf_id | text | → staf.id |

---

## 11. BOARDING

### `asrama`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| kapasitas | int | |
| musyrif_id | text | → staf.id |
| is_active | boolean | |

### `kamar`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| asrama_id | text | → asrama.id |
| nomor | text | |
| kapasitas | int | |
| is_active | boolean | |

### `inventaris_kamar`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| kamar_id | text | → kamar.id |
| nama_barang | text | |
| jumlah | int | |
| kondisi | text | `BAIK` `RUSAK_RINGAN` `RUSAK_BERAT` |

### `alokasi_kamar`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| kamar_id | text | → kamar.id |
| tanggal_masuk | date | |
| tanggal_keluar | date | |
| is_aktif | boolean | |

### `izin_santri`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| tipe | text | `PULANG` `SAKIT` `KEGIATAN` |
| keperluan | text | |
| tanggal_keluar | timestamptz | |
| tanggal_kembali | timestamptz | |
| status | text | `MENUNGGU` `DISETUJUI` `DITOLAK` `SELESAI` |
| pengaju_tipe | text | `ORANG_TUA` `WALI_KELAS` |

### `qr_gate_pass`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| izin_id | text | → izin_santri.id |
| qr_token | text UNIQUE | |
| status | text | `AKTIF` `DIGUNAKAN` `KADALUARSA` |

### `scan_log`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| gate_pass_id | text | → qr_gate_pass.id |
| waktu_scan | timestamptz | |
| petugas_id | text | → staf.id |
| tipe | text | `KELUAR` `MASUK` |

### `kategori_pelanggaran_config`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| poin | int |
| kategori | text (`RINGAN` `SEDANG` `BERAT`) |

### `catatan_pelanggaran`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| kategori_id | text | → kategori_pelanggaran_config.id |
| poin | int | |
| keterangan | text | |
| musyrif_id | text | → staf.id |
| tanggal | date | |

### `catatan_reward`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| poin | int | |
| keterangan | text | |
| musyrif_id | text | → staf.id |
| tanggal | date | |

### `kegiatan_asrama`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| asrama_id | text | → asrama.id |
| nama | text | |
| tanggal | date | |
| waktu_mulai | text | |
| waktu_selesai | text | |

### `presensi_kegiatan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| kegiatan_id | text | → kegiatan_asrama.id |
| santri_id | text | → master_santri.id |
| status | text | `HADIR` `TIDAK_HADIR` `IZIN` |

### `kunjungan_uks`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| tanggal | date | |
| keluhan | text | |
| diagnosis | text | |
| tindakan | text | |
| petugas_id | text | → staf.id |

### `stok_obat`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama_obat | text |
| jumlah | int |
| satuan | text |
| expired | date |

### `data_kesehatan_santri`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| golongan_darah | text | |
| alergi | text | |
| riwayat_penyakit | text | |

### `paket_kiriman`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| pengirim | text | |
| keterangan | text | |
| tanggal_terima | date | |
| status | text | `DITERIMA` `DIAMBIL` |

### `sinkronisasi_nilai_sikap`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| semester_id | text | |
| total_poin_pelanggaran | int | |
| status | text | `DRAFT` `DIKIRIM` |

### `laporan_darurat`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| tipe | text | |
| keterangan | text | |
| status | text | `BARU` `DITANGANI` `SELESAI` |
| musyrif_id | text | → staf.id |

### `tamu_asrama`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| santri_id | text | → master_santri.id |
| nama_tamu | text | |
| hubungan | text | |
| tujuan | text | |
| tanggal | date | |
| status | text | `MENUNGGU` `DIIZINKAN` `DITOLAK` |

### `migrasi_tahun_ajaran`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| tahun_ajaran_id | text | → tahun_ajaran.id |
| status | text | `PROSES` `SELESAI` |
| staf_id | text | → staf.id |

### `konfigurasi_boarding`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama_config | text |
| nilai | text |
| keterangan | text |

### `laporan_kerusakan_boarding`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| kamar_id | text | → kamar.id |
| deskripsi | text | |
| status | text | `MENUNGGU` `DIPROSES` `SELESAI` |
| work_order_id | text | → work_order_aset.id |

---

## 12. HR / SDM

### `karyawan`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| nik | text |
| jabatan | text |
| departemen | text |
| tipe_kontrak | text (`TETAP` `KONTRAK` `HONORER`) |
| status | text (`AKTIF` `RESIGN` `NON_AKTIF`) |
| tanggal_masuk | date |
| golongan | text |

### `riwayat_jabatan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| karyawan_id | text | → karyawan.id |
| jabatan | text | |
| tanggal_mulai | date | |
| tanggal_selesai | date | |

### `dokumen_karyawan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| karyawan_id | text | → karyawan.id |
| tipe | text | `KTP` `IJAZAH` `SK` `KONTRAK` dll |
| url | text | |
| status | text | `LENGKAP` `PENDING` `KADALUARSA` |
| expired | date | |

### `pelatihan_karyawan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| karyawan_id | text | → karyawan.id |
| nama | text | |
| tanggal | date | |
| sertifikat_url | text | |

### `absensi_karyawan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| karyawan_id | text | → karyawan.id |
| tanggal | date | |
| jam_masuk | text | |
| jam_keluar | text | |
| status | text | `HADIR` `TERLAMBAT` `IZIN` `SAKIT` `ALPHA` |

### `pengajuan_izin_karyawan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| karyawan_id | text | → karyawan.id |
| tanggal | date | |
| alasan | text | |
| status | text | `MENUNGGU` `DISETUJUI` `DITOLAK` |

### `jenis_cuti`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| kuota_hari | int |
| is_active | boolean |

### `saldo_cuti`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| karyawan_id | text | → karyawan.id |
| jenis_cuti_id | text | → jenis_cuti.id |
| tahun | int | |
| sisa_hari | int | |

### `pengajuan_cuti`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| karyawan_id | text | → karyawan.id |
| jenis_cuti_id | text | → jenis_cuti.id |
| tanggal_mulai | date | |
| tanggal_selesai | date | |
| alasan | text | |
| status | text | `MENUNGGU` `DISETUJUI` `DITOLAK` |

### `komponen_gaji`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| tipe | text (`TUNJANGAN` `POTONGAN`) |
| is_active | boolean |

### `gaji_pokok_golongan`
| Field | Tipe |
|-------|------|
| id | text PK |
| golongan | text |
| nominal_min | int |
| nominal_max | int |

### `komponen_gaji_karyawan`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| karyawan_id | text | → karyawan.id |
| komponen_id | text | → komponen_gaji.id |
| nominal | int | |

### `payroll_periode`
| Field | Tipe |
|-------|------|
| id | text PK |
| bulan | int |
| tahun | int |
| status | text (`DRAFT` `DIBAYAR`) |

### `slip_gaji`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| karyawan_id | text | → karyawan.id |
| periode_id | text | → payroll_periode.id |
| gaji_pokok | int | |
| total_tunjangan | int | |
| total_potongan | int | |
| gaji_bersih | int | |
| status | text | `DRAFT` `FINAL` |

### `pengajuan_resign`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| karyawan_id | text | → karyawan.id |
| tanggal_pengajuan | date | |
| tanggal_efektif | date | |
| alasan | text | |
| status | text | `DIPROSES` `DISETUJUI` `DITOLAK` |

---

## 13. MANAJEMEN ASET

### `kategori_aset`
| Field | Tipe |
|-------|------|
| id | text PK |
| kode | text |
| nama | text |
| is_active | boolean |

### `aset`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| kode_aset | text UNIQUE | auto: [kodeKategori]-[seq] |
| nama | text | |
| kategori_id | text | → kategori_aset.id |
| lokasi | text | |
| kondisi | text | `BAIK` `PERLU_PERBAIKAN` `TIDAK_LAYAK` |
| nilai_perolehan | int | |
| tanggal_perolehan | date | |
| umur_ekonomis | int | tahun |
| is_active | boolean | |

### `mutasi_aset`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| aset_id | text | → aset.id |
| dari_lokasi | text | |
| ke_lokasi | text | |
| keterangan | text | |
| staf_id | text | → staf.id |

### `work_order_aset`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| aset_id | text | → aset.id |
| tipe | text | `PERBAIKAN` `PERAWATAN` |
| deskripsi | text | |
| status | text | `DIAJUKAN` `DITERIMA` `DALAM_PERBAIKAN` `DIVERIFIKASI` `SELESAI` `DIBATALKAN` |
| teknisi | text | |
| tanggal_masuk | date | |
| tanggal_selesai | date | |
| laporan_kerusakan_id | text | → laporan_kerusakan_boarding.id |

### `booking_fasilitas`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| aset_id | text | → aset.id |
| pemohon_id | text | → staf.id |
| tanggal | date | |
| jam_mulai | text | |
| jam_selesai | text | |
| status | text | `MENUNGGU` `DISETUJUI` `DITOLAK` `SELESAI` `DIBATALKAN` |

### `penyusutan_aset`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| aset_id | text | → aset.id |
| bulan | int | |
| tahun | int | |
| nilai_awal | int | |
| nilai_susut | int | |
| nilai_buku | int | |

---

## 14. KDS (Kitchen Display System)

### `stasiun_dapur`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| outlet_id | text | → outlet.id |
| tipe | text | `PRODUKSI` `PACKING` `MINUMAN` |
| is_active | boolean | |

### `konfigurasi_kds`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| outlet_id | text | → outlet.id |
| font_size | text | `small` `medium` `large` |
| urutan | text | `FIFO` `LIFO` |
| suara_aktif | boolean | |

### `order_kds`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| transaksi_pos_id | text | → transaksi_pos.id |
| stasiun_id | text | → stasiun_dapur.id |
| nomor_antrian | int | auto per hari |
| status | text | `PENDING` `COOKING` `READY` `COMPLETED` `CANCELLED` |
| waktu_masuk | timestamptz | |
| waktu_selesai | timestamptz | |
| pending_sync | boolean | |

### `item_order_kds`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| order_id | text | → order_kds.id |
| produk_id | text | → produk.id |
| qty | int | |
| modifier | text | |
| status | text | `PENDING` `COOKING` `COMPLETED` |

### `log_aktivitas_kds`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| order_id | text | → order_kds.id |
| aksi | text | `ORDER_MASUK` `MULAI_MASAK` `SELESAI_MASAK` `COMPLETE` `CANCEL` |
| staf_id | text | → staf.id |

---

## 15. CMS

### `kategori_konten`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| slug | text UNIQUE | |
| parent_id | text | → kategori_konten.id (self-ref) |
| is_active | boolean | |

### `tag_konten`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| slug | text UNIQUE |

### `media_library`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| nama | text | |
| url | text | |
| tipe | text | `IMAGE` `VIDEO` `DOCUMENT` |
| ukuran | int | bytes |
| staf_id | text | → staf.id |

### `artikel`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| judul | text | |
| slug | text UNIQUE | |
| konten | text | markdown |
| kategori_id | text | → kategori_konten.id |
| tag_ids | jsonb | array of tag_konten.id |
| penulis_id | text | → staf.id |
| status | text | `DRAFT` `MENUNGGU_REVIEW` `DIJADWALKAN` `DITERBITKAN` `DITOLAK` `DIARSIPKAN` |
| published_at | timestamptz | |
| gambar_sampul | text | url |

### `pengumuman_cms`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| judul | text | |
| konten | text | |
| target_audiens | text | `SEMUA` `SANTRI` `ORTU` `STAF` |
| tanggal_mulai | date | |
| tanggal_selesai | date | |
| status | text | `DRAFT` `AKTIF` `NONAKTIF` |

### `album_galeri`
| Field | Tipe |
|-------|------|
| id | text PK |
| nama | text |
| deskripsi | text |
| cover_id | text (→ foto_galeri.id) |
| status | text (`AKTIF` `ARSIP`) |
| is_active | boolean |

### `foto_galeri`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| album_id | text | → album_galeri.id |
| media_id | text | → media_library.id |
| caption | text | |
| urutan | int | |

### `banner_cms`
| Field | Tipe |
|-------|------|
| id | text PK |
| judul | text |
| gambar_url | text |
| link | text |
| tipe | text (`HERO` `POPUP` `SIDEBAR`) |
| tanggal_mulai | date |
| tanggal_selesai | date |
| is_active | boolean |

### `halaman_statis`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| judul | text | |
| slug | text UNIQUE | |
| parent_id | text | → halaman_statis.id (self-ref) |
| konten | text | markdown |
| meta_title | text | |
| meta_desc | text | |
| status | text | `DRAFT` `DITERBITKAN` |

### `redirects_cms`
| Field | Tipe |
|-------|------|
| id | text PK |
| dari_slug | text |
| ke_slug | text |
| tipe | text (`301` `302`) |
| is_active | boolean |

### `revisi_halaman`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| halaman_id | text | → halaman_statis.id |
| konten | text | |
| staf_id | text | → staf.id |

### `menu_navigasi`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| label | text | |
| url | text | |
| parent_id | text | → menu_navigasi.id (self-ref) |
| urutan | int | |
| is_active | boolean | |

### `site_config`
| Field | Tipe |
|-------|------|
| id | text PK |
| key | text UNIQUE |
| value | text |
| keterangan | text |

### `log_aktivitas_cms`
| Field | Tipe | Keterangan |
|-------|------|-----------|
| id | text PK | |
| staf_id | text | → staf.id |
| aksi | text | `PUBLISH` `APPROVE` `REJECT` `UPLOAD` `SCHEDULE` dll |
| tipe_konten | text | `ARTIKEL` `PENGUMUMAN` `GALERI` `BANNER` `HALAMAN` `MEDIA` |
| konten_id | text | id konten terkait |
| keterangan | text | |

---

## RINGKASAN RELASI UTAMA

```
staf ──────────────────── banyak domain (FK staf_id / kasir_id / guru_id / musyrif_id)
master_santri ─────────── tagihan, wallet, absensi, nilai, boarding, izin, dll
tahun_ajaran ──────────── kelas, event_kalender, tagihan, anggaran
kelas ─────────────────── slot_jadwal, absensi_record, nilai_santri, rapor
pendaftaran ───────────── dokumen, hasil_ujian, kelulusan → master_santri (setelah commit)
outlet ────────────────── produk, transaksi_pos, shift_kasir, stasiun_dapur, konfigurasi_kds
produk ────────────────── mutasi_stok, modifier_produk, bundling, waste_log, resep_produksi
purchase_order ────────── penerimaan_barang, hutang_dagang, pembayaran_supplier
aset ──────────────────── work_order_aset, booking_fasilitas, penyusutan_aset, mutasi_aset
karyawan ──────────────── absensi, cuti, payroll, slip_gaji, dokumen, riwayat_jabatan
artikel ───────────────── kategori_konten, tag_konten, media_library, log_aktivitas_cms
halaman_statis ────────── revisi_halaman, redirects_cms (self-ref parent_id)
```

---

## CATATAN UNTUK BOBBY

1. **4 Auth Context Terpisah** — buat 4 tabel akun + 4 Supabase Auth user pool (atau satu pool dengan metadata role):
   - `staf` → panel internal
   - `akun_calon_santri` → portal pendaftaran
   - `akun_ortu` → portal orang tua
   - `akun_santri` → portal santri aktif
   - `akun_karyawan` → portal karyawan

2. **Soft Delete** — jangan pernah hard delete. Semua entitas master punya `is_active boolean DEFAULT true`.

3. **Array di TypeScript → `jsonb` di Postgres** — field seperti `items[]`, `komponen[]`, `entries[]` simpan sebagai jsonb. Kalau frekuensi query tinggi, normalisasi ke tabel terpisah.

4. **Jurnal Otomatis** — setiap transaksi keuangan (tagihan dibayar, wallet top-up, dll) harus menulis ke `jurnal_akuntansi` secara atomik dalam satu database transaction.

5. **Timestamps** — semua tabel wajib `created_at timestamptz DEFAULT now()` dan `updated_at timestamptz`.

6. **RLS (Row Level Security)** — prioritas implementasi: staf hanya bisa akses data sesuai role-nya. Pakai Supabase RLS policies.
