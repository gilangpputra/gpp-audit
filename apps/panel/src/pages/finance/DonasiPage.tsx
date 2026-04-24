import { useState } from 'react'
import { TabProgram, TabDonatur, TabTransaksiDonasi } from './DonasiPageParts'

type Tab = 'program' | 'donatur' | 'transaksi'

export function DonasiPage() {
  const [activeTab, setActiveTab] = useState<Tab>('program')
  const [, forceUpdate] = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  const TABS: { key: Tab; label: string }[] = [
    { key: 'program',   label: 'Program' },
    { key: 'donatur',   label: 'Donatur' },
    { key: 'transaksi', label: 'Transaksi' },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Donasi Terstruktur</h2>
        <p className="text-xs text-gray-500">Kelola program, donatur, dan transaksi donasi/wakaf dengan workflow konfirmasi</p>
      </div>
      <div className="flex gap-1 border-b border-gray-200">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === t.key ? 'text-primary-700 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {activeTab === 'program'   && <TabProgram refresh={refresh} />}
      {activeTab === 'donatur'   && <TabDonatur refresh={refresh} />}
      {activeTab === 'transaksi' && <TabTransaksiDonasi refresh={refresh} />}
    </div>
  )
}
