// Chạy với máy giả lập Firebase (GIA_LAP=1) hoặc dự án thật (FB_THAT=1), cách bật ở `src/core/auth/README.md`. Không có gì thì bỏ qua.
// Dự án thật: tài khoản `thu-…@example.com` tự xóa khi xong, tài liệu thử thì nằm lại vì luật không cho xóa.
import { afterAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { FIREBASE as FIREBASE_THAT } from '../../core/auth/may-chu.ts'

const that = process.env.FB_THAT === '1', bat = that || process.env.GIA_LAP === '1'
const giaLap = that ? undefined : { dangNhap: 'http://127.0.0.1:9099', kho: 'http://127.0.0.1:8085' }, kho = giaLap?.kho ?? 'https://firestore.googleapis.com'
const { khoa, duAn } = that ? { ...FIREBASE_THAT } : { khoa: 'gia', duAn: 'demo-kehoach' }, mk = `thu-${Math.random().toString(36).slice(2)}`
const viec = (ten: string) => ({ loai: 'task' as const, ten, ngay: null, gio: null, den: null, nhac: [], xong: false, buoc: '' })
const thu = () => `thu-${Math.random().toString(36).slice(2)}@example.com`
/** Mỗi máy một bộ mã và một chỗ cất riêng. */
async function may(san: Record<string, unknown> = {}) {
  localStorage.clear(); vi.resetModules()
  for (const [k, v] of Object.entries(san)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v))
  const { FIREBASE } = await import('../../core/auth/may-chu.ts'); Object.assign(FIREBASE, { khoa, duAn, giaLap })
  const tk = await import('../../core/auth/tai-khoan.ts'), muc = await import('../../core/data/muc.ts'), luu = await import('./luu.ts'); await import('./dong-bo.ts')
  let cat = { ...localStorage } as Record<string, string>
  const dung = async <T>(f: () => T | Promise<T>) => { localStorage.clear(); for (const [k, v] of Object.entries(cat)) localStorage.setItem(k, v); const r = await f(); cat = { ...localStorage } as Record<string, string>; return r }
  const ten = () => dung(() => muc.layMuc().map((m) => m.ten).sort())
  return { tk, muc, luu, dung, ten }
}
const maThu: string[] = [], fetchGoc = globalThis.fetch
describe.skipIf(!bat)('Firebase', { timeout: 60_000 }, () => {
  afterAll(async () => { if (that) for (const idToken of maThu) expect((await fetchGoc(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${khoa}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) })).status).toBe(200) }, 60_000)
  beforeEach(() => { vi.stubGlobal('location', { ...location, reload() {} }); vi.stubGlobal('fetch', async (u: string, o: RequestInit) => { const r = await fetchGoc(u, o); if (u.includes('accounts:signUp') && r.ok) maThu.push((await r.clone().json()).idToken); return r }) })
  test('hai máy: thêm, sửa, xóa, nhật ký ôn đều sang máy kia', async () => {
    const e = thu(), a = await may(), b = await may()
    await a.dung(async () => { a.muc.them([viec('một'), viec('hai')]); a.luu.doi({ nhatKy: [{ bo: 'en', w: 'a/b c', luc: Date.now(), nho: true } as never], daBiet: ['en:go'] }); await a.tk.taoTaiKhoan(e, mk); expect(a.tk.conCho()).toBe(0) })
    await b.dung(() => b.tk.dangNhap(e, mk)); expect(await b.ten()).toEqual(['hai', 'một']); expect(b.luu.lay().nhatKy.length).toBe(1); expect(b.luu.lay().daBiet).toEqual(['en:go'])
    await b.dung(async () => { const [x, y] = b.muc.layMuc(); b.muc.sua(x!.id, { ten: 'đã sửa' }); b.muc.xoa(y!.id); await b.tk.dongBoNgay() })
    await a.dung(() => a.tk.dongBoNgay()); expect(await a.ten()).toEqual(['đã sửa'])
  })
  test('sai mật khẩu, trùng email thì báo đúng chữ; hết hạn mã thì tự đổi', async () => {
    const e = thu(), a = await may()
    await a.dung(async () => {
      await a.tk.taoTaiKhoan(e, mk); await expect(a.tk.dangNhap(e, 'sai-hoan-toan')).rejects.toThrow('Sai email hoặc mật khẩu'); await expect(a.tk.taoTaiKhoan(e, mk)).rejects.toThrow('Email này đã có tài khoản')
      const p = JSON.parse(localStorage.getItem('phien-fb')!); localStorage.setItem('phien-fb', JSON.stringify({ ...p, het: 0 })); a.muc.them([viec('x')]); await a.tk.dongBoNgay()
      expect(a.tk.conCho()).toBe(0); expect(JSON.parse(localStorage.getItem('phien-fb')!).het).toBeGreaterThan(Date.now())
    })
  })
  test('năm máy ghi cùng lúc: không mất dòng, `rev` không trùng; giờ chạy nhanh bị kéo về; kéo từng trang đủ', async () => {
    const { firebase } = await import('../../core/auth/firebase.ts'), f = firebase({ khoa, duAn, giaLap }), p = await f.tao(thu(), mk)
    const d = (id: string, luc = Date.now()) => ({ bang: 'muc', id, edited_at: new Date(luc).toISOString(), noi_dung: { ten: id } })
    await Promise.all([0, 1, 2, 3, 4].map((m) => f.day([0, 1, 2].map((i) => d(`${m}-${i}`)), p)))
    const het = await f.keo(0, 500, p); expect(het.length).toBe(15); expect(het.map((x) => x.rev)).toEqual([...Array(15)].map((_, i) => i + 1))
    expect((await f.keo(10, 3, p)).map((x) => x.rev)).toEqual([11, 12, 13])
    await f.day([d('0-0', Date.now() + 86_400_000)], p); const moi = (await f.keo(15, 9, p))[0]!; expect(Date.parse(moi.edited_at)).toBeLessThan(Date.now() + 5000)
    await f.day([d('0-0', Date.now() - 86_400_000)], p); expect(await f.keo(16, 9, p)).toEqual([])
    await f.day(Array.from({ length: 200 }, (_, i) => d(`nhieu-${i}`)), p); expect((await f.keo(16, 500, p)).length).toBe(200)
  })
  test('người lạ và người chưa đăng nhập không đọc, không ghi được; không ai xóa hay ghi lùi được', async () => {
    const { firebase } = await import('../../core/auth/firebase.ts'), f = firebase({ khoa, duAn, giaLap }), p = await f.tao(thu(), mk), la = await f.tao(thu(), mk)
    const d = [{ bang: 'muc', id: 'a', edited_at: new Date().toISOString(), noi_dung: { ten: 'kín' } }]; await f.day(d, p)
    await expect(f.keo(0, 9, { ...la, id: p.id })).rejects.toMatchObject({ ma: 403 }); await expect(f.day(d, { ...la, id: p.id })).rejects.toMatchObject({ ma: 403 })
    const g = `projects/${duAn}/databases/(default)/documents/nguoi/${p.id}`, goi = (o: string, than?: unknown, access?: string) => fetch(`${kho}/v1/${o}`, { method: than ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(access && { Authorization: `Bearer ${access}` }) }, body: than ? JSON.stringify(than) : undefined }).then((r) => r.status)
    const ghi = (w: unknown) => goi(`projects/${duAn}/databases/(default)/documents:commit`, { writes: [w] }, p.access)
    expect(await goi(g)).toBe(403); expect(await ghi({ delete: `${g}/dong/muc%7Ca` })).toBe(403); expect(await ghi({ update: { name: g, fields: { rev: { integerValue: '0' } } } })).toBe(403)
    expect((await f.keo(0, 9, p)).length).toBe(1)
  })
  test('chuyển từ Supabase: dữ liệu trên máy còn nguyên và lên hết; khác email thì dừng, không đụng gì', async () => {
    const e = thu(), t = new Date().toISOString(), m = (id: string) => ({ ...viec(id), id, mui: '', edited_at: t, deleted_at: null, cho: false })
    const san = { data_tasks: [m('cũ 1'), m('cũ 2')], vocab_words: ['en:go'], 'dong-bo-vocab': { on: Date.now() + 1, khoi: { daBiet: '["en:go"]' } }, 'dong-bo-rev': '9', 'dong-bo-chu': 'id-supabase', phien: { email: e, id: 'id-supabase', access: '', refresh: '', het: 0 } }
    const a = await may(san); await a.dung(async () => { await a.tk.taoTaiKhoan(e.toUpperCase(), mk); expect(a.tk.conCho()).toBe(0) }); expect(await a.ten()).toEqual(['cũ 1', 'cũ 2'])
    const b = await may(); await b.dung(() => b.tk.dangNhap(e, mk)); expect(await b.ten()).toEqual(['cũ 1', 'cũ 2']); expect(b.luu.lay().daBiet).toEqual(['en:go'])
    const c = await may(san); await c.dung(async () => { await expect(c.tk.taoTaiKhoan(thu(), mk)).rejects.toThrow('đang giữ dữ liệu'); expect(localStorage.getItem('dong-bo-chu')).toBe('id-supabase') }); expect(await c.ten()).toEqual(['cũ 1', 'cũ 2'])
  })
})
