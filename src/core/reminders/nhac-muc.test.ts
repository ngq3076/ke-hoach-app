import assert from 'node:assert/strict'
import { test } from 'node:test'
import { type Muc, PHU } from '../data/muc.ts'
import { lucCua } from '../data/ngay.ts'
import { apTra, nhacCanDat, nhacToi } from './nhac-muc.ts'

const m = (them: Partial<Muc>): Muc => ({ id: 'a', ten: 'Họp', loai: 'event', ngay: '2027-01-05', gio: '14:00', den: null, nhac: [45, 0], xong: false, mui: '', edited_at: '', deleted_at: null, cho: true, ...PHU, buoc: '', hoan: 0, nhac_lai: null, hoi_lai: null, ...them })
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
test('đang hoãn thì nhắc lại đúng giờ hoãn, kể cả việc chỉ có ngày', () => {
  const lai = lucCua('2026-12-31', '10:15')
  assert.deepEqual(nhacCanDat([m({ loai: 'task', gio: null, nhac: [], nhac_lai: lai, hoan: 1, buoc: 'mở file' })], NAY).map((n) => [n.luc, n.hoan, n.buoc]), [[lai, 1, 'mở file']])
})
test('nhắc tối: ngày mai, còn dở, tối đa 3 việc chưa có ngày; trống thì im', () => {
  const khong = (id: string, them = {}) => m({ id, ten: id, loai: 'task', ngay: null, gio: null, ...them })
  const ds = [m({ ngay: '2027-01-01' }), m({ id: 'b', ten: 'Nộp', loai: 'milestone', ngay: '2026-12-31', gio: null }), khong('c'), khong('d', { hoi_lai: '2027-01-05' }), khong('e'), khong('f'), khong('g')]
  const a = nhacToi(ds, NAY, '21:00')
  assert.equal(a[0].luc, lucCua('2026-12-31', '21:00'))
  assert.deepEqual(a[0].dong.map((d) => d.chu), ['14:00 Họp', 'Chưa xong: Nộp', 'Chưa có ngày: c', 'Chưa có ngày: e', 'Chưa có ngày: f'])
  assert.deepEqual(nhacToi([m({ ngay: '2027-01-01' })], NAY, '21:00').length, 1) // lịch đã qua thì không hỏi lại
  assert.deepEqual(nhacToi([], NAY, '21:00'), [])
  assert.equal(nhacToi(ds, lucCua('2026-12-31', '21:30'), '21:00')[0].luc, lucCua('2027-01-01', '21:00'))
})
test('bấm trên thông báo: xong, hoãn đếm thêm một, bắt đầu thì đếm lại từ đầu', () => {
  assert.deepEqual(apTra(m({ hoan: 1 }), { muc: 'a', viec: 'hoan', luc: 1, den: 9 }), { hoan: 2, nhac_lai: 9 })
  assert.deepEqual(apTra(m({}), { muc: 'a', viec: 'xong', luc: 1 }), { xong: true })
  assert.deepEqual(apTra(m({ hoan: 1 }), { muc: 'a', viec: 'batdau', luc: 1, den: 9 }), { hoan: -1, nhac_lai: 9 })
})
test('lịch lặp nhắc từng buổi; bước trùng giờ mốc thì chỉ nhắc một lần', () => {
  const lap = nhacCanDat([m({ nhac: [0], phong: 'A1', lap: { kieu: 'tuan', den: '2027-01-12' }, ngoai: { '2027-01-05': { gio: '15:00' } } })], NAY)
  assert.deepEqual(lap.map((n) => [n.luc, n.than]), [[lucCua('2027-01-05', '15:00'), '15:00, A1'], [lucCua('2027-01-12', '14:00'), '14:00, A1']])
  const moc = [m({ loai: 'milestone', nhac: [0] }), m({ id: 'b', ten: 'Nộp', loai: 'task', moc: 'a', nhac: [0] })]
  assert.deepEqual(nhacCanDat(moc, NAY).map((n) => [n.ten, n.than]), [['Nộp', '14:00, Họp']])
})
