export default function TaskFilters({ filters, setFilters, categories }) {
  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value })

  return (
    <div className="filters">
      <input
        type="search"
        placeholder="ค้นหาชื่องาน รายละเอียด แท็ก หรือผู้เกี่ยวข้อง"
        value={filters.search}
        onChange={set('search')}
      />
      <select value={filters.status} onChange={set('status')}>
        <option value="all">ทุกสถานะ</option>
        <option value="pending">รอดำเนินการ</option>
        <option value="in_progress">กำลังทำ</option>
        <option value="completed">เสร็จแล้ว</option>
      </select>
      <select value={filters.category} onChange={set('category')}>
        <option value="all">ทุกหมวดหมู่</option>
        <option value="none">ไม่มีหมวดหมู่</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </div>
  )
}