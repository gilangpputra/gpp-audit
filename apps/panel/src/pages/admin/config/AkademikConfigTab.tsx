import { useNavigate } from 'react-router-dom'
import { db } from '@shared/index'
import { ExternalLink } from 'lucide-react'

export function AkademikConfigTab() {
  const navigate = useNavigate()
  const ta = db.tahunAjaran.find(t => t.status === 'AKTIF')
  const semAktif = ta?.semesters.find(s => s.status === 'AKTIF')

  // Kelas aktif (filtered by active TA)
  const kelasAktif = db.kelas.filter(k => k.tahunAjaranId === (ta?.id ?? ''))
  const mapelAktif = db.mataPelajaran.filter(m => m.isActive !== false)
  const ekskulAktif = db.ekskul?.filter(e => e.status === 'AKTIF') ?? []

  return (
    <div className="space-y-6">
      {/* Kelas Aktif */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800">Kelas Aktif ({kelasAktif.length})</h3>
          <button onClick={() => navigate('/akademik?section=master&sub=kelas')} className="flex items-center gap-1 text-xs text-primary-600 hover:underline"><ExternalLink className="w-3 h-3" />Kelola →</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 text-xs text-gray-500 text-left">
              <th className="pb-2 pr-3">Kelas</th><th className="pb-2 pr-3">Lembaga</th><th className="pb-2 pr-3">Wali Kelas</th><th className="pb-2">Jumlah Santri</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {kelasAktif.map(k => {
                const wali = db.staf.find(s => s.id === k.waliKelasId)
                const jumlah = db.masterSantri.filter(s => s.kelas === k.nama && s.status === 'AKTIF').length
                return (
                  <tr key={k.id} className="hover:bg-gray-50">
                    <td className="py-2.5 pr-3 font-medium">{k.nama}</td>
                    <td className="py-2.5 pr-3 text-gray-500">{k.lembagaId}</td>
                    <td className="py-2.5 pr-3 text-gray-500">{wali?.nama ?? '—'}</td>
                    <td className="py-2.5"><span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">{jumlah} santri</span></td>
                  </tr>
                )
              })}
              {kelasAktif.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-sm text-gray-400">Belum ada kelas untuk tahun ajaran ini</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mata Pelajaran */}
      <div className="border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Mata Pelajaran Aktif</p>
            <p className="font-bold text-gray-900 mt-0.5">{mapelAktif.length} mapel</p>
            <p className="text-xs text-gray-400">Semester: {semAktif?.nama ?? '—'}</p>
          </div>
          <button onClick={() => navigate('/akademik?section=master&sub=mapel')} className="flex items-center gap-1 text-xs text-primary-600 hover:underline"><ExternalLink className="w-3 h-3" />Kelola →</button>
        </div>
      </div>

      {/* Ekskul */}
      <div className="border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Ekskul Aktif</p>
            <p className="font-bold text-gray-900 mt-0.5">{ekskulAktif.length} ekskul</p>
            {ekskulAktif.slice(0, 3).map(e => <span key={e.id} className="text-xs text-gray-500 mr-2">{e.nama}</span>)}
          </div>
          <button onClick={() => navigate('/akademik?section=ekskul')} className="flex items-center gap-1 text-xs text-primary-600 hover:underline"><ExternalLink className="w-3 h-3" />Kelola →</button>
        </div>
      </div>

      {/* Pengajaran Assignment */}
      <div className="border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Pengajaran Assignment</p>
            <p className="font-bold text-gray-900 mt-0.5">{db.pengajaranAssignment.length} penugasan guru</p>
          </div>
          <button onClick={() => navigate('/akademik?section=master&sub=pengajaran')} className="flex items-center gap-1 text-xs text-primary-600 hover:underline"><ExternalLink className="w-3 h-3" />Kelola →</button>
        </div>
      </div>
    </div>
  )
}
