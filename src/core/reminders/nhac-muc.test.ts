import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Muc } from '../data/muc.ts'
import { lucCua } from '../data/ngay.ts'
import { nhacCanDat } from './nhac-muc.ts'

const m = (them: Partial<Muc>): Muc => ({ id: 'a', ten: 'Họp', loai: 'event', ngay: '2027-01-05', gio: '14:00', den: null, nhac: [45, 0], xong: false, mui: '', edited_at: '', deleted_at: null, cho: true, ...them })
const NAY = lucCua('2026-12-31', '10:00')
test('mỗi lần nhắc một thông báo, đúng phút', () => {
  const a = nhacCanDat([m({})], NAY)
  assert.deepEqual(a.map((n) => [n.luc, n.than]), [[lucCua('2027-01-05', '13:15'), 'Còn 45 phút: 14:00, Thứ Ba, 5/1/2027'], [lucCua('2027-01-05', '14:00'), '14:00']])
  assert.ok(a.every((n) => n.id >= 1_000_000 && n.id < 1_000_000_000))
})
test('xong, đã xóa, ghi chú, chưa có giờ, đã qua thì không nhắc', () => {
  assert.deepEqual(nhacCanDat([m({ xong: true }), m({ deleted_at: 'x' }), m({ loai: 'note' }), m({ gio: null }), m({ ngay: null }), m({ ngay: '2026-12-31', gio: '09:00' })], NAY), [])
})
test('đổi giờ thì số nhắc đổi theo, trùng giờ chỉ nổ một', () => {
  assert.notEqual(nhacCanDat([m({ nhac: [0] })], NAY)[0].id, nhacCanDat([m({ nhac: [0], gio: '15:00' })], NAY)[0].id)
  assert.equal(nhacCanDat([m({ nhac: [0, 0] })], NAY).length, 1)
})
