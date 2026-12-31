import { expect, test } from 'vitest'
import type { Muc } from '../data/muc.ts'
import { tim } from './tim.ts'

const m = (id: string, ten: string, than = '', edited_at = '') => ({ id, ten, than, phong: '', edited_at }) as Muc
const ds = [m('a', 'Họp nhóm đồ án'), m('b', 'Hộp bút', '', '2'), m('c', 'Mua sữa', 'ghé sau họp')]
test('không dấu, hoa thường, có dấu thì đúng dấu, nhiều từ, trống', () => {
  expect(tim(ds, 'HOP').map((x) => x.id)).toEqual(['b', 'a', 'c'])
  expect(tim(ds, 'họp').map((x) => x.id)).toEqual(['a', 'c'])
  expect(tim(ds, 'an do').map((x) => x.id)).toEqual(['a'])
  expect(tim(ds, '  ')).toEqual([]); expect(tim(ds, 'xyz')).toEqual([])
})
