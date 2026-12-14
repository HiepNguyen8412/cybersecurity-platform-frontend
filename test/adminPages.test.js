import test from "node:test"
import assert from "node:assert/strict"
import { auditReport, readPages, totalRecords } from "../src/services/adminPages.js"

test("dashboard uses the Spring page total even for a one-row sample", () => {
  assert.equal(totalRecords({ content: [{ id: 9 }], page: { totalElements: 7 } }), 7)
  assert.equal(totalRecords({ content: [], totalElements: 0 }), 0)
  assert.equal(totalRecords([{}, {}]), 2)
  assert.equal(totalRecords(null), null)
})

test("audit export reads a bounded snapshot despite new read events", async () => {
  const original = Array.from({ length: 201 }, (_, id) => ({ id, action: "Đã ghi nhận" }))
  const rows = original.slice()
  const result = await readPages(async ({ page, size, sort }) => {
    assert.equal(sort, "id,asc")
    const data = {
      content: rows.slice(page * size, (page + 1) * size),
      page: { totalPages: Math.ceil(rows.length / size), totalElements: rows.length },
    }
    rows.push({ id: rows.length, action: "READ_AUDIT_LOGS" })
    return { success: true, data }
  }, { sort: "id,asc" })
  assert.deepEqual(result.data, original)
  for (const selected of [original, original.slice(25, 50)]) {
    assert.deepEqual(JSON.parse(await auditReport(selected).text()), selected)
  }
})

test("never reports incomplete or duplicate pages as successful", async () => {
  const first = { content: [{ id: 1 }], totalPages: 2, totalElements: 2 }
  for (const second of [{ success: false }, { success: true, data: first }]) {
    const result = await readPages(async ({ page }) => page ? second : { success: true, data: first })
    assert.equal(result.success, false)
  }
})
