import { beforeEach, expect, test, vi } from 'vitest'
import { goDung } from '../hoc/giong.ts'
import { doi } from '../luu.ts'
import { moKho } from './kho.ts'

beforeEach(() => { vi.stubGlobal('fetch', async () => { throw new TypeError() }); vi.stubGlobal('caches', undefined) })
test('chưa có mạng: mở được 120 từ mẫu, đủ chủ đề; bộ CNTT thì báo hỏng', async () => {
  const k = await moKho('en')
  expect(k.tu).toHaveLength(120); expect(k.chuDe).toHaveLength(20); expect(k.tu.every((t) => t.m.length && t.x.length)).toBe(true)
  await expect(moKho('it')).rejects.toThrow()
})
test('đã học từ ngoài bộ mẫu thì không dùng bộ mẫu', async () => {
  const w = (await moKho('en')).tu[0].w
  doi({ nhatKy: [{ bo: 'en', w, luc: 1, nho: true }] }); expect((await moKho('en')).tu).toHaveLength(120)
  doi({ nhatKy: [{ bo: 'en', w: 'khong-co-tu-nay', luc: 2, nho: true }] }); await expect(moKho('en')).rejects.toThrow()
})
test('gõ lại từ: bỏ qua hoa thường, gạch nối', () => { expect(goDung(' Well known ', 'well-known')).toBe(true); expect(goDung('wel known', 'well-known')).toBe(false) })
