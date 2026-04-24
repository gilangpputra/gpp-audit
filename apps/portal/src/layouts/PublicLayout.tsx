import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Menu, X, Facebook, Instagram, Youtube, ArrowRight, MapPin, Phone, Mail } from 'lucide-react'
import { db } from '@shared/index'

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  const navItems = [...db.menuNavigasi].sort((a, b) => a.urutan - b.urutan)
  const config = db.siteConfig[0]

  const handleNav = (url: string) => {
    setMenuOpen(false)
    navigate(url)
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-primary-700 flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <div className="hidden sm:block">
              <p className="font-bold text-primary-700 text-sm leading-tight">
                {config?.nama_pesantren ?? 'Pesantren Madinatunnajah'}
              </p>
              <p className="text-[10px] text-gray-500">Ciawi, Bogor</p>
            </div>
          </Link>

          {/* Desktop menu */}
          <div className="hidden md:flex items-center">
            {navItems.map(item => (
              <NavLink
                key={item.id}
                to={item.url ?? '/'}
                className={({ isActive }) =>
                  `px-3 py-5 text-sm font-medium transition-colors border-b-2 ${
                    isActive
                      ? 'text-primary-700 border-primary-600'
                      : 'text-gray-600 hover:text-primary-700 border-transparent'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* CTA + hamburger */}
          <div className="flex items-center gap-2">
            <Link
              to="/portal"
              className="hidden sm:inline-flex items-center gap-1.5 border border-gray-300 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:border-primary-600 hover:text-primary-700 transition-colors"
            >
              Masuk
            </Link>
            <Link
              to="/penerimaan"
              className="hidden sm:inline-flex items-center gap-1.5 bg-primary-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-800 transition-colors"
            >
              Daftar Sekarang <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={() => setMenuOpen(v => !v)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleNav(item.url ?? '/')}
                className="w-full text-left px-3 py-2.5 text-sm rounded-lg text-gray-700 hover:bg-primary-50 hover:text-primary-700 font-medium transition-colors"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-gray-100 mt-2 space-y-2">
              <button
                onClick={() => handleNav('/portal')}
                className="w-full border border-gray-300 text-gray-700 text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Masuk Portal
              </button>
              <button
                onClick={() => handleNav('/penerimaan')}
                className="w-full bg-primary-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg hover:bg-primary-800 transition-colors"
              >
                Daftar Sekarang
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Page content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-primary-900 text-gray-300">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-3 gap-10">
            {/* Kolom 1: Brand + sosmed */}
            <div>
              <p className="text-white font-bold text-base mb-2">
                {config?.nama_pesantren ?? 'Pesantren Madinatunnajah'}
              </p>
              <p className="text-sm leading-relaxed text-gray-400 mb-5">
                Membangun generasi Qurani, berakhlak mulia, dan berwawasan luas untuk masa depan yang lebih baik.
              </p>
              <div className="flex gap-2">
                {config?.facebook_url && (
                  <a href={config.facebook_url} target="_blank" rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-primary-800 hover:bg-primary-700 flex items-center justify-center transition-colors">
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
                {config?.instagram_url && (
                  <a href={config.instagram_url} target="_blank" rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-primary-800 hover:bg-primary-700 flex items-center justify-center transition-colors">
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
                {config?.youtube_url && (
                  <a href={config.youtube_url} target="_blank" rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-primary-800 hover:bg-primary-700 flex items-center justify-center transition-colors">
                    <Youtube className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Kolom 2: Tautan Cepat */}
            <div>
              <p className="text-white font-semibold text-sm mb-4">Tautan Cepat</p>
              <ul className="space-y-2.5">
                {navItems.map(item => (
                  <li key={item.id}>
                    <Link
                      to={item.url ?? '/'}
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kolom 3: Kontak & Lokasi */}
            <div>
              <p className="text-white font-semibold text-sm mb-4">Kontak & Lokasi</p>
              <ul className="space-y-3">
                {config?.alamat && (
                  <li className="flex gap-3 text-sm">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-primary-200" />
                    <span className="text-gray-400">{config.alamat}</span>
                  </li>
                )}
                {config?.telp && (
                  <li className="flex gap-3 text-sm">
                    <Phone className="w-4 h-4 shrink-0 mt-0.5 text-primary-200" />
                    <span className="text-gray-400">{config.telp}</span>
                  </li>
                )}
                {config?.email && (
                  <li className="flex gap-3 text-sm">
                    <Mail className="w-4 h-4 shrink-0 mt-0.5 text-primary-200" />
                    <span className="text-gray-400">{config.email}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-primary-800 mt-10 pt-6 text-xs text-center text-gray-500">
            {config?.copyright_text ?? `© ${new Date().getFullYear()} Pesantren Madinatunnajah. All rights reserved.`}
          </div>
        </div>
      </footer>
    </div>
  )
}
