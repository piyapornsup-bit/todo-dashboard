import { useState } from 'react'

const toList = (s) =>
  s
    .split(',')
    .map((x) => x.trim().replace(/^[#@]/, ''))
    .filter(Boolean)

export default function TaskModal({ task, categories, onSave, onClose }) {
  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    category_id: task?.category_id ?? '',
    status: task?.status ?? 'pending',
    due_date: task?.due_date ?? '',
    due_time: task?.due_time?.slice(0, 5) ?? '',
    tags: (task?.tags ?? []).join(', '),
    assignees: (task?.assignees ?? []).join(', '),
  })
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    await onSave({
      id: task?.id,
      title: form.title.trim(),
      description: form.description.trim(),
      category_id: form.category_id || null,
      status: form.status,
      due_date: form.due_date || null,
      due_time: form.due_time || null,
      tags: toList(form.tags),
      assignees: toList(form.assignees),
    })
    setBusy(false)
  }

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit}>
        <h2>{task?.id ? 'แก้ไขงาน' : 'เพิ่มงานใหม่'}</h2>

        <label>
          ชื่องาน
          <input required autoFocus value={form.title} onChange={set('title')} />
        </label>

        <label>
          รายละเอียด
          <textarea rows={3} value={form.description} onChange={set('description')} />
        </label>

        <div className="grid2">
          <label>
            หมวดหมู่
            <select value={form.category_id} onChange={set('category_id')}>
              <option value="">ไม่มีหมวดหมู่</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            สถานะ
            <select value={form.status} onChange={set('status')}>
              <option value="pending">รอดำเนินการ</option>
              <option value="in_progress">กำลังทำ</option>
              <option value="completed">เสร็จแล้ว</option>
            </select>
          </label>
          <label>
            วันที่กำหนดส่ง
            <input type="date" value={form.due_date} onChange={set('due_date')} />
          </label>
          <label>
            เวลา
            <input type="time" value={form.due_time} onChange={set('due_time')} />
          </label>
        </div>

        <label>
          แท็ก (คั่นด้วยจุลภาค)
          <input placeholder="เช่น ด่วน, ลูกค้า" value={form.tags} onChange={set('tags')} />
        </label>

        <label>
          ผู้เกี่ยวข้อง (คั่นด้วยจุลภาค)
          <input
            placeholder="เช่น สมชาย, somying@email.com"
            value={form.assignees}
            onChange={set('assignees')}
          />
        </label>

        <div className="row end">
          <button type="button" className="btn" onClick={onClose}>
            ยกเลิก
          </button>
          <button className="btn primary" disabled={busy}>
            {busy ? 'กำลังบันทึก...' : 'บันทึกงาน'}
          </button>
        </div>
      </form>
    </div>
  )
}