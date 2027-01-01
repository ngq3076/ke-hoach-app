// Cửa gọi Firebase bằng fetch, không cần thư viện. Đăng nhập: Identity Toolkit. Dữ liệu: Firestore, mỗi mục một tài liệu ở `nguoi/<uid>/dong`.
// Quyền đọc ghi do `firestore.rules` kiểm. Firestore không có hàm máy chủ ở gói miễn phí, nên luật của hàm `day` nằm ở đây.
import type { DongXa } from '../data/dong-bo.ts'
import { LoiMayChu } from './loi.ts'

export interface CauHinh { khoa: string; duAn: string; /** Chỉ để thử với máy giả lập. */ giaLap?: { dangNhap: string; kho: string } }
export interface PhienMoi { access: string; refresh: string; het: number; email: string; id: string }
type Gui = Omit<DongXa, 'rev'>
const THU_LAI = 6
class BiChen extends LoiMayChu {}
const LOI: Record<string, string> = { INVALID_LOGIN_CREDENTIALS: 'Sai email hoặc mật khẩu', INVALID_PASSWORD: 'Sai email hoặc mật khẩu', EMAIL_NOT_FOUND: 'Sai email hoặc mật khẩu', EMAIL_EXISTS: 'Email này đã có tài khoản', WEAK_PASSWORD: 'Mật khẩu quá ngắn', INVALID_EMAIL: 'Email chưa đúng', OPERATION_NOT_ALLOWED: 'Đang khóa tạo tài khoản mới', TOO_MANY_ATTEMPTS_TRY_LATER: 'Thử lại sau ít phút', RESOURCE_EXHAUSTED: 'Hết lượt đồng bộ hôm nay' }

export function firebase(c: CauHinh) {
  const auth = c.giaLap ? `${c.giaLap.dangNhap}/identitytoolkit.googleapis.com` : 'https://identitytoolkit.googleapis.com'
  const doiMa = c.giaLap ? `${c.giaLap.dangNhap}/securetoken.googleapis.com` : 'https://securetoken.googleapis.com'
  const goc = `projects/${c.duAn}/databases/(default)/documents`
  const kho = `${c.giaLap?.kho ?? 'https://firestore.googleapis.com'}/v1/${goc}`

  async function goi(url: string, than: unknown, access?: string) {
    let r: Response
    try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(access && { Authorization: `Bearer ${access}` }) }, body: JSON.stringify(than), signal: AbortSignal.timeout(20_000) }) } catch { throw new LoiMayChu('Chưa nối được mạng', 0) }
    const ra: any = await r.json().catch(() => null)
    if (r.ok) return ra
    const loi = (Array.isArray(ra) ? ra[0] : ra)?.error, ma = String(loi?.message ?? '').split(' ')[0]!
    throw new LoiMayChu(LOI[ma] ?? LOI[loi?.status] ?? `Máy chủ báo lỗi ${r.status}`, r.status)
  }
  const nhan = (r: any): PhienMoi => ({ access: r.idToken, refresh: r.refreshToken, het: Date.now() + Number(r.expiresIn) * 1000, email: r.email, id: r.localId })
  const taiKhoan = async (viec: string, email: string, password: string) => nhan(await goi(`${auth}/v1/accounts:${viec}?key=${c.khoa}`, { email, password, returnSecureToken: true }))
  const ten = (id: string, d?: Gui) => `${goc}/nguoi/${id}${d ? `/dong/${encodeURIComponent(`${d.bang}|${d.id}`)}` : ''}`

  /** Một lượt ghi: đọc số `rev` và bản đang có, rồi ghi cả gói cùng lúc. Máy khác chen vào giữa thì cả gói bị từ chối. */
  async function ghi(ds: Gui[], id: string, access: string) {
    const so = ten(id), doc: any[] = await goi(`${kho}:batchGet`, { documents: [so, ...ds.map((d) => ten(id, d))] }, access)
    const co = new Map(doc.filter((x) => x.found).map((x) => [x.found.name as string, x.found])), gio = Math.max(...doc.map((x) => Date.parse(x.readTime) || 0))
    let rev = Number(co.get(so)?.fields.rev.integerValue ?? 0)
    const writes: unknown[] = []
    for (const d of ds) {
      const luc = Math.min(Date.parse(d.edited_at), gio), cu = co.get(ten(id, d))
      if (cu && Date.parse(cu.fields.edited_at.stringValue) >= luc) continue
      writes.push({ update: { name: ten(id, d), fields: { bang: { stringValue: d.bang }, id: { stringValue: d.id }, edited_at: { stringValue: new Date(luc).toISOString() }, rev: { integerValue: String(++rev) }, noi_dung: { stringValue: JSON.stringify(d.noi_dung) } } } })
    }
    if (!writes.length) return
    writes.push({ update: { name: so, fields: { rev: { integerValue: String(rev) } } }, currentDocument: co.has(so) ? { updateTime: co.get(so).updateTime } : { exists: false } })
    // 409, 400 (điều kiện trước không còn đúng), 403 (luật chặn `rev` lùi): máy khác vừa ghi xong trước. Đọc được mà ghi không được thì đáng thử lại.
    await goi(`${kho}:commit`, { writes }, access).catch((loi) => { throw loi instanceof LoiMayChu && [400, 403, 409].includes(loi.ma) ? new BiChen(loi.message, loi.ma) : loi })
  }
  return {
    vao: (email: string, mk: string) => taiKhoan('signInWithPassword', email, mk),
    tao: (email: string, mk: string): Promise<PhienMoi> => taiKhoan('signUp', email, mk),
    async doi(p: PhienMoi): Promise<PhienMoi> {
      const r = await goi(`${doiMa}/v1/token?key=${c.khoa}`, { grant_type: 'refresh_token', refresh_token: p.refresh })
      return { ...p, access: r.id_token, refresh: r.refresh_token, het: Date.now() + Number(r.expires_in) * 1000 }
    },
    async keo(tu: number, toiDa: number, p: PhienMoi): Promise<DongXa[]> {
      const r: any[] = await goi(`${kho}/nguoi/${p.id}:runQuery`, { structuredQuery: { from: [{ collectionId: 'dong' }], where: { fieldFilter: { field: { fieldPath: 'rev' }, op: 'GREATER_THAN', value: { integerValue: String(tu) } } }, orderBy: [{ field: { fieldPath: 'rev' } }], limit: toiDa } }, p.access)
      return r.filter((x) => x.document).map(({ document: { fields: f } }) => ({ bang: f.bang.stringValue, id: f.id.stringValue, edited_at: f.edited_at.stringValue, rev: Number(f.rev.integerValue), noi_dung: JSON.parse(f.noi_dung.stringValue) }))
    },
    async day(ds: Gui[], p: PhienMoi) {
      // Một gói có hai bản cùng mục thì giữ bản sửa sau.
      const gon = new Map<string, Gui>()
      for (const d of ds) { const k = ten(p.id, d), c0 = gon.get(k); if (!c0 || Date.parse(c0.edited_at) < Date.parse(d.edited_at)) gon.set(k, d) }
      for (let lan = 1; ; lan++) try { return await ghi([...gon.values()], p.id, p.access) } catch (loi) {
        if (!(loi instanceof BiChen) || lan >= THU_LAI) throw loi
        await new Promise((x) => setTimeout(x, lan * 100 * (1 + Math.random())))
      }
    },
  }
}
