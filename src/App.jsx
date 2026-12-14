import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase'
import AuthScreen from './components/AuthScreen'
import DashboardCards from './components/DashboardCards'
import TaskFilters from './components/TaskFilters'
import TaskList from './components/TaskList'
import TaskModal from './components/TaskModal'
import ConfirmDialog from './components/ConfirmDialog'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState([])
  const [categories, setCategories] = useState([])
  const [filters, setFilters] = useState({ search: '', status: 'all', category: 'all' })
  const [editing, setEditing] = useState(null) // null = ปิด, {} = งานใหม่, task = แก้ไข
  const [newCat, setNewCat] = useState('')
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(null)

  const uid = session?.user?.id

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => listener.subscription.unsubscribe()
  }, [])

  const load = useCallback(async () => {
    const [c, t] = await Promise.all([
      supabase.from('categories').select('*').order('created_at'),
      supabase
        .from('tasks')
        .select('*')
        .order('due_date', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: false }),
    ])
    const err = c.error || t.error
    setError(err ? err.message : '')
    setCategories(c.data || [])
    setTasks(t.data || [])
  }, [])

  useEffect(() => {
    if (uid) load()
    else {
      setTasks([])
      setCategories([])
    }
  }, [uid, load])

  async function saveTask(values) {
    const { id, ...fields } = values
    const q = id
      ? supabase.from('tasks').update(fields).eq('id', id)
      : supabase.from('tasks').insert({ ...fields, user_id: uid })
    const { error } = await q
    if (error) return setError(error.message)
    setEditing(null)
    load()
  }

  async function changeStatus(task, status) {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status } : t)))
    const { error } = await supabase.from('tasks').update({ status }).eq('id', task.id)
    if (error) {
      setError(error.message)
      load()
    }
  }

  function deleteTask(task) {
    setConfirm({
      title: 'ลบงานนี้?',
      message: `“${task.title}” จะถูกลบถาวรและกู้คืนไม่ได้`,
      onConfirm: async () => {
        const { error } = await supabase.from('tasks').delete().eq('id', task.id)
        if (error) return setError(error.message)
        setTasks((prev) => prev.filter((t) => t.id !== task.id))
      },
    })
  }

  async function addCategory(e) {
    e.preventDefault()
    const name = newCat.trim()
    if (!name) return
    const color = COLORS[categories.length % COLORS.length]
    const { error } = await supabase.from('categories').insert({ name, color, user_id: uid })
    if (error) return setError(error.message)
    setNewCat('')
    load()
  }

  function deleteCategory(cat) {
    setConfirm({
      title: 'ลบหมวดหมู่นี้?',
      message: `งานในหมวด “${cat.name}” จะยังอยู่ แต่จะกลายเป็นงานที่ไม่มีหมวดหมู่`,
      onConfirm: async () => {
        const { error } = await supabase.from('categories').delete().eq('id', cat.id)
        if (error) return setError(error.message)
        if (filters.category === cat.id) setFilters({ ...filters, category: 'all' })
        load()
      },
    })
  }

  const visible = useMemo(() => {
    const q = filters.search.trim().toLowerCase()
    return tasks.filter((t) => {
      if (filters.status !== 'all' && t.status !== filters.status) return false
      if (filters.category === 'none' && t.category_id) return false
      if (filters.category !== 'all' && filters.category !== 'none' && t.category_id !== filters.category)
        return false
      if (!q) return true
      const hay = [t.title, t.description, ...(t.tags || []), ...(t.assignees || [])]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [tasks, filters])

  if (loading) return <p className="center muted">กำลังโหลด...</p>
  if (!session) return <AuthScreen />

  return (
    <div className="app">
      <header className="topbar">
        <h1>งานของฉัน</h1>
        <div className="row">
          <span className="muted hide-sm">{session.user.email}</span>
          <button className="btn" onClick={() => supabase.auth.signOut()}>
            ออกจากระบบ
          </button>
        </div>
      </header>

      {error && (
        <p className="notice error" onClick={() => setError('')}>
          {error} (กดเพื่อปิด)
        </p>
      )}

      <DashboardCards tasks={tasks} categories={categories} />

      <section className="panel">
        <div className="row between wrap">
          <h2>หมวดหมู่</h2>
          <form className="row" onSubmit={addCategory}>
            <input
              placeholder="ชื่อหมวดหมู่ใหม่"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
            />
            <button className="btn">เพิ่มหมวด</button>
          </form>
        </div>
        <div className="cat-summary">
          {categories.length === 0 && <span className="muted">ยังไม่มีหมวดหมู่</span>}
          {categories.map((c) => (
            <span key={c.id} className="chip removable" style={{ '--c': c.color }}>
              {c.name}
              <button aria-label={`ลบหมวด ${c.name}`} onClick={() => deleteCategory(c)}>
                ×
              </button>
            </span>
          ))}
        </div>
      </section>

      <section>
        <div className="row between wrap">
          <h2>รายการงาน ({visible.length})</h2>
          <button className="btn primary" onClick={() => setEditing({})}>
            เพิ่มงาน
          </button>
        </div>
        <TaskFilters filters={filters} setFilters={setFilters} categories={categories} />
        <TaskList
          tasks={visible}
          categories={categories}
          onStatus={changeStatus}
          onEdit={setEditing}
          onDelete={deleteTask}
        />
      </section>

      {confirm && <ConfirmDialog {...confirm} onClose={() => setConfirm(null)} />}

      {editing && (
        <TaskModal
          key={editing.id || 'new'}
          task={editing}
          categories={categories}
          onSave={saveTask}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}