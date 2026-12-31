import { expect, test } from 'vitest'
import { gop, layTuXuat, nhap, tuXuat, xuat } from './sao-luu.ts'

const d = (id: string, edited_at: string, ten = '') => ({ id, edited_at, deleted_at: null, cho: false, ten })
test('xuất rồi nhập lại y như cũ; trùng id giữ bản sửa sau', () => {
  localStorage.setItem('data_tasks', JSON.stringify([d('a', '2', 'mới'), d('b', '1')])); localStorage.setItem('vocab_reviews', '[{"w":"run","luc":1}]'); localStorage.setItem('khac', '1')
  const tep = JSON.stringify(xuat()); expect(tep).not.toContain('khac')
  localStorage.clear(); nhap(tep)
  expect(JSON.parse(localStorage.getItem('data_tasks')!).map((x: any) => x.ten)).toEqual(['mới', '']); nhap(tep); expect(JSON.parse(localStorage.getItem('vocab_reviews')!)).toHaveLength(1)
  expect(gop([d('a', '3', 'máy')], [d('a', '2', 'tệp'), d('c', '1')])).toMatchObject([{ ten: 'máy' }, { id: 'c', cho: true }])
})
test('sai tệp thì báo, không đụng dữ liệu', () => {
  localStorage.setItem('data_tasks', '[]')
  for (const t of ['x', '{}', '{"app":"ke-hoach","phienBan":9,"bang":{}}']) expect(() => nhap(t)).toThrow()
  expect(localStorage.getItem('data_tasks')).toBe('[]')
})
test('tự lưu: mỗi tuần một tệp, giữ 4 bản, hỏng thì báo và thử lại', async () => {
  localStorage.clear(); const co = new Set<string>(), NGAY = 86_400_000
  const kho = { ghi: async (t: string) => co.add(t), xoa: async (t: string) => co.delete(t) }
  await tuXuat(kho, 0); expect(co.size).toBe(0)
  localStorage.setItem('data_tasks', '[]')
  for (let i = 0; i < 43; i++) await tuXuat(kho, i * NGAY)
  expect(co.size).toBe(4); expect(layTuXuat()).toMatchObject({ luc: 42 * NGAY, loi: false })
  await tuXuat({ ...kho, ghi: async () => { throw new Error() } }, 49 * NGAY); expect(layTuXuat()).toMatchObject({ luc: 42 * NGAY, loi: true })
  await tuXuat(kho, 49 * NGAY + 1); expect(layTuXuat()).toMatchObject({ luc: 49 * NGAY + 1, loi: false })
})
