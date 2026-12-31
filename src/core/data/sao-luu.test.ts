import { expect, test } from 'vitest'
import { gop, nhap, xuat } from './sao-luu.ts'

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
