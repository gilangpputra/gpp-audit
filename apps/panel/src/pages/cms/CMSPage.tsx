import { Routes, Route, Navigate } from 'react-router-dom'
import { CMSSidebar } from './CMSSidebar'
import { DashboardCMSPage } from './dashboard/DashboardCMSPage'
import { DaftarArtikelPage } from './artikel/DaftarArtikelPage'
import { FormArtikelPage } from './artikel/FormArtikelPage'
import { ApprovalArtikelPage } from './artikel/ApprovalArtikelPage'
import { DaftarPengumumanPage } from './pengumuman/DaftarPengumumanPage'
import { FormPengumumanPage } from './pengumuman/FormPengumumanPage'
import { KategoriPage } from './aset/KategoriPage'
import { TagsPage } from './aset/TagsPage'
import { MediaLibraryPage } from './aset/MediaLibraryPage'
import { NavigasiPage } from './website/NavigasiPage'
import { FooterConfigPage } from './website/FooterConfigPage'
import { KeunggulanPage } from './website/KeunggulanPage'
import { StatistikPage } from './website/StatistikPage'
import { TestimoniPage } from './website/TestimoniPage'
import { ApprovalQueuePage } from './ApprovalQueuePage'
import { DaftarAlbumPage } from './galeri/DaftarAlbumPage'
import { DetailAlbumPage } from './galeri/DetailAlbumPage'
import { DaftarBannerPage } from './banner/DaftarBannerPage'
import { FormBannerPage } from './banner/FormBannerPage'
import { DaftarHalamanPage } from './halaman/DaftarHalamanPage'
import { FormHalamanPage } from './halaman/FormHalamanPage'
import { LogAktivitasCMSPage } from './log/LogAktivitasCMSPage'

export function CMSPage() {
  return (
    <div className="flex h-full">
      <CMSSidebar />
      <div className="flex-1 overflow-y-auto">
        <Routes>
          <Route index element={<DashboardCMSPage />} />
          <Route path="artikel" element={<DaftarArtikelPage />} />
          <Route path="artikel/baru" element={<FormArtikelPage />} />
          <Route path="artikel/:id/edit" element={<FormArtikelPage />} />
          <Route path="pengumuman" element={<DaftarPengumumanPage />} />
          <Route path="pengumuman/baru" element={<FormPengumumanPage />} />
          <Route path="pengumuman/:id/edit" element={<FormPengumumanPage />} />
          <Route path="approval" element={<ApprovalQueuePage />} />
          <Route path="approval/artikel" element={<ApprovalArtikelPage />} />
          <Route path="galeri" element={<DaftarAlbumPage />} />
          <Route path="galeri/:albumId" element={<DetailAlbumPage />} />
          <Route path="banner" element={<DaftarBannerPage />} />
          <Route path="banner/:id" element={<FormBannerPage />} />
          <Route path="halaman" element={<DaftarHalamanPage />} />
          <Route path="halaman/:id" element={<FormHalamanPage />} />
          <Route path="kategori" element={<KategoriPage />} />
          <Route path="tags" element={<TagsPage />} />
          <Route path="media" element={<MediaLibraryPage />} />
          <Route path="navigasi" element={<NavigasiPage />} />
          <Route path="footer" element={<FooterConfigPage />} />
          <Route path="keunggulan" element={<KeunggulanPage />} />
          <Route path="statistik" element={<StatistikPage />} />
          <Route path="testimoni" element={<TestimoniPage />} />
          <Route path="log-aktivitas" element={<LogAktivitasCMSPage />} />
          <Route path="*" element={<Navigate to="/cms" replace />} />
        </Routes>
      </div>
    </div>
  )
}
