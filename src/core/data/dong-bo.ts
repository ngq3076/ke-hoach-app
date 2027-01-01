// Đồng bộ: kéo dòng có `rev` lớn hơn số đã có, gộp vào máy, rồi đẩy những gì còn chờ. Máy chủ: `may-chu/001-dong-bo.sql`.
import { bang, cacBang, type Dong } from './bang.ts'
import { ghiThangMuc, type Muc, tatCaMuc, theoDoiMuc } from './muc.ts'

export interface DongXa { bang: string; id: string; edited_at: string; rev: number; noi_dung: Record<string, unknown> }
export interface MayChu { keo(tuRev: number, toiDa: number): Promise<DongXa[]>; day(ds: Omit<DongXa, 'rev'>[]): Promise<void> }
/** Một nơi có dữ liệu cần đồng bộ. Tiện ích giữ dữ liệu kiểu riêng (nhật ký ôn từ) thì tự khai một nguồn. */
export interface Nguon {
  cho(): Omit<DongXa, 'rev'>[]
  daDay(ds: Omit<DongXa, 'rev'>[]): void
  nhan(ds: DongXa[]): void
  theoDoi(h: () => void): () => void
  /** Coi như chưa đẩy gì, để đẩy lại hết lên máy chủ mới. */
  dayLai(): void
}
const KEO = 500, DAY = 200, KHOA_REV = 'dong-bo-rev'
const nguon = new Map<string, Nguon>()
export const khaiNguon = (ten: string, n: Nguon) => { nguon.set(ten, n) }

/** Dòng trên máy không còn chờ thì theo máy chủ; còn chờ thì bản sửa sau thắng. */
export function gopDong<T extends Dong>(cu: T[], xa: DongXa[]): T[] {
  const ra = new Map(cu.map((d) => [d.id, d]))
  for (const x of xa) { const c = ra.get(x.id); if (!c?.cho || Date.parse(x.edited_at) > Date.parse(c.edited_at)) ra.set(x.id, { ...x.noi_dung, id: x.id, edited_at: new Date(x.edited_at).toISOString(), cho: false } as unknown as T) }
  return [...ra.values()]
}
const guiDi = <T extends Dong>(b: string, ds: T[]) => ds.filter((d) => d.cho).map(({ cho: _, ...d }) => ({ bang: b, id: d.id, edited_at: d.edited_at, noi_dung: d as Record<string, unknown> }))
/** Sửa thêm trong lúc đang đẩy thì vẫn còn chờ. */
const hetCho = <T extends Dong>(ds: T[], xong: { id: string; edited_at: string }[]) => { const s = new Set(xong.map((d) => d.id + d.edited_at)); return ds.map((d) => (d.cho && s.has(d.id + d.edited_at) ? { ...d, cho: false } : d)) }
const choLai = <T extends Dong>(d: T): T => ({ ...d, cho: true })

khaiNguon('muc', { cho: () => guiDi('muc', tatCaMuc()), daDay: (ds) => ghiThangMuc(hetCho(tatCaMuc(), ds)), nhan: (ds) => ghiThangMuc(gopDong<Muc>(tatCaMuc(), ds)), theoDoi: theoDoiMuc, dayLai: () => ghiThangMuc(tatCaMuc().map(choLai)) })
const nguonBang = (khoa: string): Nguon => { const b = bang<object>(khoa); return { cho: () => guiDi(khoa, b.tatCa()), daDay: (ds) => b.ghiThang(hetCho(b.tatCa(), ds)), nhan: (ds) => b.ghiThang(gopDong(b.tatCa(), ds)), theoDoi: b.theoDoi, dayLai: () => b.ghiThang(b.tatCa().map(choLai)) } }
/** Bảng của tiện ích chưa mở trong phiên này vẫn phải đẩy, nên lấy cả theo khóa đang có trên máy. */
const BANG_MUC = new Set(['data_events', 'data_tasks', 'data_milestones', 'data_notes'])
const LA_BANG = /^(data|plan|notes)_(?!.*_hong$|nhac_cai_dat$)/
function moiNguon() {
  for (const k of [...Object.keys(localStorage).filter((k) => LA_BANG.test(k) && !BANG_MUC.has(k)), ...cacBang.keys()]) if (!nguon.has(k)) nguon.set(k, nguonBang(k))
  return nguon
}

export const layRev = () => Number(localStorage.getItem(KHOA_REV) ?? 0)
export const quenRev = () => localStorage.removeItem(KHOA_REV)
export const dayLaiHet = () => { for (const n of [...moiNguon().values()]) n.dayLai() }
/** Kéo rồi đẩy. Lỗi giữa chừng thì lần sau làm tiếp, đẩy lại cùng một thay đổi không sinh bản thứ hai. */
export async function dongBo(mc: MayChu) {
  for (;;) {
    const ds = await mc.keo(layRev(), KEO)
    const theo = new Map<string, DongXa[]>()
    for (const d of ds) theo.set(d.bang, [...(theo.get(d.bang) ?? []), d])
    // Bảng lạ là của bản app mới hơn: vẫn cất, để không mất khi app được cập nhật.
    for (const [b, x] of theo) (moiNguon().get(b) ?? (LA_BANG.test(b) ? nguon.set(b, nguonBang(b)).get(b)! : null))?.nhan(x)
    if (ds.length) localStorage.setItem(KHOA_REV, String(ds.at(-1)!.rev))
    if (ds.length < KEO) break
  }
  let so = 0
  for (const n of [...moiNguon().values()]) {
    const cho = n.cho()
    for (let i = 0; i < cho.length; i += DAY) { const g = cho.slice(i, i + DAY); await mc.day(g); n.daDay(g); so += g.length }
  }
  return so
}
export const conCho = () => [...moiNguon().values()].reduce((s, n) => s + n.cho().length, 0)
export const theoDoiTatCa = (h: () => void) => { const bo = [...moiNguon().values()].map((n) => n.theoDoi(h)); return () => bo.forEach((b) => b()) }
