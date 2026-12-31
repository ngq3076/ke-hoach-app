import { expect, test } from 'vitest'
import type { Kho, Tu } from '../kho/kieu.ts'
import { gayNhieu, khoet, raDe } from './cau-do.ts'

const tu = (w: string, x: string, them: Partial<Tu> = {}): Tu => ({ w, lv: 'B1', t: 'mind', m: [['n', [`nghĩa ${w}`]]], x: [x], ...them })
const lam = (ds: Tu[]): Kho => ({ bo: 'en', tu: ds, theoTen: new Map(ds.map((t) => [t.w, t])), chuDe: [], nhom: [] })

test('khoét đúng từ, không khoét giữa chữ khác, câu chia dạng khác thì thử câu sau', () => {
  expect(khoet(tu('art', 'Start with Art.'))).toEqual(['Start with ', '.'])
  expect(khoet(tu('get', 'I got it.'))).toBeNull()
  expect(khoet(tu('get', 'I got it.', { y: [['v1', 'Get up!']] }))).toEqual(['', ' up!'])
  expect(khoet(tu('C++', 'We use C++ here.'))).toEqual(['We use ', ' here.'])
})
test('gây nhiễu: từ dễ nhầm đi trước, bỏ từ trùng nghĩa', () => {
  const a = tu('desert', 'x', { c: [['mẹo', [['dessert', 'món ngọt']]]] }), k = lam([a, tu('waste', 'x', { m: [['n', ['nghĩa desert']]] }), tu('b', 'x'), tu('c', 'x'), tu('d', 'x', { m: [['v', ['khác loại']]] })])
  expect(gayNhieu(k, a, () => 0.5).sort()).toEqual(['b', 'c', 'dessert'])
})
test('đề: từ tới hẹn trước, rồi từ vừa quên; tối đa 10; đủ đáp án', () => {
  const ds = Array.from({ length: 14 }, (_, i) => tu(`w${i}`, `A w${i} b.`)), k = lam(ds), ngay = (n: number) => new Date(2026, 11, n, 9).getTime()
  const nk = ds.map((t, i) => ({ bo: 'en' as const, w: t.w, luc: ngay(i === 3 ? 20 : 31), nho: i !== 5 })), de = raDe(k, nk, '2026-12-31', new Set(['en:w0']))
  expect(de).toHaveLength(10); expect(de.slice(0, 2).map((c) => c.w)).toEqual(['w3', 'w5']); expect(de.some((c) => c.w === 'w0')).toBe(false)
  for (const c of de) { expect(new Set(c.chon).size).toBe(4); expect(c.chon).toContain(c.w) }
})
