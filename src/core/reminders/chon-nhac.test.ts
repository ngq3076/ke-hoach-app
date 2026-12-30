import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GIOI_HAN, NGAY, chonNhac, doiChieu, type Nhac } from './chon-nhac.ts'

const bayGio = Date.UTC(2026, 11, 30, 3)
const nhac = (id: number, ngay: number, loai: Nhac['loai'] = 'quan-trong'): Nhac => ({ id, luc: bayGio + ngay * NGAY, loai })

test('bỏ nhắc đã qua và nhắc đúng lúc này', () => {
  assert.deepEqual(chonNhac([nhac(1, -1), nhac(2, 0), nhac(3, 1)], bayGio).map((n) => n.id), [3])
})
test('từ vựng chỉ trong 7 ngày, quan trọng xa hơn vẫn đặt', () => {
  assert.deepEqual(chonNhac([nhac(1, 6, 'tu-vung'), nhac(2, 8, 'tu-vung'), nhac(3, 30), nhac(4, 61)], bayGio).map((n) => n.id), [1, 3])
})
test('30 từ mỗi ngày không bao giờ đẩy mất nhắc quan trọng', () => {
  const tu = Array.from({ length: 900 }, (_, i) => nhac(1000 + i, 0.03 * (i + 1), 'tu-vung'))
  const lich = Array.from({ length: 350 }, (_, i) => nhac(i, 0.1 * (i + 1)))
  const chon = chonNhac([...tu, ...lich], bayGio)
  assert.equal(chon.length, GIOI_HAN.toiDa)
  assert.equal(chon.filter((n) => n.loai === 'quan-trong').length, 350)
})
test('quá nhiều nhắc quan trọng thì giữ cái gần nhất', () => {
  const lich = Array.from({ length: 600 }, (_, i) => nhac(i, 59 - i * 0.05))
  const chon = chonNhac(lich, bayGio)
  assert.equal(chon.length, GIOI_HAN.toiDa)
  assert.equal(chon[0].id, 599)
})
test('không có gì thì trả danh sách rỗng', () => assert.deepEqual(chonNhac([], bayGio), []))
test('đối chiếu: chỉ hủy cái thừa, đặt cái mới hoặc đổi giờ', () => {
  const { huy, dat } = doiChieu([nhac(1, 1), nhac(2, 2), nhac(3, 3)], [nhac(2, 2), nhac(3, 4), nhac(5, 5)])
  assert.deepEqual([huy, dat.map((n) => n.id)], [[1], [3, 5]])
})
