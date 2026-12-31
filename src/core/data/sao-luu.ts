// Xuất mọi bảng ra một tệp JSON và nhập lại. Đi theo tiền tố của khóa, nên tiện ích mới tự có trong tệp.
import type { Dong } from './bang.ts'

const TIEN_TO = /^(data|plan|notes|vocab)_/, PHIEN_BAN = 1
export interface TepLuu { app: 'ke-hoach'; phienBan: number; luc: string; bang: Record<string, unknown> }
/** Bản cài Android thay hàm này bằng bảng chia sẻ của hệ thống. */
export const ngoai = {
  luuTep: async (ten: string, noiDung: string) => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([noiDung], { type: 'application/json' }))
    a.download = ten
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
  },
}
export function xuat(): TepLuu {
  const bang: TepLuu['bang'] = {}
  for (const khoa of Object.keys(localStorage)) if (TIEN_TO.test(khoa) && !khoa.endsWith('_hong')) try { bang[khoa] = JSON.parse(localStorage.getItem(khoa)!) } catch { /* bảng hỏng thì bỏ qua, các bảng khác vẫn ra */ }
  return { app: 'ke-hoach', phienBan: PHIEN_BAN, luc: new Date().toISOString(), bang }
}
const laDong = (x: unknown): x is Dong => !!x && typeof x === 'object' && 'id' in x && 'edited_at' in x
/** Trùng id thì giữ bản sửa sau; danh sách thường thì gộp, bỏ dòng y hệt; cài đặt thì lấy theo tệp. */
export function gop(cu: unknown, moi: unknown): unknown {
  if (!Array.isArray(moi)) return moi && typeof moi === 'object' && cu && typeof cu === 'object' && !Array.isArray(cu) ? { ...cu, ...moi } : (moi ?? cu)
  const truoc = Array.isArray(cu) ? cu : []
  if (![...truoc, ...moi].every(laDong)) { const co = new Set(truoc.map((x) => JSON.stringify(x))); return [...truoc, ...moi.filter((x) => !co.has(JSON.stringify(x)))] }
  const ra = new Map(truoc.map((d: Dong) => [d.id, d]))
  for (const d of moi as Dong[]) { const c = ra.get(d.id); if (!c || c.edited_at < d.edited_at) ra.set(d.id, { ...d, cho: true }) }
  return [...ra.values()]
}
/** Nhập xong phải tải lại trang để mọi phần đọc dữ liệu mới. Sai tệp thì ném lỗi, chưa đụng vào gì. */
export function nhap(noiDung: string) {
  let tep: TepLuu
  try { tep = JSON.parse(noiDung) } catch { throw new Error('Tệp này không đọc được') }
  if (tep?.app !== 'ke-hoach' || !tep.bang || typeof tep.bang !== 'object') throw new Error('Đây không phải tệp của app')
  if (tep.phienBan > PHIEN_BAN) throw new Error('Tệp từ bản mới hơn, hãy cập nhật app')
  const ghi = Object.entries(tep.bang).filter(([k]) => TIEN_TO.test(k)).map(([k, v]) => [k, JSON.stringify(gop(JSON.parse(localStorage.getItem(k) ?? 'null'), v))])
  for (const [k, v] of ghi) localStorage.setItem(k, v)
}
