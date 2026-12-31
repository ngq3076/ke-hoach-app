import { beforeEach, expect, test, vi } from 'vitest'

/** Máy chủ giả, đúng luật của 001-dong-bo.sql. */
function mayChu() {
  const co = new Map<string, any>(); let rev = 0, hong = 0
  return { co, hong: (n: number) => { hong = n }, keo: async (tu: number, toiDa: number) => structuredClone([...co.values()].filter((d) => d.rev > tu).sort((a, b) => a.rev - b.rev).slice(0, toiDa)),
    day: async (ds: any[]) => { if (hong-- > 0) throw new Error('mất mạng'); for (const d of ds) { const k = `${d.bang}/${d.id}`, e = new Date(Math.min(Date.parse(d.edited_at), Date.now())).toISOString(); if (!co.has(k) || co.get(k).edited_at < e) co.set(k, structuredClone({ ...d, edited_at: e, rev: ++rev })) } } }
}
/** Mỗi máy một bộ mã và một chỗ cất riêng. */
async function may() {
  let cat: Record<string, string> = {}
  localStorage.clear(); vi.resetModules()
  const db = await import('./dong-bo.ts'), muc = await import('./muc.ts'), lh = await import('./lich-hoc.ts')
  cat = { ...localStorage }
  const dung = async <T>(f: () => T | Promise<T>) => { localStorage.clear(); for (const [k, v] of Object.entries(cat)) localStorage.setItem(k, v); const r = await f(); cat = {}; for (let i = 0; i < localStorage.length; i++) cat[localStorage.key(i)!] = localStorage.getItem(localStorage.key(i)!)!; return r }
  return { db, muc, lh, dung }
}
const viec = (ten: string) => ({ loai: 'task' as const, ten, ngay: null, gio: null, den: null, nhac: [], xong: false, buoc: '' })
const gio = (g: number) => vi.setSystemTime(new Date(2027, 0, 1, g))
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); gio(1) })

test('hai máy sửa cùng mục, mất mạng, xóa: cuối cùng giống nhau', async () => {
  const mc = mayChu(), a = await may(), b = await may(), ten = (m: typeof a) => m.dung(() => m.muc.layMuc().map((x) => x.ten).sort())
  const id = await a.dung(() => a.muc.them([viec('gốc')])[0].id)
  await a.dung(() => a.db.dongBo(mc)); await b.dung(() => b.db.dongBo(mc)); expect(await ten(b)).toEqual(['gốc'])
  gio(2); await a.dung(() => a.muc.sua(id, { ten: 'A sửa lúc mất mạng' }))
  gio(3); await b.dung(async () => { b.muc.sua(id, { ten: 'B sửa sau' }); b.muc.them([viec('của B')]); await b.db.dongBo(mc) })
  gio(4); await a.dung(() => a.db.dongBo(mc)); expect(await ten(a)).toEqual(['B sửa sau', 'của B'])
  gio(5); await a.dung(async () => { a.muc.xoa(id); await a.db.dongBo(mc) }); await b.dung(() => b.db.dongBo(mc)); expect(await ten(b)).toEqual(['của B'])
  expect(await a.dung(() => a.db.conCho())).toBe(0)
})
test('đẩy hỏng giữa chừng thì còn chờ, lần sau đẩy tiếp, không sinh bản thứ hai', async () => {
  const mc = mayChu(), a = await may()
  await a.dung(async () => { a.muc.them([viec('x')]); a.lh.themNhan('Nhà'); mc.hong(1); await expect(a.db.dongBo(mc)).rejects.toThrow('mất mạng'); expect(a.db.conCho()).toBe(2); await a.db.dongBo(mc); await a.db.dongBo(mc); expect(a.db.conCho()).toBe(0) })
  expect(mc.co.size).toBe(2)
})
test('đồng hồ máy A chạy nhanh một ngày: bản sửa sau của B vẫn về được A', async () => {
  const mc = mayChu(), a = await may(), b = await may()
  gio(30); const id = await a.dung(() => a.muc.them([viec('A')])[0].id)
  gio(5); await a.dung(() => a.db.dongBo(mc)); gio(6); await b.dung(async () => { await b.db.dongBo(mc); b.muc.sua(id, { ten: 'B' }); await b.db.dongBo(mc) })
  gio(7); await a.dung(async () => { await a.db.dongBo(mc); expect(a.muc.timMuc(id)!.ten).toBe('B') })
})
test('nhãn có sẵn: không đẩy khi chưa sửa; sửa ở A thì B theo, các nhãn khác còn đủ', async () => {
  const mc = mayChu(), a = await may(), b = await may()
  await a.dung(async () => { a.lh.nhan.sua('hoc', { ten: 'Đi học' }); a.lh.nhan.xoa('duan'); await a.db.dongBo(mc) }); expect(mc.co.size).toBe(2)
  await b.dung(async () => { await b.db.dongBo(mc); expect(b.lh.nhan.lay().map((n) => n.ten).sort()).toEqual(['Dạy', 'Đi học']) })
})
