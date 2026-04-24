import { Link } from 'react-router-dom'
import { BookOpen, ArrowRight, CheckCircle2, Clock, GraduationCap, BookMarked, School } from 'lucide-react'
import { db } from '@shared/index'

const TAHAPAN = [
  { no: '1', judul: 'Pendaftaran Online', desc: 'Mengisi formulir biodata lengkap calon santri dan orang tua melalui website resmi.' },
  { no: '2', judul: 'Pembayaran Biaya Seleksi', desc: 'Melakukan transfer biaya pendaftaran sesuai instruksi pada dashboard pendaftaran.' },
  { no: '3', judul: 'Upload Berkas', desc: 'Melampirkan dokumen seperti Akta Kelahiran, Kartu Keluarga, dan Rapor terakhir.' },
  { no: '4', judul: 'Ujian Seleksi', desc: 'Mengikuti tes akademik, tes baca tulis Al-Qur\'an, dan wawancara sesuai jadwal.' },
  { no: '5', judul: 'Pengumuman Kelulusan', desc: 'Hasil seleksi dapat dilihat melalui akun masing-masing pada tanggal yang ditentukan.' },
  { no: '6', judul: 'Daftar Ulang', desc: 'Penyelesaian administrasi dan pengambilan perlengkapan santri bagi yang lulus.' },
]

const LEMBAGA_DESC: Record<string, string> = {
  MI: 'Pendidikan dasar yang menyeimbangkan dasar-dasar agama Islam dan kurikulum umum untuk membentuk karakter sejak dini.',
  MTs: 'Pendidikan tingkat menengah pertama dengan fokus pada tahfidz Al-Qur\'an dan penguasaan bahasa Arab & Inggris.',
  MA: 'Persiapan matang menuju perguruan tinggi ternama dengan kurikulum integratif dan pendidikan kepemimpinan santri.',
}

const LEMBAGA_ICON: Record<string, React.ElementType> = {
  MI: School,
  MTs: BookMarked,
  MA: GraduationCap,
}

function statusBadge(status: string) {
  if (status === 'BUKA') return { label: 'PENDAFTARAN BUKA', cls: 'bg-primary-50 text-primary-700' }
  if (status === 'BELUM_BUKA') return { label: 'SEGERA DIBUKA', cls: 'bg-amber-50 text-amber-700' }
  return { label: 'TUTUP', cls: 'bg-gray-100 text-gray-500' }
}

export function PenerimaanPage() {
  const lembagaAktif = db.lembaga.filter(l => l.aktif)
  const gelombangAktif = db.gelombang.find(g => g.status === 'BUKA')
  const tahunAjaran = gelombangAktif?.tahun_ajaran
    ?? db.gelombang[db.gelombang.length - 1]?.tahun_ajaran
    ?? '2026/2027'

  function kuotaLembaga(lembagaId: string) {
    return db.jalur
      .filter(j => j.lembaga_id === lembagaId && j.aktif)
      .reduce((sum, j) => sum + j.kuota, 0)
  }

  return (
    <div className="bg-white">

      {/* Hero */}
      <section className="pt-16 pb-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="font-arabic text-xl text-primary-700 mb-4">اطلبوا العلم من المهد إلى اللحد</p>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-4">
              Penerimaan Santri Baru<br />
              <span className="text-primary-700">Tahun Ajaran {tahunAjaran}</span>
            </h1>
            <p className="text-gray-600 mb-8 leading-relaxed">
              Bergabunglah bersama keluarga besar Pesantren Madinatunnajah Ciawi. Wujudkan masa depan gemilang dengan pendidikan berbasis Al-Qur'an dan kemajuan sains modern.
            </p>
            <div className="flex flex-wrap gap-3">
              {gelombangAktif ? (
                <Link
                  to="/daftar-akun"
                  className="inline-flex items-center gap-2 bg-primary-700 text-white font-semibold px-6 py-3 rounded-lg hover:bg-primary-800 transition-colors"
                >
                  Mulai Pendaftaran <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <span className="inline-flex items-center gap-2 bg-gray-100 text-gray-400 font-semibold px-6 py-3 rounded-lg cursor-not-allowed">
                  Pendaftaran Belum Dibuka
                </span>
              )}
              <Link
                to="/masuk"
                className="inline-flex items-center gap-2 border border-gray-300 text-gray-700 font-semibold px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Sudah Punya Akun
              </Link>
            </div>
          </div>

          <div className="relative hidden md:flex items-center justify-center">
            <div className="w-full h-80 bg-primary-50 rounded-3xl flex items-center justify-center overflow-hidden relative">
              <div className="text-center">
                <div className="text-7xl mb-4">🎓</div>
                <p className="text-primary-700 font-semibold">Pesantren Madinatunnajah</p>
                <p className="text-primary-400 text-sm mt-1">Ciawi, Bogor</p>
              </div>
              {gelombangAktif && (
                <div className="absolute bottom-5 right-5 bg-secondary-400 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-lg text-center leading-snug">
                  Kuota Terbatas<br />
                  <span className="font-normal">{gelombangAktif.nama}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Lembaga */}
      <section className="py-16 px-4 bg-sand-50">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600 text-center mb-2">Pilihan Jenjang</p>
          <h2 className="font-serif text-3xl font-bold text-center text-gray-900 mb-12">Lembaga Pendidikan Kami</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {lembagaAktif.map(l => {
              const kuota = kuotaLembaga(l.id)
              const badge = statusBadge(gelombangAktif?.status ?? 'BELUM_BUKA')
              const Icon = LEMBAGA_ICON[l.singkatan] ?? BookOpen
              return (
                <div key={l.id} className="bg-white border border-gray-100 rounded-2xl p-6 hover:border-primary-200 hover:shadow-md transition-all group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary-600" />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{l.nama}</h3>
                  <p className="text-sm text-gray-500 mb-4 leading-relaxed">
                    {LEMBAGA_DESC[l.singkatan] ?? `Lembaga pendidikan ${l.nama} Pesantren Madinatunnajah.`}
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-xs text-primary-600 font-medium">
                      {kuota > 0 ? `Sisa Kuota: ${kuota} Kursi` : 'Kuota segera diumumkan'}
                    </span>
                    <ArrowRight className="w-4 h-4 text-primary-300 group-hover:text-primary-600 transition-colors" />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Tahapan */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-start">
          <div>
            <h2 className="font-serif text-3xl font-bold text-gray-900 mb-3">Tahapan Pendaftaran</h2>
            <p className="text-gray-500 mb-8 leading-relaxed">
              Ikuti alur pendaftaran santri baru yang sistematis dan transparan melalui platform digital kami.
            </p>
            <div className="bg-primary-900 rounded-2xl h-64 flex flex-col items-center justify-center gap-2">
              <div className="text-5xl">📋</div>
              <p className="text-white font-semibold">Registration Process</p>
              <p className="text-primary-300 text-sm">6 langkah mudah & transparan</p>
            </div>
          </div>

          <div className="space-y-3">
            {TAHAPAN.map(t => (
              <div key={t.no} className="flex gap-4 bg-gray-50 rounded-xl p-4 hover:bg-primary-50 transition-colors">
                <div className="w-8 h-8 bg-primary-700 text-white rounded-lg flex items-center justify-center font-bold text-sm shrink-0">
                  {t.no}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{t.judul}</p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Gelombang */}
      <section className="py-20 px-4 bg-primary-800 text-white text-center">
        {gelombangAktif ? (
          <>
            <div className="inline-flex items-center gap-2 border border-primary-600 text-primary-200 text-xs px-4 py-1.5 rounded-full mb-6">
              <CheckCircle2 className="w-3.5 h-3.5" /> {gelombangAktif.nama} — Terakhir
            </div>
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3">
              Tunggu Apa Lagi? Bergabung Sekarang
            </h2>
            <p className="text-primary-300 mb-8 text-sm">
              Batas akhir pendaftaran gelombang ini adalah{' '}
              <span className="text-white font-semibold underline decoration-primary-500">
                {new Date(gelombangAktif.tanggal_tutup).toLocaleDateString('id-ID', {
                  day: 'numeric', month: 'long', year: 'numeric'
                })}
              </span>. Segera amankan kursi untuk putra-putri Anda.
            </p>
            <Link
              to="/daftar-akun"
              className="inline-flex items-center gap-2 bg-secondary-400 text-white font-bold px-8 py-3.5 rounded-xl hover:bg-secondary-500 transition-colors"
            >
              Daftar Sekarang <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        ) : (
          <>
            <div className="inline-flex items-center gap-2 border border-primary-600 text-primary-200 text-xs px-4 py-1.5 rounded-full mb-6">
              <Clock className="w-3.5 h-3.5" /> Pendaftaran Segera Dibuka
            </div>
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3">Persiapkan Dokumen Anda</h2>
            <p className="text-primary-300 mb-8 text-sm">
              Pantau terus halaman ini untuk informasi pembukaan pendaftaran
            </p>
            <Link
              to="/masuk"
              className="inline-flex items-center gap-2 bg-secondary-400 text-white font-bold px-8 py-3.5 rounded-xl hover:bg-secondary-500 transition-colors"
            >
              Cek Status Pendaftaran <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        )}
      </section>

    </div>
  )
}
