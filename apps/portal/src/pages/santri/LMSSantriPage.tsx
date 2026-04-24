import { useState, useMemo } from 'react'
import { Monitor, FileText, ClipboardList, BookOpen, MessageSquare, Construction } from 'lucide-react'
import { db } from '@shared/index'
import { useAuthSantri } from '../../store/authSantriStore'

const LMS_SECTIONS = [
  {
    icon: FileText,
    title: 'Materi Ajar',
    desc: 'Guru dapat mengupload materi pembelajaran di sini. Santri dapat mengunduh materi kapan saja.',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    icon: ClipboardList,
    title: 'Tugas Online',
    desc: 'Upload dan kumpulkan tugas secara online. Guru dapat memberikan feedback langsung.',
    color: 'bg-amber-100 text-amber-600',
  },
  {
    icon: BookOpen,
    title: 'Ujian Online',
    desc: 'Ikuti ujian online dengan soal dari bank soal. Nilai otomatis setelah selesai.',
    color: 'bg-emerald-100 text-emerald-600',
  },
  {
    icon: MessageSquare,
    title: 'Forum Diskusi',
    desc: 'Diskusi dengan guru dan teman sekelas. Tanya jawab materi pelajaran.',
    color: 'bg-purple-100 text-purple-600',
  },
]

export function LMSSantriPage() {
  const { session } = useAuthSantri()
  const santri = session?.santri
  if (!santri) return null

  const kelas = useMemo(() => db.kelas.find(k => k.nama === santri.kelas), [santri.kelas])

  const mapelList = useMemo(() => {
    const activeTA = db.tahunAjaran.find(ta => ta.status === 'AKTIF')
    const activeSem = activeTA?.semesters.find(s => s.status === 'AKTIF')
    if (!activeSem || !kelas) return []
    return db.pengajaranAssignment
      .filter(pa => pa.kelasId === kelas.id && pa.semesterId === activeSem.id && pa.isActive)
      .map(pa => db.mataPelajaran.find(m => m.id === pa.mataPelajaranId))
      .filter(Boolean)
  }, [kelas])

  const [selectedMapel, setSelectedMapel] = useState(mapelList[0]?.id ?? '')

  const currentMapel = mapelList.find(m => m?.id === selectedMapel)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
          <Monitor className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-900">Learning Management System</h1>
          <p className="text-sm text-gray-500">Platform pembelajaran digital</p>
        </div>
        <span className="ml-auto px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">Beta</span>
      </div>

      <div className="flex gap-5">
        {/* Sidebar mapel */}
        <aside className="w-44 shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-3 py-2.5 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Mata Pelajaran</p>
            </div>
            <div className="py-1">
              {mapelList.length === 0 ? (
                <p className="px-3 py-3 text-xs text-gray-400">Tidak ada mapel ditemukan.</p>
              ) : mapelList.map(m => m && (
                <button
                  key={m.id}
                  onClick={() => setSelectedMapel(m.id)}
                  className={`w-full text-left px-3 py-2.5 text-xs font-medium transition-colors ${
                    selectedMapel === m.id ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {m.nama}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1">
          {currentMapel && (
            <div className="mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-4 text-white">
              <h2 className="font-bold text-base">{currentMapel.nama}</h2>
              <p className="text-blue-200 text-sm mt-0.5">KKM: {currentMapel.kkm}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {LMS_SECTIONS.map(section => (
              <div key={section.title} className="bg-white rounded-xl border border-gray-100 p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${section.color}`}>
                    <section.icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-800">{section.title}</h3>
                </div>
                <p className="text-xs text-gray-500 mb-3">{section.desc}</p>
                <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                  <Construction className="w-3.5 h-3.5 text-gray-400" />
                  <p className="text-xs text-gray-400 font-medium">Segera Hadir</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
            <p className="text-sm font-semibold text-amber-800">LMS dalam Pengembangan</p>
            <p className="text-xs text-amber-600 mt-1">
              Fitur LMS akan aktif setelah pengembangan selesai. Guru akan dapat mengupload materi dan tugas melalui panel.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
