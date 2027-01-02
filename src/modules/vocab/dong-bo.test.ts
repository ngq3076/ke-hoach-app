import { beforeEach, expect, test, vi } from 'vitest'
import { FIREBASE, MAY_CHU } from '../../core/auth/may-chu.ts'
import { conCho, dangNhap, dangXuat, dongBoNgay } from '../../core/auth/tai-khoan.ts'
import { layMuc, them } from '../../core/data/muc.ts'
import { doi, lay } from './luu.ts'
import './dong-bo.ts'

const dong: any[] = []; let hetHan = false, goi: string[] = []
const tra = (ma: number, than: unknown) => new Response(than === null ? '' : JSON.stringify(than), { status: ma })
const phien = (n: number) => ({ access_token: `a${n}`, refresh_token: `r${n}`, expires_in: 3600, user: { id: 'toi', email: 'a@b.c' } })
beforeEach(() => {
  FIREBASE.khoa = ''; MAY_CHU.url = 'https://x.test'; MAY_CHU.khoa = 'k'; goi = []
  vi.stubGlobal('fetch', async (u: string, o: any) => {
    goi.push(u.replace('https://x.test', '').split('?')[0]); const than = o.body && JSON.parse(o.body)
    if (u.includes('grant_type=password')) return than.password === 'dung' ? tra(200, phien(1)) : tra(400, { error_code: 'invalid_credentials' })
    if (u.includes('grant_type=refresh_token')) return hetHan ? tra(400, { error_code: 'refresh_token_not_found' }) : tra(200, phien(2))
    if (u.includes('/rpc/day')) { for (const d of than.ds) { const i = dong.findIndex((x) => x.id === d.id && x.bang === d.bang); if (i >= 0) dong.splice(i, 1); dong.push({ ...d, rev: (dong.at(-1)?.rev ?? 0) + 1 }) } return tra(204, null) }
    if (u.includes('/rest/v1/dong')) { const tu = Number(/gt\.(\d+)/.exec(u)![1]); return tra(200, dong.filter((d) => d.rev > tu)) }
    return tra(204, null)
  })
})
const viec = { loai: 'task' as const, ten: 'x', ngay: null, gio: null, den: null, nhac: [], xong: false, buoc: '' }
test('sai mật khẩu thì báo; đúng thì đẩy hết, kể cả nhật ký ôn', async () => {
  them([viec]); doi({ nhatKy: [{ bo: 'en', w: 'run', luc: Date.now(), nho: true }], daBiet: ['en:go'] })
  await expect(dangNhap('a@b.c', 'sai')).rejects.toThrow('Sai email hoặc mật khẩu')
  await dangNhap('a@b.c', 'dung')
  expect(conCho()).toBe(0); expect(dong.map((d) => d.bang).sort()).toEqual(['muc', 'vocab', 'vocab'])
})
test('kéo về: việc và lần ôn của máy khác; từ đã biết gộp cả hai; sửa tiếp không bị bản cũ đè', async () => {
  const moi = (d: object) => dong.push({ edited_at: new Date().toISOString(), rev: dong.at(-1).rev + 1, ...d })
  moi({ bang: 'muc', id: 'xa', noi_dung: { ...viec, ten: 'từ web', nhac: [], deleted_at: null } }); moi({ bang: 'vocab', id: 'on/en:sit@5', noi_dung: { bo: 'en', w: 'sit', luc: 5, nho: false } }); moi({ bang: 'vocab', id: 'daBiet', noi_dung: { gia: ['en:eat'] } })
  await dongBoNgay()
  expect(layMuc().map((m) => m.ten)).toContain('từ web'); expect(lay().nhatKy.map((l) => l.w)).toEqual(['sit', 'run']); expect(lay().daBiet).toEqual(['en:eat', 'en:go']); expect(conCho()).toBe(0)
  doi({ daBiet: ['en:eat'] }); await dongBoNgay(); doi({ daBiet: ['en:eat', 'en:see'] }); await dongBoNgay(); expect(lay().daBiet).toEqual(['en:eat', 'en:see'])
})
test('mã vào hết hạn thì tự đổi; đổi không được thì đòi đăng nhập lại, dữ liệu còn; mất mạng thì giữ phiên', async () => {
  const p = JSON.parse(localStorage.getItem('phien')!), cu = () => localStorage.setItem('phien', JSON.stringify({ ...p, het: 0 }))
  cu(); await dongBoNgay(); expect(goi[0]).toBe('/auth/v1/token'); expect(JSON.parse(localStorage.getItem('phien')!).access).toBe('a2')
  const f = globalThis.fetch; vi.stubGlobal('fetch', async () => { throw new TypeError() }); cu(); await dongBoNgay(); expect(localStorage.getItem('phien')).not.toBeNull(); vi.stubGlobal('fetch', f)
  hetHan = true; await dongBoNgay(); expect(localStorage.getItem('phien')).toBeNull(); expect(layMuc().length).toBe(2)
  dangXuat()
})
