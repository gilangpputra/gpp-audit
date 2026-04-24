import { useState } from 'react'
import { api, type PesantrenConfig } from '../lib/api'

const ALL_MODULES = [
  { id: 'ppsb', label: 'PPSB' },
  { id: 'finance', label: 'Keuangan' },
  { id: 'akademik', label: 'Akademik' },
  { id: 'boarding', label: 'Boarding' },
  { id: 'commerce', label: 'Unit Usaha' },
  { id: 'hr', label: 'HR/SDM' },
  { id: 'aset', label: 'Manajemen Aset' },
  { id: 'kds', label: 'KDS' },
  { id: 'cms', label: 'CMS' },
  { id: 'payment-gateway', label: 'Payment Gateway' },
]

interface Props {
  pesantrenId: string
  initialConfig: PesantrenConfig
  onSaved: () => void
}

export default function PesantrenConfigPage({ pesantrenId, initialConfig, onSaved }: Props) {
  const [config, setConfig] = useState<PesantrenConfig>({
    primaryColor: '#2563EB',
    secondaryColor: '#7C3AED',
    accentColor: '#F59E0B',
    namaTampilan: '',
    tagline: '',
    activeModules: [],
    ...initialConfig,
  })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  function toggleModule(id: string) {
    const current = config.activeModules ?? []
    if (current.includes(id)) {
      setConfig(c => ({ ...c, activeModules: current.filter(m => m !== id) }))
    } else {
      setConfig(c => ({ ...c, activeModules: [...current, id] }))
    }
  }

  async function handleSave() {
    setLoading(true)
    setMsg('')
    try {
      await api.updateConfig(pesantrenId, config)
      setMsg('Konfigurasi berhasil disimpan')
      onSaved()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Gagal menyimpan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {msg && (
        <div className="bg-white/5 border border-white/10 text-white/70 text-sm rounded-lg px-4 py-2">
          {msg}
        </div>
      )}

      {/* Display */}
      <section>
        <h3 className="text-white/60 text-xs uppercase tracking-wider mb-3">Identitas Tampilan</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-white/50 text-sm mb-1">Nama Tampilan</label>
            <input
              value={config.namaTampilan ?? ''}
              onChange={e => setConfig(c => ({ ...c, namaTampilan: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/50"
              placeholder="Pesantren Madinatunnajah"
            />
          </div>
          <div>
            <label className="block text-white/50 text-sm mb-1">Tagline</label>
            <input
              value={config.tagline ?? ''}
              onChange={e => setConfig(c => ({ ...c, tagline: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/50"
              placeholder="Membangun generasi Qurani..."
            />
          </div>
        </div>
      </section>

      {/* Colors */}
      <section>
        <h3 className="text-white/60 text-xs uppercase tracking-wider mb-3">Warna Brand</h3>
        <div className="grid grid-cols-3 gap-4">
          <ColorPicker
            label="Primer"
            value={config.primaryColor ?? '#2563EB'}
            onChange={v => setConfig(c => ({ ...c, primaryColor: v }))}
          />
          <ColorPicker
            label="Sekunder"
            value={config.secondaryColor ?? '#7C3AED'}
            onChange={v => setConfig(c => ({ ...c, secondaryColor: v }))}
          />
          <ColorPicker
            label="Aksen"
            value={config.accentColor ?? '#F59E0B'}
            onChange={v => setConfig(c => ({ ...c, accentColor: v }))}
          />
        </div>
      </section>

      {/* Modules */}
      <section>
        <h3 className="text-white/60 text-xs uppercase tracking-wider mb-3">Modul Aktif</h3>
        <div className="grid grid-cols-2 gap-2">
          {ALL_MODULES.map(m => {
            const active = (config.activeModules ?? []).includes(m.id)
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => toggleModule(m.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition text-left ${
                  active
                    ? 'border-gold/40 bg-gold/10 text-gold'
                    : 'border-white/10 bg-white/3 text-white/50 hover:bg-white/5'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${active ? 'bg-gold' : 'bg-white/20'}`} />
                {m.label}
              </button>
            )
          })}
        </div>
      </section>

      <button
        onClick={() => void handleSave()}
        disabled={loading}
        className="px-6 py-2 bg-gold text-primary font-semibold text-sm rounded-lg hover:bg-gold/90 disabled:opacity-50"
      >
        {loading ? 'Menyimpan...' : 'Simpan Konfigurasi'}
      </button>
    </div>
  )
}

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-white/50 text-xs mb-1">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
        />
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="flex-1 bg-white/5 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-gold/50"
        />
      </div>
    </div>
  )
}
