const STATUS = {
  pending: 'รอดำเนินการ',
  in_progress: 'กำลังทำ',
  completed: 'เสร็จแล้ว',
}

function formatDue(date, time) {
  if (!date) return null
  const d = new Date(date + 'T00:00:00').toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  return time ? `${d} เวลา ${time.slice(0, 5)} น.` : d
}

export default function TaskList({ tasks, categories, onStatus, onEdit, onDelete }) {
  const today = new Date().toLocaleDateString('en-CA')
  const catById = Object.fromEntries(categories.map((c) => [c.id, c]))

  if (tasks.length === 0) {
    return <p className="empty">ยังไม่มีงานที่ตรงกับเงื่อนไข กด “เพิ่มงาน” เพื่อเริ่มต้น</p>
  }

  return (
    <ul className="tasks">
      {tasks.map((t) => {
        const cat = catById[t.category_id]
        const late = t.due_date && t.due_date < today && t.status !== 'completed'
        return (
          <li key={t.id} className={`task ${t.status}`}>
            <div className="task-main">
              <h3>{t.title}</h3>
              {t.description && <p className="muted">{t.description}</p>}

              <div className="meta">
                {cat && (
                  <span className="chip" style={{ '--c': cat.color }}>
                    {cat.name}
                  </span>
                )}
                {t.due_date && (
                  <span className={`due ${late ? 'late' : ''}`}>
                    {late ? 'เลยกำหนด: ' : 'กำหนดส่ง: '}
                    {formatDue(t.due_date, t.due_time)}
                  </span>
                )}
              </div>

              {(t.tags?.length > 0 || t.assignees?.length > 0) && (
                <div className="meta">
                  {t.tags?.map((tag) => (
                    <span key={tag} className="tag">
                      #{tag}
                    </span>
                  ))}
                  {t.assignees?.map((a) => (
                    <span key={a} className="tag person">
                      @{a}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="task-actions">
              <select value={t.status} onChange={(e) => onStatus(t, e.target.value)}>
                {Object.entries(STATUS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <button className="btn" onClick={() => onEdit(t)}>
                แก้ไข
              </button>
              <button className="btn danger icon-btn" onClick={() => onDelete(t)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" />
                </svg>
                ลบ
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}