import { useState } from 'react'
import { Bell, Info } from 'lucide-react'

type KategoriPengumuman = 'Umum' | 'Akademik' | 'Boarding'

interface Pengumuman {
  id: string
  judul: string
  tanggal: string
  kategori: KategoriPengumuman
  isi: string
}

// Data hardcoded — akan diganti dengan CMS P3
const PENGUMUMAN_DATA: Pengumuman[] = [
  {
    id: 'peng-001',
    judul: 'Libur Idul Fitri 1447 H',
    tanggal: '2026-03-15',
    kategori: 'Umum',
    isi: 'Seluruh santri dan keluarga besar Pesantren Madinatunnajah mengucapkan Selamat Hari Raya Idul Fitri 1447 H. Kegiatan belajar mengajar akan kembali dimulai pada tanggal 25 Maret 2026.',
  },
  {
    id: 'peng-002',
    judul: 'Jadwal UTS Semester Genap 2025/2026',
    tanggal: '2026-03-10',
    kategori: 'Akademik',
    isi: 'Ujian Tengah Semester (UTS) Semester Genap akan dilaksanakan mulai tanggal 14-18 April 2026. Santri diwajibkan membawa kartu ujian. Bagi yang belum melunasi SPP harap segera menghubungi bagian keuangan.',
  },
  {
    id: 'peng-003',
    judul: 'Program Pondok Ramadhan 1447H',
    tanggal: '2026-03-01',
    kategori: 'Boarding',
    isi: 'Seluruh santri wajib mengikuti program Pondok Ramadhan yang dimulai pada 1 Ramadhan 1447H. Jadwal kegiatan akan dibagikan oleh wali kelas masing-masing. Orang tua diharapkan tidak mengunjungi santri selama minggu pertama Ramadhan.',
  },
  {
    id: 'peng-004',
    judul: 'Pendaftaran Ekskul Semester Genap',
    tanggal: '2026-02-20',
    kategori: 'Akademik',
    isi: 'Pendaftaran ekstrakurikuler semester genap dibuka mulai 25 Februari 2026. Santri dapat mendaftar maksimal 2 ekskul. Formulir pendaftaran tersedia di meja administrasi akademik.',
  },
  {
    id: 'peng-005',
    judul: 'Tata Tertib Penggunaan Fasilitas Asrama',
    tanggal: '2026-02-10',
    kategori: 'Boarding',
    isi: 'Demi kenyamanan bersama, seluruh santri diwajibkan menjaga kebersihan kamar dan area asrama. Pemeriksaan kamar rutin akan dilakukan setiap Jumat pagi. Santri yang melanggar akan mendapat teguran dan poin pelanggaran.',
  },
]

const KATEGORI_OPTIONS: (KategoriPengumuman | 'Semua')[] = ['Semua', 'Umum', 'Akademik', 'Boarding']

const KATEGORI_COLORS: Record<KategoriPengumuman, string> = {
  Umum:     'bg-blue-100 text-blue-700',
  Akademik: 'bg-emerald-100 text-emerald-700',
  Boarding: 'bg-purple-100 text-purple-700',
}

export function PengumumanSantriPage() {
  const [filterKategori, setFilterKategori] = useState<KategoriPengumuman | 'Semua'>('Semua')
  const [selectedId, setSelectedId] = useState<string | null>(PENGUMUMAN_DATA[0].id)

  const filtered = PENGUMUMAN_DATA.filter(p =>
    filterKategori === 'Semua' || p.kategori === filterKategori
  )

  const selected = PENGUMUMAN_DATA.find(p => p.id === selectedId)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Pengumuman</h1>
          <p className="text-sm text-gray-500">Info terbaru dari pesantren</p>
        </div>
        <div className="flex items-center gap-2 text-xs bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1.5 rounded-full">
          <Info className="w-3.5 h-3.5" />
          Konten akan dikelola CMS P3
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {KATEGORI_OPTIONS.map(k => (
          <button
            key={k}
            onClick={() => setFilterKategori(k)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              filterKategori === k
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="flex gap-4">
        {/* List */}
        <div className="w-64 shrink-0 space-y-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-sm">Tidak ada pengumuman.</div>
          ) : filtered.map(p => (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left bg-white rounded-xl border p-3 transition-colors ${
                selectedId === p.id ? 'border-emerald-400 bg-emerald-50' : 'border-gray-100 hover:border-gray-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${KATEGORI_COLORS[p.kategori]}`}>
                  {p.kategori}
                </span>
              </div>
              <p className="text-xs font-medium text-gray-800 line-clamp-2">{p.judul}</p>
              <p className="text-[10px] text-gray-400 mt-1">
                {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(p.tanggal))}
              </p>
            </button>
          ))}
        </div>

        {/* Detail */}
        <div className="flex-1">
          {selected ? (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">{selected.judul}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${KATEGORI_COLORS[selected.kategori]}`}>
                      {selected.kategori}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(selected.tanggal))}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{selected.isi}</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 py-12 text-center text-gray-400 text-sm">
              Pilih pengumuman untuk membaca detail.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
