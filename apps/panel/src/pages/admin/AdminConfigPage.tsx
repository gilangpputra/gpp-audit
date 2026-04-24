import { useState } from 'react'
import { Building2, Users, Landmark, GraduationCap, Info } from 'lucide-react'
import { PesantrenConfigTab } from './config/PesantrenConfigTab'
import { PenggunaConfigTab } from './config/PenggunaConfigTab'
import { KeuanganConfigTab } from './config/KeuanganConfigTab'
import { AkademikConfigTab } from './config/AkademikConfigTab'
import { SistemInfoTab } from './config/SistemInfoTab'

type TabKey = 'pesantren' | 'pengguna' | 'keuangan' | 'akademik' | 'sistem'

const TABS: { key: TabKey; label: string; icon: React.ElementType; desc: string }[] = [
  { key: 'pesantren', label: 'Pesantren',        icon: Building2,     desc: 'Info, lembaga, tahun ajaran' },
  { key: 'pengguna',  label: 'Pengguna & Akses', icon: Users,         desc: 'Staf, role, hak akses' },
  { key: 'keuangan',  label: 'Keuangan',         icon: Landmark,      desc: 'Jenis tagihan, COA, periode' },
  { key: 'akademik',  label: 'Akademik',         icon: GraduationCap, desc: 'Kelas, mapel, ekskul' },
  { key: 'sistem',    label: 'Info Sistem',      icon: Info,          desc: 'Versi, DB, roadmap' },
]

export function AdminConfigPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('pesantren')
  const active = TABS.find(t => t.key === activeTab)!

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Konfigurasi Admin</h1>
        <p className="text-sm text-gray-500 mt-1">Pengaturan sistem, pengguna, dan konfigurasi modul</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Tabs */}
        <div className="w-52 shrink-0 space-y-1">
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`w-full flex items-start gap-3 px-3 py-3 rounded-xl text-left transition-colors ${
                activeTab === tab.key
                  ? 'bg-primary-50 border border-primary-100'
                  : 'hover:bg-gray-50 border border-transparent'
              }`}
            >
              <tab.icon className={`w-4 h-4 mt-0.5 shrink-0 ${activeTab === tab.key ? 'text-primary-600' : 'text-gray-400'}`} />
              <div>
                <p className={`text-sm font-medium leading-tight ${activeTab === tab.key ? 'text-primary-700' : 'text-gray-700'}`}>
                  {tab.label}
                </p>
                <p className="text-xs text-gray-400 mt-0.5 leading-tight">{tab.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Content Panel */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-gray-100">
            <active.icon className="w-5 h-5 text-primary-600" />
            <div>
              <h2 className="font-bold text-gray-900">{active.label}</h2>
              <p className="text-xs text-gray-400">{active.desc}</p>
            </div>
          </div>

          {activeTab === 'pesantren' && <PesantrenConfigTab />}
          {activeTab === 'pengguna'  && <PenggunaConfigTab />}
          {activeTab === 'keuangan'  && <KeuanganConfigTab />}
          {activeTab === 'akademik'  && <AkademikConfigTab />}
          {activeTab === 'sistem'    && <SistemInfoTab />}
        </div>
      </div>
    </div>
  )
}
