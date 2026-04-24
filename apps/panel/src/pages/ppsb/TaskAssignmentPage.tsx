import { useState, useMemo } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import type { TaskAssignment, TaskSubtask, StatusTask } from '@shared/types'
import { Plus, CheckSquare, Square, AlertCircle, Clock } from 'lucide-react'

const STATUS_COLORS: Record<StatusTask, string> = {
  DITUGASKAN: 'bg-blue-100 text-blue-700',
  DIKERJAKAN: 'bg-yellow-100 text-yellow-700',
  SELESAI: 'bg-green-100 text-green-700',
  DIBATALKAN: 'bg-gray-100 text-gray-500',
  DIREVISI: 'bg-orange-100 text-orange-700',
}

type NewTaskForm = {
  judul: string; deskripsi: string; panitiaId: string
  panitiaName: string; deadline: string
  subtasks: string[]
}

export function TaskAssignmentPage() {
  const [activeTab, setActiveTab] = useState<'semua' | 'saya'>('semua')
  const [showModal, setShowModal] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [form, setForm] = useState<NewTaskForm>({ judul: '', deskripsi: '', panitiaId: 'pan-001', panitiaName: 'Ahmad Panitia', deadline: '', subtasks: [''] })

  const tasks = useMemo(() => db.taskAssignment, [refresh])

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return {
      ditugaskan: tasks.filter(t => t.status === 'DITUGASKAN').length,
      deadlineHariIni: tasks.filter(t => t.deadline === today && t.status !== 'SELESAI' && t.status !== 'DIBATALKAN').length,
      overdue: tasks.filter(t => t.deadline < today && t.status !== 'SELESAI' && t.status !== 'DIBATALKAN').length,
    }
  }, [tasks])

  function getSubtasks(taskId: string): TaskSubtask[] {
    return db.taskSubtask.filter(s => s.taskId === taskId)
  }

  function toggleSubtask(subtaskId: string) {
    const idx = db.taskSubtask.findIndex(s => s.id === subtaskId)
    if (idx < 0) return
    db.taskSubtask[idx].selesai = !db.taskSubtask[idx].selesai
    db.taskSubtask[idx].selesaiAt = db.taskSubtask[idx].selesai ? new Date().toISOString() : undefined
    // Auto-suggest selesai if all subtasks done
    const taskId = db.taskSubtask[idx].taskId
    const allSubs = db.taskSubtask.filter(s => s.taskId === taskId)
    if (allSubs.length > 0 && allSubs.every(s => s.selesai)) {
      const tidx = db.taskAssignment.findIndex(t => t.id === taskId)
      if (tidx >= 0 && db.taskAssignment[tidx].status !== 'SELESAI') {
        if (confirm('Semua subtask selesai. Tandai tugas sebagai Selesai?')) {
          db.taskAssignment[tidx].status = 'SELESAI'
          db.taskAssignment[tidx].updatedAt = new Date().toISOString()
        }
      }
    }
    persistDb()
    setRefresh(r => r + 1)
  }

  function updateTaskStatus(taskId: string, status: StatusTask) {
    const idx = db.taskAssignment.findIndex(t => t.id === taskId)
    if (idx < 0) return
    db.taskAssignment[idx].status = status
    db.taskAssignment[idx].updatedAt = new Date().toISOString()
    persistDb()
    setRefresh(r => r + 1)
  }

  function simpanTask() {
    if (!form.judul || !form.deadline) return
    const now = new Date().toISOString()
    const task: TaskAssignment = {
      id: generateId('task'), judul: form.judul, deskripsi: form.deskripsi,
      koordinatorId: 'staf-002', koordinatorNama: 'Koordinator PPSB',
      panitiaId: form.panitiaId, panitiaName: form.panitiaName,
      deadline: form.deadline, status: 'DITUGASKAN',
      createdAt: now, updatedAt: now,
    }
    db.taskAssignment.push(task)
    form.subtasks.filter(s => s.trim()).forEach(s => {
      db.taskSubtask.push({ id: generateId('tsk'), taskId: task.id, deskripsi: s, selesai: false })
    })
    persistDb()
    setShowModal(false)
    setForm({ judul: '', deskripsi: '', panitiaId: 'pan-001', panitiaName: 'Ahmad Panitia', deadline: '', subtasks: [''] })
    setRefresh(r => r + 1)
  }

  const displayTasks = activeTab === 'semua' ? tasks : tasks.filter(t => t.panitiaId === 'pan-001')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Task Assignment</h1>
          <p className="text-gray-500 text-sm mt-1">Kelola penugasan dan progres tim PPSB</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Buat Tugas
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Menunggu Dikerjakan', value: stats.ditugaskan, color: 'text-blue-600', icon: Clock },
          { label: 'Deadline Hari Ini', value: stats.deadlineHariIni, color: 'text-orange-600', icon: AlertCircle },
          { label: 'Overdue', value: stats.overdue, color: 'text-red-600', icon: AlertCircle },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
            <s.icon className={`w-5 h-5 ${s.color}`} />
            <div>
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {(['semua', 'saya'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}>
            {t === 'semua' ? 'Semua Tugas' : 'Tugas Saya'}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {displayTasks.map(task => {
          const subs = getSubtasks(task.id)
          const selesai = subs.filter(s => s.selesai).length
          const today = new Date().toISOString().split('T')[0]
          const isOverdue = task.deadline < today && task.status !== 'SELESAI' && task.status !== 'DIBATALKAN'
          return (
            <div key={task.id} className={`bg-white rounded-xl border p-4 ${isOverdue ? 'border-red-200' : 'border-gray-200'}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{task.judul}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[task.status]}`}>{task.status}</span>
                    {isOverdue && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">OVERDUE</span>}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{task.deskripsi}</p>
                  <div className="flex gap-4 mt-2 text-xs text-gray-400">
                    <span>Ditugaskan ke: <strong className="text-gray-600">{task.panitiaName}</strong></span>
                    <span>Deadline: <strong className={isOverdue ? 'text-red-600' : 'text-gray-600'}>{task.deadline}</strong></span>
                    {subs.length > 0 && <span>Subtask: {selesai}/{subs.length}</span>}
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  {task.status === 'DITUGASKAN' && (
                    <button onClick={() => updateTaskStatus(task.id, 'DIKERJAKAN')}
                      className="text-xs px-2 py-1 bg-yellow-50 text-yellow-700 rounded hover:bg-yellow-100">Mulai Kerjakan</button>
                  )}
                  {task.status === 'DIKERJAKAN' && (
                    <button onClick={() => updateTaskStatus(task.id, 'SELESAI')}
                      className="text-xs px-2 py-1 bg-green-50 text-green-700 rounded hover:bg-green-100">Tandai Selesai</button>
                  )}
                </div>
              </div>
              {/* Subtasks */}
              {subs.length > 0 && (
                <div className="mt-3 space-y-1.5 pl-2 border-l-2 border-gray-100">
                  {subs.map(sub => (
                    <div key={sub.id} onClick={() => toggleSubtask(sub.id)}
                      className="flex items-center gap-2 text-sm cursor-pointer group">
                      {sub.selesai
                        ? <CheckSquare className="w-4 h-4 text-green-500 shrink-0" />
                        : <Square className="w-4 h-4 text-gray-300 group-hover:text-gray-500 shrink-0" />}
                      <span className={sub.selesai ? 'text-gray-400 line-through' : 'text-gray-700'}>{sub.deskripsi}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
        {displayTasks.length === 0 && <p className="text-center text-gray-400 py-8">Tidak ada tugas</p>}
      </div>

      {/* Modal Buat Tugas */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold">Buat Tugas Baru</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-700">Judul Tugas</label>
                <input value={form.judul} onChange={e => setForm(f => ({ ...f, judul: e.target.value }))}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Deskripsi</label>
                <textarea value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))} rows={2}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-700">Ditugaskan ke</label>
                  <input value={form.panitiaName} onChange={e => setForm(f => ({ ...f, panitiaName: e.target.value }))}
                    className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Deadline</label>
                  <input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
                    className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Subtask</label>
                {form.subtasks.map((s, i) => (
                  <div key={i} className="flex gap-2 mt-1">
                    <input value={s} onChange={e => {
                      const arr = [...form.subtasks]; arr[i] = e.target.value; setForm(f => ({ ...f, subtasks: arr }))
                    }} placeholder={`Subtask ${i + 1}`}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                    <button onClick={() => setForm(f => ({ ...f, subtasks: f.subtasks.filter((_, j) => j !== i) }))}
                      className="text-gray-400 hover:text-red-500 text-sm">✕</button>
                  </div>
                ))}
                <button onClick={() => setForm(f => ({ ...f, subtasks: [...f.subtasks, ''] }))}
                  className="mt-1 text-xs text-primary-600 hover:underline">+ Tambah Subtask</button>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={simpanTask} disabled={!form.judul || !form.deadline}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
