Lakukan audit komprehensif untuk modul **$ARGUMENTS** di Pesantren OS.
Jangan ubah kode apapun selama audit berlangsung.

Jika $ARGUMENTS kosong, tanya dulu: "Modul apa yang ingin diaudit? (contoh: finance, boarding, akademik, commerce, pos, kds, aset, hr)"

---

## BAGIAN 1 — BACA DULU

Baca semua file berikut sebelum mulai analisis. Jangan skip.

Selalu baca:
- CLAUDE.md
- packages/shared/src/types/index.ts
- packages/shared/src/mock/db.ts
- apps/panel/src/App.tsx
- apps/panel/src/layouts/PanelLayout.tsx

Lalu tentukan path modul berdasarkan $ARGUMENTS dan baca semua file di direktori tersebut:

| Argumen | Path Modul | Store |
|---------|-----------|-------|
| finance | apps/panel/src/pages/finance/ | financeStore.ts |
| boarding | apps/panel/src/pages/boarding/ | boardingStore.ts |
| akademik | apps/panel/src/pages/akademik/ | academicStore.ts |
| commerce | apps/panel/src/pages/commerce/ | commerceStore.ts |
| pos | apps/panel/src/pages/commerce/pos/ | commerceStore.ts |
| kds | apps/panel/src/pages/kds/ | kdsStore.ts |
| aset | apps/panel/src/pages/aset/ | asetStore.ts |
| hr | apps/panel/src/pages/hr/ | hrStore.ts |
| ppsb | apps/panel/src/pages/ppsb/ | admissionStore.ts |
| procurement | apps/panel/src/pages/procurement/ | commerceStore.ts |

Jika argumen tidak ada di tabel, cari path-nya sendiri dari App.tsx.

Baca juga UX_AUDIT.md dan PATCH_LIST.md jika ada — untuk konteks gap yang sudah diketahui sebelumnya.

---

## BAGIAN 2 — INVENTARIS KONDISI SAAT INI

Sebelum evaluasi, dokumentasikan dulu apa yang ada.

**2A. FITUR & HALAMAN**
- Daftar semua halaman dan komponen dalam modul ini
- Alur navigasi antar halaman
- Aksi yang tersedia per halaman (CRUD, approval, export, dll)

**2B. DATA & LOGIKA BISNIS**
- Entitas data yang dikelola (array db.ts yang terlibat)
- Validasi yang sudah ada
- Kalkulasi / formula yang diimplementasikan
- Edge case yang sudah di-handle

**2C. AKTOR**
- Siapa saja yang menggunakan modul ini
- Perbedaan akses antar aktor (RBAC jika ada)

---

## BAGIAN 3 — EVALUASI UX

### 3A. Nielsen's 10 Usability Heuristics

Nilai tiap heuristic: ✅ Terpenuhi · ⚠️ Sebagian · ❌ Tidak terpenuhi

| # | Heuristic | Status | Temuan Spesifik (file:baris) |
|---|-----------|--------|------------------------------|
| H1 | Visibility of System Status — user selalu tahu apa yang terjadi (loading, saved, error) | | |
| H2 | Match Between System and Real World — bahasa & konsep sesuai mental model staf pesantren | | |
| H3 | User Control & Freedom — ada undo, cancel, jalan keluar dari state yang salah | | |
| H4 | Consistency & Standards — istilah, ikon, pola interaksi konsisten di seluruh modul | | |
| H5 | Error Prevention — sistem mencegah kesalahan sebelum terjadi | | |
| H6 | Recognition Over Recall — semua konteks yang dibutuhkan tersedia di layar | | |
| H7 | Flexibility & Efficiency — ada shortcut untuk user yang sudah terbiasa | | |
| H8 | Aesthetic & Minimalist Design — tidak ada informasi yang tidak relevan | | |
| H9 | Help Diagnose & Recover from Errors — pesan error jelas, berbahasa manusia, ada solusi | | |
| H10 | Help & Documentation — ada panduan untuk task yang kompleks | | |

Ringkasan: sebutkan 3 temuan paling kritis dari tabel di atas.

---

### 3B. ISO 9241-11 — Effectiveness, Efficiency, Satisfaction

**EFFECTIVENESS** — apakah user bisa menyelesaikan task dengan benar?
- Task mana yang bisa diselesaikan 100% tanpa kebingungan?
- Task mana yang sering error atau terhenti di tengah jalan?
- Apakah output setiap task sesuai yang diharapkan?

**EFFICIENCY** — seberapa cepat task bisa diselesaikan?
- Berapa langkah untuk task utama? (ideal: ≤ 3 klik untuk aksi paling sering)
- Adakah langkah redundan atau konfirmasi berlebihan?
- Apakah form hanya meminta data yang benar-benar dibutuhkan?

**SATISFACTION** — apakah alur kerja terasa natural atau frustrasi?
- Apakah feedback dari sistem terasa responsif?
- Adakah momen "kenapa harus begini?" dalam alur kerja?
- Apakah terminologi sesuai bahasa staf pesantren sehari-hari?

---

### 3C. Cognitive Load Theory (Sweller)

**INTRINSIC LOAD** — kompleksitas inheren dari task itu sendiri
- Apakah task memang kompleks, atau sistem yang membuatnya terasa kompleks?
- Apakah user perlu memahami banyak konsep sebelum bisa mulai bekerja?

**EXTRANEOUS LOAD** — beban tambahan akibat desain yang buruk
- Adakah informasi di layar yang tidak relevan dengan task saat ini?
- Adakah terlalu banyak pilihan di satu halaman? (Hick's Law: lebih banyak pilihan = lebih lama memutuskan)
- Apakah layout memaksa user scanning berulang untuk menemukan elemen?

**GERMANE LOAD** — apakah pola interaksi membantu pembentukan mental model?
- Apakah pola konsisten sehingga user bisa tebak cara kerja fitur baru?
- Apakah label & terminologi membantu user membangun pemahaman yang benar?

---

## BAGIAN 4 — EVALUASI UI

### 4A. Shneiderman's 8 Golden Rules of Interface Design

| # | Rule | Status | Temuan Spesifik (file:baris) |
|---|------|--------|------------------------------|
| R1 | Strive for Consistency — aksi serupa, sekuens serupa, terminologi identik | | |
| R2 | Seek Universal Usability — bisa dipakai staf baru maupun yang sudah terbiasa | | |
| R3 | Offer Informative Feedback — setiap aksi user mendapat respons sistem yang jelas | | |
| R4 | Design Dialogs to Yield Closure — setiap alur punya awal, tengah, akhir yang jelas | | |
| R5 | Prevent Errors — input dibatasi ke pilihan valid; konfirmasi untuk aksi destruktif | | |
| R6 | Permit Easy Reversal of Actions — user bisa undo atau kembali ke state sebelumnya | | |
| R7 | Keep Users in Control — user yang memulai aksi, sistem yang mengeksekusi | | |
| R8 | Reduce Short-Term Memory Load — konteks yang dibutuhkan tersedia di layar saat ini | | |

---

### 4B. Gestalt Principles

**PROXIMITY** — elemen yang berhubungan secara logis, apakah berdekatan secara visual?
- Apakah tombol aksi dekat dengan data yang diaksinya?
- Apakah label form jelas berasosiasi dengan field-nya?

**SIMILARITY** — elemen dengan fungsi sama, apakah tampak serupa?
- Apakah semua tombol primary punya style yang sama di seluruh modul?
- Apakah badge status punya pola warna yang konsisten?

**CONTINUITY** — apakah mata user bisa mengikuti alur informasi dengan natural?
- Apakah urutan kolom tabel mengikuti alur kerja user, bukan urutan database?
- Apakah form diurutkan dari informasi umum ke spesifik?

**FIGURE/GROUND** — apakah elemen utama jelas terpisah dari konteks?
- Apakah modal/dialog cukup kontras dengan backdrop-nya?
- Apakah tombol aksi utama mudah ditemukan di antara elemen lain?

**CLOSURE** — apakah alur terasa lengkap dan tidak menggantung?
- Apakah card atau container punya batas yang cukup jelas?
- Apakah multi-step flow terasa selesai di setiap tahapnya?

---

### 4C. WCAG 2.1 Level AA

**PERCEIVABLE**
- [ ] Contrast ratio teks normal ≥ 4.5:1 terhadap background
- [ ] Contrast ratio teks besar (≥18pt) ≥ 3:1
- [ ] Informasi tidak hanya disampaikan lewat warna saja
- [ ] Ikon yang bermakna punya text label atau tooltip

**OPERABLE**
- [ ] Semua fungsi bisa diakses via keyboard (Tab, Enter, Escape)
- [ ] Touch target minimal 44×44px
- [ ] Tidak ada informasi kritis yang hanya muncul saat hover
- [ ] Focus indicator terlihat jelas saat navigasi keyboard

**UNDERSTANDABLE**
- [ ] Label form tidak hilang saat field diisi (placeholder ≠ label)
- [ ] Pesan error mengidentifikasi field yang bermasalah & cara memperbaikinya
- [ ] Bahasa konsisten — satu konsep satu nama

**ROBUST**
- [ ] Komponen interaktif punya role yang benar (button, checkbox, dialog)
- [ ] Layout tidak pecah saat zoom 200%

---

## BAGIAN 5 — ANALISIS ROUTING, DATA FLOW & DEPENDENSI

Tiga framework diprioritaskan untuk konteks Pesantren OS:
DSM untuk dependency antar modul, DDD Context Mapping untuk pola relasi,
Event Storming untuk chain of events lintas domain.

---

### 5A. DSM — Dependency Structure Matrix

Buat matriks dependency modul ini terhadap semua modul lain.

| Modul | Finance | Boarding | Akademik | Commerce | HR/SDM | Aset | PPSB |
|-------|---------|----------|----------|----------|--------|------|------|
| **[MODUL INI]** | | | | | | | |

Isi sel:
- ● = dependency eksplisit (import store / baca db domain lain di dalam store)
- ⚠️ = dependency lewat db.ts di komponen (sesuai Aturan #2 — ini yang benar)
- ○ = tidak ada dependency

Setelah matriks, identifikasi:

**CIRCULAR DEPENDENCY** — A bergantung ke B, B bergantung ke A
→ Pelanggaran Aturan #1 CLAUDE.md, harus diputus — tandai 🔴

**HIGH FAN-OUT** — modul ini bergantung ke ≥3 domain lain
→ Fragile, perubahan di domain lain bisa rusak modul ini — tandai 🟡

**HIGH FAN-IN** — ≥3 modul lain bergantung ke modul ini
→ Kritikal, perubahan di sini bisa rusak banyak hal — tandai 🟡

---

### 5B. DDD Context Mapping

Untuk setiap dependency yang ditemukan di 5A, identifikasi pola relasinya:

| Dependency | Pola | Implementasi Saat Ini | Sesuai Aturan #1? |
|------------|------|-----------------------|-------------------|
| [Modul Ini] → Finance | Customer-Supplier | baca db.tagihan di komponen | ✅ / ❌ |
| ... | ... | ... | ... |

Pola yang relevan untuk Pesantren OS:

**SHARED KERNEL** → dua domain berbagi struktur data via packages/shared
✅ Benar jika lewat types/index.ts dan db.ts
❌ Salah jika domain duplikasi interface lokal

**CUSTOMER-SUPPLIER** → modul A butuh data dari modul B, B tidak peduli A
✅ Benar jika A baca db.[array-B] langsung di komponen
❌ Salah jika A import store B

**ANTICORRUPTION LAYER** → modul A filter/translate data dari B sebelum dipakai
✅ Benar jika ada fungsi helper lokal yang isolasi data asing
❌ Salah jika data domain lain langsung dipakai tanpa isolasi

**PUBLISHED LANGUAGE** → kontrak data stabil yang dipakai banyak domain
✅ Benar jika interface sudah di types/index.ts
❌ Salah jika type didefinisikan ulang di komponen lokal

Untuk setiap pola yang ❌: sebutkan file konkret yang harus diperbaiki.

---

### 5C. Event Storming — Chain of Events

Petakan semua event yang dipicu dari aksi dalam modul ini.

Format per chain:
```
TRIGGER: [aksi user atau kondisi sistem]
  → [Domain Ini] Event: [nama event, past tense]
    → [Domain Lain] Effect: [efek yang terjadi]
      → [Domain Lain lagi] Effect: [efek berantai jika ada]

Error path:
  → Jika step X gagal: [apa yang terjadi, apakah rollback ada?]
```

Setelah semua chain dipetakan, evaluasi 3 hal:

**IDEMPOTENCY** — bisakah event yang sama terpicu dua kali?
- Jika ya: adakah guard/check yang mencegah duplikasi efek?
- Referensi standar: kirimOrderPOSkeKDS di kdsStore sudah idempoten

**ROLLBACK** — jika satu step dalam chain gagal, apakah state tetap konsisten?
- Identifikasi chain yang tidak punya rollback
- Nilai risiko: apakah kegagalan ini bisa menciptakan data yang inconsistent?

**MISSING CHAIN** — adakah event yang seharusnya memicu efek di domain lain
tapi belum diimplementasikan?
- Bandingkan dengan Cross-Domain Reference Table di CLAUDE.md
- Tandai [DEPENDENCY: Domain X P-sekian] untuk yang memang sengaja di-defer

---

## BAGIAN 6 — BENCHMARK WORLD-CLASS

Cari referensi best practice untuk modul $ARGUMENTS dari minimal 3 produk SaaS terkemuka di kategori ini.

Untuk setiap benchmark:
- Nama produk & fitur spesifik yang dirujuk
- Pattern atau keputusan desain yang mereka terapkan
- Alasan kenapa ini dianggap best practice
- Relevansi untuk konteks pesantren: Tinggi / Sedang / Rendah
- Feasibility: bisa dikerjakan sekarang / tunggu Bobi (backend)

---

## BAGIAN 7 — GAP ANALYSIS

Gabungkan semua temuan dari Bagian 3–6 ke satu tabel.

| ID | Dimensi | Framework | Temuan | Kondisi Saat Ini | Standar | Gap |
|----|---------|-----------|--------|-----------------|---------|-----|
| G01 | UX | Nielsen H1 | ... | ... | ... | 🔴 |
| G02 | UX | ISO 9241 Efficiency | ... | ... | ... | 🟡 |
| G03 | UI | Gestalt Proximity | ... | ... | ... | 🟡 |
| G04 | UI | WCAG Contrast | ... | ... | ... | 🔴 |
| G05 | Dependency | DSM | ... | ... | Aturan #1 | 🔴 |
| G06 | Event Chain | Event Storming | ... | ... | Cross-Domain Table | 🔴 |
| G07 | Fitur | Benchmark [produk] | ... | ... | ... | 🟡 |

Gap Level:
🔴 Kritis — berdampak ke workflow utama, data integrity, atau pelanggaran arsitektur
🟡 Minor — mengurangi efisiensi atau kenyamanan
🟢 Nice-to-have — enhancement, bukan blocker

---

## BAGIAN 8 — REKOMENDASI PRIORITAS

### TIER 1 — Quick Win
Effort rendah, impact tinggi. Bisa dikerjakan sekarang tanpa backend.

Format per item:
[G-ID] Masalah: ...
       Solusi: ...
       File: apps/panel/src/pages/...
       Dasar teori: Nielsen H1 / Shneiderman R3 / DSM / dll

### TIER 2 — Sprint Berikutnya
Effort sedang, impact tinggi. Mungkin butuh perubahan store atau types.

Format per item:
[G-ID] Masalah: ...
       Solusi: ...
       Dependensi: [file atau modul lain yang harus disentuh]
       Dasar teori: ...

### TIER 3 — Backlog / Arsitektur
Butuh keputusan lebih besar, atau tunggu Bobi untuk backend.

Format per item:
[G-ID] Masalah: ...
       Opsi A: ... (trade-off: ...)
       Opsi B: ... (trade-off: ...)
       Rekomendasi: ...

---

## CONSTRAINTS

- Jangan ubah kode apapun — ini audit, bukan implementasi
- Setiap temuan wajib referensikan file + nama komponen spesifik (format: file.tsx:baris)
- Setiap rekomendasi wajib sebutkan framework yang mendasarinya
- Dependency yang melanggar Aturan #1 CLAUDE.md → langsung masuk Tier 1
- Missing event chain: cek Cross-Domain Reference Table di CLAUDE.md dulu
  sebelum klaim sebagai gap — mungkin sudah sengaja di-defer dengan [DEPENDENCY]
- Benchmark: realistis untuk tim kecil dan konteks pesantren
- Pisahkan secara eksplisit: bisa dikerjakan sekarang vs tunggu Bobi
