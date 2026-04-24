import { Link } from 'react-router-dom'
import { UserPlus, Users, GraduationCap, Briefcase, ChevronRight } from 'lucide-react'

const PORTALS = [
  {
    icon: UserPlus,
    judul: 'Calon Santri',
    desc: 'Pendaftaran santri baru, cek status seleksi, dan informasi biaya pendidikan bagi pendaftar baru.',
    href: '/masuk',
    iconBg: 'bg-blue-50 text-blue-600',
    accent: 'border-l-4 border-blue-400',
    linkColor: 'text-blue-600',
  },
  {
    icon: Users,
    judul: 'Orang Tua',
    desc: 'Pantau perkembangan akademik, kehadiran, kedisiplinan, dan administrasi keuangan putra-putri Anda.',
    href: '/ortu/login',
    iconBg: 'bg-primary-50 text-primary-600',
    accent: 'border-l-4 border-primary-500',
    linkColor: 'text-primary-600',
  },
  {
    icon: GraduationCap,
    judul: 'Santri Aktif',
    desc: 'Akses materi pembelajaran, jadwal kegiatan harian, pengumpulan tugas, dan nilai ujian.',
    href: '/santri/masuk',
    iconBg: 'bg-blue-50 text-blue-600',
    accent: 'border-l-4 border-blue-400',
    linkColor: 'text-blue-600',
  },
  {
    icon: Briefcase,
    judul: 'Karyawan',
    desc: 'Sistem informasi SDM, manajemen pengajaran bagi guru, presensi, dan administrasi pesantren.',
    href: '/karyawan/masuk',
    iconBg: 'bg-amber-50 text-amber-600',
    accent: 'border-l-4 border-amber-400',
    linkColor: 'text-amber-600',
  },
]

export function PortalHubPage() {
  return (
    <div className="min-h-[80vh] bg-gray-100 flex items-center">
      <div className="max-w-4xl mx-auto px-4 py-20 w-full">
        <div className="text-center mb-14">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Portal Pesantren Madinatunnajah
          </h1>
          <p className="text-gray-500 max-w-md mx-auto">
            Akses satu pintu untuk seluruh civitas akademika. Silakan pilih portal yang sesuai dengan profil Anda.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {PORTALS.map(p => (
            <Link
              key={p.href}
              to={p.href}
              className={`bg-white rounded-2xl ${p.accent} overflow-hidden p-6 flex gap-4 items-start hover:shadow-lg transition-all group`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${p.iconBg}`}>
                <p.icon className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 mb-1.5 text-lg">{p.judul}</p>
                <p className="text-sm text-gray-500 leading-relaxed mb-4">{p.desc}</p>
                <span className={`inline-flex items-center gap-1 text-sm font-medium ${p.linkColor}`}>
                  Masuk Portal <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
