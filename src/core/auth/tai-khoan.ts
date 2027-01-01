// Đăng nhập và tự đồng bộ. Có `FIREBASE.khoa` thì đi Firebase (`firebase.ts`), trống thì vẫn đi Supabase.
import { useEffect, useState } from 'preact/hooks'
import { conCho, dayLaiHet, dongBo, type DongXa, layRev, type MayChu, quenRev, theoDoiTatCa } from '../data/dong-bo.ts'
import { firebase } from './firebase.ts'
import { LoiMayChu } from './loi.ts'
import { FIREBASE, MAY_CHU } from './may-chu.ts'

interface Phien { access: string; refresh: string; het: number; email: string; id: string }
export interface TinhTrang { email: string | null; dang: boolean; luc: number | null; loi: string }
const KHOA_CU = 'phien', KHOA_CHU = 'dong-bo-chu', KHOA_LUC = 'dong-bo-luc', DU_LIEU = /^(data|plan|notes|vocab)_/
const CHO_GHI = 3000, NHIP = 5 * 60_000

export { LoiMayChu }
/** Mỗi máy chủ một chỗ cất phiên và một kiểu ghi chủ máy, để lúc chuyển không lẫn nhau. */
const fb = () => (FIREBASE.khoa ? firebase(FIREBASE) : null)
const khoaPhien = () => (FIREBASE.khoa ? 'phien-fb' : KHOA_CU), tenChu = (p: Phien) => (FIREBASE.khoa ? 'fb:' : '') + p.id
const LOI: Record<string, string> = { invalid_credentials: 'Sai email hoặc mật khẩu', user_already_exists: 'Email này đã có tài khoản', email_exists: 'Email này đã có tài khoản', weak_password: 'Mật khẩu quá ngắn', email_not_confirmed: 'Hãy xác nhận email trước', validation_failed: 'Email chưa đúng', email_address_invalid: 'Email chưa đúng', signup_disabled: 'Đang khóa tạo tài khoản mới', over_request_rate_limit: 'Thử lại sau ít phút' }

const docO = (k: string): Phien | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') } catch { return null } }
const doc = () => docO(khoaPhien())
const cat = (p: Phien | null) => (p ? localStorage.setItem(khoaPhien(), JSON.stringify(p)) : localStorage.removeItem(khoaPhien()))
export const coMayChu = () => !!(FIREBASE.khoa || MAY_CHU.url)
let tt: TinhTrang = { email: null, dang: false, luc: null, loi: '' }
const nghe = new Set<() => void>()
const dat = (d: Partial<TinhTrang>) => { tt = { ...tt, ...d }; nghe.forEach((h) => h()) }
export function useTaiKhoan() {
  const [x, datX] = useState(tt)
  useEffect(() => { const h = () => datX(tt); h(); nghe.add(h); return () => { nghe.delete(h) } }, [])
  return x
}

async function goi(duong: string, than?: unknown, access?: string) {
  let r: Response
  try {
    r = await fetch(MAY_CHU.url + duong, { method: than === undefined ? 'GET' : 'POST', headers: { apikey: MAY_CHU.khoa, ...(access && { Authorization: `Bearer ${access}` }), ...(than !== undefined && { 'Content-Type': 'application/json' }) }, body: than === undefined ? undefined : JSON.stringify(than), signal: AbortSignal.timeout(20_000) })
  } catch { throw new LoiMayChu('Chưa nối được mạng', 0) }
  const chu = await r.text()
  let ra: any = null
  try { ra = chu ? JSON.parse(chu) : null } catch { /* trang báo lỗi không phải JSON */ }
  if (!r.ok) throw new LoiMayChu(LOI[ra?.error_code] ?? LOI[ra?.code] ?? `Máy chủ báo lỗi ${r.status}`, r.status)
  return ra
}
const nhanPhien = (r: any): Phien => ({ access: r.access_token, refresh: r.refresh_token, het: Date.now() + r.expires_in * 1000, email: r.user.email, id: r.user.id })
/** Mã vào hết hạn thì tự đổi. Mã đổi cũng hỏng thì phải đăng nhập lại; mất mạng thì giữ phiên. */
async function phienSong(): Promise<Phien> {
  const p = doc()
  if (!p) throw new LoiMayChu('Chưa đăng nhập', 401)
  if (p.het - Date.now() > 60_000) return p
  try { const f = fb(), moi = f ? await f.doi(p) : nhanPhien(await goi('/auth/v1/token?grant_type=refresh_token', { refresh_token: p.refresh })); cat(moi); return moi } catch (loi) {
    if (loi instanceof LoiMayChu && loi.ma >= 400 && loi.ma < 500 && loi.ma !== 429) { cat(null); dat({ email: null }); throw new LoiMayChu('Hết phiên, hãy đăng nhập lại', 401) }
    throw loi
  }
}
const mayChu: MayChu = {
  keo: async (tu, toiDa): Promise<DongXa[]> => { const p = await phienSong(), f = fb(); return f ? f.keo(tu, toiDa, p) : goi(`/rest/v1/dong?select=bang,id,edited_at,rev,noi_dung&rev=gt.${tu}&order=rev.asc&limit=${toiDa}`, undefined, p.access) },
  day: async (ds) => { const p = await phienSong(), f = fb(); await (f ? f.day(ds, p) : goi('/rest/v1/rpc/day', { ds }, p.access)) },
}

let chay: Promise<void> | null = null, lai = false
/** Mỗi lúc một lượt; bị gọi giữa chừng thì chạy thêm một lượt sau đó. */
export function dongBoNgay(): Promise<void> {
  if (!coMayChu() || !doc()) return Promise.resolve()
  if (chay) { lai = true; return chay }
  dat({ dang: true })
  chay = (async () => {
    try { do { lai = false; await dongBo(mayChu) } while (lai); localStorage.setItem(KHOA_LUC, String(Date.now())); dat({ luc: Date.now(), loi: '' }) } catch (loi) { dat({ loi: (loi as Error).message }) } finally { chay = null; dat({ dang: false }) }
  })()
  return chay
}
async function vao(p: Phien) {
  const chu = localStorage.getItem(KHOA_CHU), toi = tenChu(p)
  if (FIREBASE.khoa && chu && !chu.startsWith('fb:')) {
    // Lần đầu sau khi chuyển khỏi Supabase: giữ nguyên dữ liệu trên máy, đẩy lại hết lên chỗ mới.
    const cu = docO(KHOA_CU)
    if (cu && cu.email.toLowerCase() !== p.email.toLowerCase()) throw new LoiMayChu(`Máy này đang giữ dữ liệu của ${cu.email}`, 409)
    quenRev(); dayLaiHet(); localStorage.removeItem(KHOA_CU)
  } else if (chu && chu !== toi) {
    // Máy đang giữ dữ liệu của người khác: chỉ dọn khi mọi thứ của họ đã lên máy chủ.
    if (conCho()) throw new LoiMayChu('Máy còn dữ liệu chưa đồng bộ của tài khoản khác', 409)
    for (const k of Object.keys(localStorage)) if (DU_LIEU.test(k)) localStorage.removeItem(k)
    quenRev()
    localStorage.setItem(KHOA_CHU, toi); cat(p)
    return location.reload()
  }
  localStorage.setItem(KHOA_CHU, toi); cat(p)
  dat({ email: p.email, loi: '' })
  await dongBoNgay()
}
export const dangNhap = async (email: string, matKhau: string) => { const f = fb(); await vao(f ? await f.vao(email, matKhau) : nhanPhien(await goi('/auth/v1/token?grant_type=password', { email, password: matKhau }))) }
/** Trả false khi máy chủ bắt xác nhận email trước. */
export async function taoTaiKhoan(email: string, matKhau: string) {
  const f = fb()
  if (f) { await vao(await f.tao(email, matKhau)); return true }
  const r = await goi('/auth/v1/signup', { email, password: matKhau })
  if (!r?.access_token) return false
  await vao(nhanPhien(r))
  return true
}
/** Dữ liệu vẫn ở lại máy. Số còn chờ đẩy thì hỏi trước ở màn Tài khoản. */
export function dangXuat() {
  const p = doc()
  cat(null); dat({ email: null, loi: '' })
  if (p && !FIREBASE.khoa) goi('/auth/v1/logout?scope=local', {}, p.access).catch(() => {})
}
export { conCho }
/** Gọi một lần lúc mở app: đồng bộ ngay, sau mỗi lần sửa, khi quay lại app, khi có mạng, và 5 phút một lần. */
export function batDongBo() {
  if (!coMayChu()) return
  dat({ email: doc()?.email ?? null, luc: Number(localStorage.getItem(KHOA_LUC)) || (layRev() ? 0 : null) })
  let hen: ReturnType<typeof setTimeout> | undefined
  theoDoiTatCa(() => { if (chay || !conCho()) { if (chay) lai ||= conCho() > 0; return } clearTimeout(hen); hen = setTimeout(dongBoNgay, CHO_GHI) })
  document.addEventListener('visibilitychange', () => { dongBoNgay() })
  addEventListener('online', () => { dongBoNgay() })
  setInterval(() => { if (!document.hidden) dongBoNgay() }, NHIP)
  dongBoNgay()
}
