// Spring Data can send pagination metadata inside "page" or at the root.
export function totalRecords(data) {
  if (Array.isArray(data)) return data.length
  return data?.page?.totalElements ?? data?.totalElements ?? data?.content?.length ?? null
}

export async function readPages(fetchPage, params = {}) {
  const rows = []
  let pages = 1
  let total
  for (let page = 0; page < pages; page++) {
    const response = await fetchPage({ ...params, page, size: 100 })
    if (!response.success) return response
    const data = response.data
    if (page === 0 && Array.isArray(data)) return response
    if (!Array.isArray(data?.content)) return { success: false, error: "Phản hồi phân trang không hợp lệ." }
    if (page === 0) {
      // Freeze the initial count. Reading audit logs creates a new audit event.
      pages = data.page?.totalPages ?? data.totalPages ?? 1
      total = totalRecords(data)
    }
    rows.push(...data.content)
  }
  const snapshot = rows.slice(0, total)
  if (snapshot.length !== total || new Set(snapshot.map(row => row.id)).size !== total) {
    return { success: false, error: "Danh sách đã thay đổi trong lúc tải. Vui lòng làm mới." }
  }
  return { success: true, data: snapshot }
}

export function auditReport(rows) {
  return new Blob([JSON.stringify(rows, null, 2)], { type: "application/json;charset=utf-8" })
}
