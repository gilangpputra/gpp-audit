import { useSearchParams } from 'react-router-dom'
import { CommerceSidebar }        from './CommerceSidebar'
import { DashboardCommerceTab }   from './DashboardCommerceTab'
import { OutletPage }             from './outlet/OutletPage'
import { ProdukPage }             from './inventori/ProdukPage'
import { StokMutasiPage }         from './inventori/StokMutasiPage'
import { WasteLogPage }           from './inventori/WasteLogPage'
import { BundlingPage }           from './inventori/BundlingPage'
import { KasirPage }              from './pos/KasirPage'
import { RiwayatTransaksiPage }   from './pos/RiwayatTransaksiPage'
import { MitraPage }              from './konsinyasi/MitraPage'
import { HutangKomisiPage }       from './konsinyasi/HutangKomisiPage'
import { PenjualanPage }          from './laporan/PenjualanPage'
import { ProdukTerlarisPage }     from './laporan/ProdukTerlarisPage'
import { LaporanMarginPage }      from './laporan/LaporanMarginPage'
import { LaporanWastePage }       from './laporan/LaporanWastePage'
import { LaporanKonsinyasiPage }  from './laporan/LaporanKonsinyasiPage'
import { PromoPage }              from './promo/PromoPage'
import { ShiftPage }             from './outlet/ShiftPage'
import { PelangganPage }         from './pelanggan/PelangganPage'
import { BarcodePage }           from './inventori/BarcodePage'
import { BahanBakuPage }         from './inventori/BahanBakuPage'
import { ResepProduksiPage }     from './produksi/ResepProduksiPage'
import { BakeryProduksiPage }    from './produksi/BakeryProduksiPage'
import { FCProduksiPage }        from './produksi/FCProduksiPage'
import { WasteLogProduksiPage }  from './produksi/WasteLogProduksiPage'
import TemplateProduksiPage     from './produksi/TemplateProduksiPage'
import KomisiHarianPage         from './konsinyasi/KomisiHarianPage'

function CommerceContent() {
  const [searchParams] = useSearchParams()
  const section = searchParams.get('section') ?? 'dashboard'
  const sub     = searchParams.get('sub') ?? ''

  if (section === 'dashboard') return <DashboardCommerceTab />

  if (section === 'pos') {
    if (!sub || sub === 'kasir')   return <KasirPage />
    if (sub === 'riwayat')         return <RiwayatTransaksiPage />
  }

  if (section === 'inventori') {
    if (!sub || sub === 'produk')  return <ProdukPage />
    if (sub === 'stok')            return <StokMutasiPage />
    if (sub === 'waste')           return <WasteLogPage />
    if (sub === 'bundling')        return <BundlingPage />
    if (sub === 'barcode')         return <BarcodePage />
    if (sub === 'bahan-baku')      return <BahanBakuPage />
  }

  if (section === 'produksi') {
    if (!sub || sub === 'resep')          return <ResepProduksiPage />
    if (sub === 'bakery')                 return <BakeryProduksiPage />
    if (sub === 'fc')                     return <FCProduksiPage />
    if (sub === 'waste-produksi')         return <WasteLogProduksiPage />
    if (sub === 'template-produksi')      return <TemplateProduksiPage />
    return <ResepProduksiPage />
  }

  if (section === 'promo') return <PromoPage />

  if (section === 'outlet') {
    if (!sub || sub === 'daftar')  return <OutletPage />
    if (sub === 'shift')           return <ShiftPage />
  }

  if (section === 'pelanggan') return <PelangganPage />

  if (section === 'konsinyasi') {
    if (!sub || sub === 'mitra')             return <MitraPage />
    if (sub === 'penerimaan-konsinyasi')     return <MitraPage />
    if (sub === 'komisi')                    return <HutangKomisiPage />
    if (sub === 'komisi-harian')             return <KomisiHarianPage />
  }

  if (section === 'laporan') {
    if (!sub || sub === 'penjualan')    return <PenjualanPage />
    if (sub === 'terlaris')             return <ProdukTerlarisPage />
    if (sub === 'margin')               return <LaporanMarginPage />
    if (sub === 'waste-laporan')        return <LaporanWastePage />
    if (sub === 'konsinyasi-laporan')   return <LaporanKonsinyasiPage />
  }

  return <DashboardCommerceTab />
}

export function CommercePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Commerce</h1>
        <p className="text-sm text-gray-500 mt-0.5">POS, inventori, dan manajemen outlet pesantren</p>
      </div>
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden flex" style={{ minHeight: '70vh' }}>
        <CommerceSidebar />
        <div className="flex-1 overflow-y-auto p-5 md:p-6">
          <CommerceContent />
        </div>
      </div>
    </div>
  )
}
