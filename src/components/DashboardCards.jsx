export default function DashboardCards({ tasks, categories }) {
  const today = new Date().toLocaleDateString('en-CA')
  const count = (s) => tasks.filter((t) => t.status === s).length
  const done = count('completed')
  const overdue = tasks.filter((t) => t.due_date && t.due_date < today && t.status !== 'completed').length
  const dueToday = tasks.filter((t) => t.due_date === today && t.status !== 'completed').length
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0

  const stats = [
    { label: 'งานทั้งหมด', value: tasks.length, cls: '' },
    { label: 'รอดำเนินการ', value: count('pending'), cls: 'pending' },
    { label: 'กำลังทำ', value: count('in_progress'), cls: 'progress' },
    { label: 'เสร็จแล้ว', value: done, cls: 'done' },
    { label: 'เลยกำหนด', value: overdue, cls: 'late' },
    { label: 'ครบกำหนดวันนี้', value: dueToday, cls: 'today' },
  ]

  const byCategory = categories
    .map((c) => ({ ...c, n: tasks.filter((t) => t.category_id === c.id).length }))
    .filter((c) => c.n > 0)
  const uncategorized = tasks.filter((t) => !t.category_id).length

  return (
    <section className="dash">
      <div className="stats">
        {stats.map((s) => (
          <div key={s.label} className={`stat ${s.cls}`}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="row between">
          <span>ความคืบหน้ารวม</span>
          <strong>{percent}%</strong>
        </div>
        <div className="bar">
          <div style={{ width: `${percent}%` }} />
        </div>

        {(byCategory.length > 0 || uncategorized > 0) && (
          <div className="cat-summary">
            {byCategory.map((c) => (
              <span key={c.id} className="chip" style={{ '--c': c.color }}>
                {c.name} · {c.n}
              </span>
            ))}
            {uncategorized > 0 && <span className="chip">ไม่มีหมวด · {uncategorized}</span>}
          </div>
        )}
      </div>
    </section>
  )
}