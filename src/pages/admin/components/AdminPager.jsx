import { Button } from "../../../components/common"

export default function AdminPager({ page, size, total, onChange }) {
  const pages = Math.ceil(total / size)
  if (pages < 2) return null
  return (
    <nav aria-label="Phân trang" className="flex flex-wrap items-center justify-end gap-3 p-4 text-xs text-t-text-3">
      <span>{page * size + 1}–{Math.min(total, (page + 1) * size)} / {total}</span>
      <Button size="sm" variant="outline" disabled={page === 0} onClick={() => onChange(page - 1)}>Trang trước</Button>
      <span>{page + 1} / {pages}</span>
      <Button size="sm" variant="outline" disabled={page + 1 >= pages} onClick={() => onChange(page + 1)}>Trang sau</Button>
    </nav>
  )
}
