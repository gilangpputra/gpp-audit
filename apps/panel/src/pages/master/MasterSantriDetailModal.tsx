import { useState } from 'react'
import { X, MessageCircle, Edit2, ChevronDown, Eye, FileText } from 'lucide-react'
import { db, formatTanggal } from '@shared/index'
import type { MasterSantri } from '@shared/types'
import { STATUS_COLOR, STATUS_LABEL } from './MasterSantriPage'
import {
  EditKontakModal, EditWaliModal, EditFotoModal,
  UbahStatusModal, UbahKamarModal,
} from './MasterSantriEditModals'
import { EditDataLengkapModal, EditKelasModal, ReentryModal } from './MasterSantriFormModals'

const TABS = ['Profil', 'Dokumen', 'Kesehatan', 'Riwayat'] as const
type Tab = typeof TABS[number]

function Row({ label, value, span2 = false }: { label: string; value?: string | null; span2?: boolean }) {
  return (
    <div className={span2 ? 'col-span-2' : ''}>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm font-medium text-gray-800">{value || <span className="text-gray-300 font-normal">—</span>}</p>
    </div>
  )
}

function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</p>
        {action}
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-3">{children}</div>
    </div>
  )
}

function DocItem({ label, value, onPreview }: { label: string; value?: string | null; onPreview?: () => void }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
      <p className="text-sm text-gray-700">{label}</p>
      {value ? (
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">✓ Ada</span>
          <button onClick={onPreview}
            className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-800">
            <Eye className="w-3.5 h-3.5" />Lihat
          </button>
        </div>
      ) : (
        <span className="text-xs font-semibold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">Belum diupload</span>
      )}
    </div>
  )
}

function DocPreviewModal({ label, value, onClose }: { label: string; value: string; onClose: () => void }) {
  const isUrl = value.startsWith('http')
  if (isUrl) { window.open(value, '_blank'); onClose(); return null }
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-900">{label}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400 hover:text-gray-600" /></button>
        </div>
        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl h-52 flex flex-col items-center justify-center gap-3">
          <FileText className="w-14 h-14 text-gray-200" />
          <p className="text-sm font-mono text-gray-500 break-all px-4 text-center">{value}</p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
          <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">Demo</span>
          <p className="text-xs text-blue-700">Preview tersedia setelah integrasi Supabase Storage.</p>
        </div>
        <div className="flex justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Tutup</button>
        </div>
      </div>
    </div>
  )
}

type SubModal = 'kontak' | 'wali' | 'foto' | 'status' | 'kamar' | 'kelas' | 'data' | 'reentry' | null

export function MasterSantriDetailModal({
  santri, onClose, onUpdated,
}: {
  santri: MasterSantri
  onClose: () => void
  onUpdated: (s: MasterSantri) => void
}) {
  const [tab, setTab] = useState<Tab>('Profil')
  const [subModal, setSubModal] = useState<SubModal>(null)
  const [statusDropdown, setStatusDropdown] = useState(false)
  const [statusTarget, setStatusTarget] = useState('')
  const [santriData, setSantriData] = useState(santri)
  const [preview, setPreview] = useState<{ label: string; value: string } | null>(null)

  const LABEL_TO_STATUS: Record<string, string> = {
    'Cuti': 'CUTI', 'Diskorsing': 'DISKORSING', 'Ditangguhkan': 'DITANGGUHKAN',
    'Pindah': 'PINDAH', 'Keluarkan': 'DIKELUARKAN',
  }

  const lembaga = db.lembaga.find(l => l.id === santriData.lembaga_id)
  const waUrl = `https://wa.me/${santriData.no_hp_ortu.replace(/^0/, '62')}`
  const riwayatKlsList = db.riwayatKelas
    .filter(r => r.santri_id === santriData.id)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))

  const auditEntries = db.auditLog
    .filter(l => l.target_id === santriData.id && l.target_tipe === 'MasterSantri')
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  const AKSI_LABEL: Record<string, string> = {
    KOREKSI_DATA:       'Koreksi Data Lengkap',
    EDIT_KONTAK_ORTU:   'Update Kontak Ortu',
    EDIT_DATA_WALI:     'Update Data Wali',
    UBAH_STATUS_SANTRI: 'Ubah Status',
    UBAH_KAMAR:         'Mutasi Kamar',
  }

  const AKSI_COLOR: Record<string, string> = {
    KOREKSI_DATA:       'bg-orange-100 text-orange-700',
    EDIT_KONTAK_ORTU:   'bg-blue-100 text-blue-700',
    EDIT_DATA_WALI:     'bg-blue-100 text-blue-700',
    UBAH_STATUS_SANTRI: 'bg-purple-100 text-purple-700',
    UBAH_KAMAR:         'bg-green-100 text-green-700',
  }

  const isFinal = ['LULUS', 'ALUMNI', 'PINDAH', 'DIKELUARKAN'].includes(santriData.status)

  const handleSaved = (updated: MasterSantri) => {
    setSantriData(updated)
    onUpdated(updated)
    setSubModal(null)
  }

  const editBtn = (label: string, onClick: () => void) => (
    <button onClick={onClick}
      className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800 font-medium">
      <Edit2 className="w-3 h-3" />{label}
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl h-[85vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="px-6 pt-5 pb-0 border-b border-gray-100">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-primary-100 rounded-full flex items-center justify-center shrink-0">
                <span className="text-primary-700 font-bold text-base">{santriData.nama_lengkap.charAt(0)}</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-gray-900 text-base">{santriData.nama_lengkap}</h2>
                  {santriData.nama_panggilan && <span className="text-xs text-gray-400">"{santriData.nama_panggilan}"</span>}
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLOR[santriData.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {STATUS_LABEL[santriData.status] ?? santriData.status}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  NIS {santriData.nis} · {lembaga?.nama} · Kelas {santriData.kelas}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Edit Data Lengkap */}
              <button onClick={() => setSubModal('data')}
                className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-colors">
                <Edit2 className="w-3.5 h-3.5" />Edit
              </button>
              {/* Ubah Status / Re-entry */}
              {(santriData.status === 'PINDAH' || santriData.status === 'LULUS') ? (
                <button onClick={() => setSubModal('reentry')}
                  className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                  Daftarkan Ulang
                </button>
              ) : (
                <div className="relative">
                  <button
                    onClick={() => !isFinal && setStatusDropdown(v => !v)}
                    disabled={isFinal}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${isFinal ? 'text-gray-400 bg-gray-50 cursor-not-allowed' : 'text-amber-700 bg-amber-50 hover:bg-amber-100'}`}>
                    Status <ChevronDown className="w-3 h-3" />
                  </button>
                  {statusDropdown && (
                    <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10 py-1 min-w-[160px]">
                      {['AKTIF', 'CUTI', 'DISKORSING', 'DITANGGUHKAN'].includes(santriData.status) && (
                        <>
                          {santriData.status === 'AKTIF' && ['Cuti', 'Diskorsing', 'Ditangguhkan', 'Pindah', 'Keluarkan'].map(opt => (
                            <button key={opt} onClick={() => { setStatusDropdown(false); setStatusTarget(LABEL_TO_STATUS[opt] ?? ''); setSubModal('status') }}
                              className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50">
                              {opt}
                            </button>
                          ))}
                          {['CUTI', 'DISKORSING', 'DITANGGUHKAN'].includes(santriData.status) && (
                            <button onClick={() => { setStatusDropdown(false); setStatusTarget('AKTIF'); setSubModal('status') }}
                              className="w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50">
                              Aktifkan Kembali
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
              <a href={waUrl} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors">
                <MessageCircle className="w-3.5 h-3.5" />WA
              </a>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex gap-1">
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === t ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

          {tab === 'Profil' && (
            <>
              <Section title="Biodata Santri" action={editBtn('Edit Data', () => setSubModal('data'))}>
                <Row label="Nama Lengkap" value={santriData.nama_lengkap} span2 />
                <Row label="NIS" value={santriData.nis} />
                <Row label="NISN" value={santriData.nisn} />
                <Row label="NIK" value={santriData.nik} />
                <Row label="Tempat Lahir" value={santriData.tempat_lahir} />
                <Row label="Tanggal Lahir" value={formatTanggal(santriData.tanggal_lahir)} />
                <Row label="Jenis Kelamin" value={santriData.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'} />
                <Row label="Lembaga" value={lembaga?.nama} />
                <Row label="Kelas" value={santriData.kelas} />
                <Row label="Kamar Asrama" value={santriData.kamar_asrama} />
              </Section>
              <div className="flex items-center gap-2 border-t border-gray-100 pt-4">
                {editBtn('Ubah Kamar', () => setSubModal('kamar'))}
                <span className="text-gray-200">|</span>
                {editBtn('Ubah Kelas', () => setSubModal('kelas'))}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <Section title="Orang Tua & Wali" action={editBtn('Edit Kontak', () => setSubModal('kontak'))}>
                  <Row label="Nama Ayah" value={santriData.nama_ayah} />
                  <Row label="Nama Ibu" value={santriData.nama_ibu} />
                  <Row label="No. HP Ortu" value={santriData.no_hp_ortu} />
                  <Row label="Email Ortu" value={santriData.email_ortu} />
                  <Row label="Alamat" value={santriData.alamat} span2 />
                </Section>
                {santriData.data_wali ? (
                  <div className="mt-3 flex items-start justify-between">
                    <p className="text-xs text-gray-500">Wali: {santriData.data_wali}</p>
                    {editBtn('Edit Wali', () => setSubModal('wali'))}
                  </div>
                ) : (
                  <button onClick={() => setSubModal('wali')}
                    className="mt-2 text-xs text-primary-600 hover:underline">+ Tambah Data Wali</button>
                )}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <Section title="Info Pendaftaran">
                  <Row label="Tanggal Masuk" value={formatTanggal(santriData.tanggal_masuk)} />
                  {santriData.tanggal_keluar && <Row label="Tanggal Keluar" value={formatTanggal(santriData.tanggal_keluar)} />}
                  <Row label="ID Pendaftaran" value={santriData.pendaftaran_id} />
                </Section>
              </div>
            </>
          )}

          {tab === 'Dokumen' && (
            <div className="space-y-4">
              <p className="text-xs text-gray-500">Dokumen dikumpulkan pada fase onboarding.</p>
              <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-50 px-4">
                <DocItem label="Foto Formal" value={santriData.foto}
                  onPreview={() => santriData.foto && setPreview({ label: 'Foto Formal', value: santriData.foto })} />
                <DocItem label="Akta Kelahiran" value={santriData.akta_kelahiran}
                  onPreview={() => santriData.akta_kelahiran && setPreview({ label: 'Akta Kelahiran', value: santriData.akta_kelahiran })} />
                <DocItem label="Kartu Keluarga" value={santriData.kartu_keluarga}
                  onPreview={() => santriData.kartu_keluarga && setPreview({ label: 'Kartu Keluarga', value: santriData.kartu_keluarga })} />
              </div>
              <button onClick={() => setSubModal('foto')}
                className="flex items-center gap-1.5 text-xs text-primary-600 font-medium hover:underline">
                <Edit2 className="w-3 h-3" />Update Foto Formal
              </button>
              {(!santriData.foto || !santriData.akta_kelahiran || !santriData.kartu_keluarga) ? (
                <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 text-sm text-yellow-800">
                  <span className="mt-0.5">⚠</span><span>Ada dokumen yang belum diupload.</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm text-green-700">
                  <span>✓</span><span>Semua dokumen wajib sudah tersedia.</span>
                </div>
              )}
            </div>
          )}

          {tab === 'Kesehatan' && (
            <>
              <Section title="Data Kesehatan" action={editBtn('Edit Data', () => setSubModal('data'))}>
                <Row label="Golongan Darah" value={santriData.golongan_darah} />
                <Row label="Alergi" value={santriData.alergi} />
                <Row label="Riwayat Penyakit" value={santriData.riwayat_penyakit} span2 />
                <Row label="Kontak Darurat" value={santriData.kontak_darurat} span2 />
              </Section>
              <div className="border-t border-gray-100 pt-4">
                <Section title="Perlengkapan">
                  <Row label="Ukuran Seragam" value={santriData.ukuran_seragam} />
                </Section>
              </div>
              {!santriData.golongan_darah && (
                <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 text-sm text-yellow-800">
                  <span className="mt-0.5">⚠</span><span>Data kesehatan belum lengkap.</span>
                </div>
              )}
            </>
          )}

          {tab === 'Riwayat' && (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Mutasi Kelas</p>
                {riwayatKlsList.length === 0 ? (
                  <p className="text-sm text-gray-400">Belum ada riwayat mutasi kelas.</p>
                ) : (
                  <div className="space-y-2">
                    {riwayatKlsList.map(r => {
                      const staf = db.staf.find(s => s.id === r.diubah_oleh)
                      return (
                        <div key={r.id} className="flex items-start gap-3 bg-blue-50 rounded-lg px-3 py-2.5">
                          <div className="w-2 h-2 bg-blue-400 rounded-full mt-1.5 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800">
                              {r.lembaga_id_lama} {r.kelas_lama} → {r.lembaga_id_baru} {r.kelas_baru}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {formatTanggal(r.tanggal)} · {staf?.nama ?? r.diubah_oleh}
                              {r.alasan && ` · ${r.alasan}`}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Riwayat Perubahan Data</p>
                {auditEntries.length === 0 ? (
                  <p className="text-sm text-gray-400">Belum ada perubahan data tercatat.</p>
                ) : (
                  <div className="space-y-2">
                    {auditEntries.map(log => {
                      const staf = db.staf.find(s => s.id === log.aktor_id)
                      const det = log.detail as Record<string, unknown> | undefined
                      const alasan = det?.alasan as string | undefined
                      const statusChange = log.aksi === 'UBAH_STATUS_SANTRI'
                        ? ` · ${det?.dari} → ${det?.ke}`
                        : ''
                      return (
                        <div key={log.id} className="flex items-start gap-3 bg-gray-50 rounded-lg px-3 py-2.5">
                          <div className="w-2 h-2 bg-gray-300 rounded-full mt-1.5 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${AKSI_COLOR[log.aksi] ?? 'bg-gray-100 text-gray-600'}`}>
                                {AKSI_LABEL[log.aksi] ?? log.aksi}
                              </span>
                              {statusChange && <span className="text-xs text-gray-500">{statusChange}</span>}
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {formatTanggal(log.created_at)} · {staf?.nama ?? log.aktor_id}
                              {alasan && ` · "${alasan}"`}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Prestasi</p>
                {(santriData.prestasi?.length ?? 0) > 0 ? (
                  <ul className="space-y-2">
                    {santriData.prestasi!.map((p, i) => (
                      <li key={i} className="flex items-start gap-2.5 bg-amber-50 rounded-lg px-3 py-2">
                        <span className="text-amber-500 mt-0.5 shrink-0">★</span>
                        <span className="text-sm text-gray-800">{p}</span>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-gray-400">Belum ada prestasi tercatat.</p>}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Catatan Kesehatan</p>
                {(santriData.catatan_kesehatan?.length ?? 0) > 0 ? (
                  <ul className="space-y-2">
                    {santriData.catatan_kesehatan!.map((c, i) => (
                      <li key={i} className="text-sm text-gray-700 border-l-2 border-gray-200 pl-3 py-0.5">{c}</li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-gray-400">Belum ada catatan kesehatan.</p>}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sub-modals */}
      {subModal === 'kontak' && <EditKontakModal santri={santriData} onClose={() => setSubModal(null)} onSaved={handleSaved} />}
      {subModal === 'wali'   && <EditWaliModal   santri={santriData} onClose={() => setSubModal(null)} onSaved={handleSaved} />}
      {subModal === 'foto'   && <EditFotoModal   santri={santriData} onClose={() => setSubModal(null)} onSaved={handleSaved} />}
      {subModal === 'status' && <UbahStatusModal  santri={santriData} preTarget={statusTarget} onClose={() => setSubModal(null)} onSaved={handleSaved} />}
      {subModal === 'kamar'  && <UbahKamarModal   santri={santriData} onClose={() => setSubModal(null)} onSaved={handleSaved} />}
      {subModal === 'data'   && <EditDataLengkapModal santri={santriData} onClose={() => setSubModal(null)} onSaved={handleSaved} />}
      {subModal === 'kelas'  && <EditKelasModal   santri={santriData} onClose={() => setSubModal(null)} onSaved={handleSaved} />}
      {subModal === 'reentry' && <ReentryModal    santri={santriData} onClose={() => setSubModal(null)} onSaved={handleSaved} />}
      {preview && <DocPreviewModal label={preview.label} value={preview.value} onClose={() => setPreview(null)} />}
    </div>
  )
}
