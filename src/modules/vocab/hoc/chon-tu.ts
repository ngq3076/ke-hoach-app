// Chọn từ mới cho hôm nay và mấy ngày tới. Hàm thuần: cùng đầu vào thì cùng kết quả.
import { type Bo, type Kho, khoa, mucCua, type Tu } from '../kho/kieu.ts'
import { cong, lucCua } from '../on/lich-on.ts'

export interface ChonBo { so: number; muc: string; chuDe: string[] }
export interface CaiDat { en: ChonBo; it: ChonBo; gio: string[]; anNghia: boolean }
export const MAC_DINH: CaiDat = { en: { so: 3, muc: 'B', chuDe: [] }, it: { so: 0, muc: '1', chuDe: [] }, gio: ['08:00', '12:15', '20:30'], anNghia: false }
export const SO_NGAY = 7
/** Từ mới của từng ngày, theo từng bộ. */
export type KeHoach = Record<string, Record<Bo, string[]>>

const soNgay = (ngay: string) => Math.round(lucCua(ngay, '12:00') / 86_400_000)
/** Lấy `so` từ. Có chọn chủ đề thì chia đều; không thì mỗi ngày một chủ đề, thiếu mới sang chủ đề kế. */
export function layTu(kho: Kho, { muc, chuDe }: ChonBo, so: number, ngay: string, bo: Set<string>): string[] {
  const theo = new Map<string, Tu[]>()
  for (const t of kho.tu) if (mucCua(kho.bo, t) === muc && !bo.has(khoa(kho.bo, t.w))) theo.set(t.t, [...(theo.get(t.t) ?? []), t])
  const chon = kho.chuDe.map((c) => c.id).filter((c) => (!chuDe.length || chuDe.includes(c)) && theo.has(c))
  if (!chon.length || so < 1) return []
  const n = soNgay(ngay), ra: string[] = []
  if (chuDe.length) {
    const hang = chon.map((_, i) => theo.get(chon[(i + n * so) % chon.length])!)
    for (let vong = 0; ra.length < so && hang.some((h) => h.length > vong); vong++) for (const h of hang) if (h[vong] && ra.length < so) ra.push(h[vong].w)
  } else for (let i = 0; i < chon.length && ra.length < so; i++) ra.push(...theo.get(chon[(i + n) % chon.length])!.slice(0, so - ra.length).map((t) => t.w))
  return ra
}

export interface DauVao { kho: Partial<Record<Bo, Kho>>; caiDat: CaiDat; cu: KeHoach; daHoc: Set<string>; daBiet: Set<string>; homNay: string; lamLai?: boolean }
/**
 * Kế hoạch từ hôm nay tới hết SO_NGAY ngày.
 * Hôm nay giữ nguyên, chỉ thay từ vừa bấm "Đã biết"; đổi cài đặt (lamLai) thì giữ từ đã học, chọn lại phần còn lại.
 * Từ đã gợi ý mà chưa đụng tới thì quay lại từ ngày mai, nên bỏ vài hôm không bị dồn.
 */
export function lapKeHoach({ kho, caiDat, cu, daHoc, daBiet, homNay, lamLai }: DauVao): KeHoach {
  const ra: KeHoach = {}
  for (const [ngay, tu] of Object.entries(cu)) if (ngay < homNay && ngay >= cong(homNay, -30)) ra[ngay] = tu
  for (let i = 0; i < SO_NGAY; i++) ra[cong(homNay, i)] = { en: [], it: [] }
  for (const b of ['en', 'it'] as const) {
    const k = kho[b], c = caiDat[b]
    if (!k) { for (let i = 0; i < SO_NGAY; i++) { const ngay = cong(homNay, i); ra[ngay][b] = c.so ? cu[ngay]?.[b] ?? [] : [] } continue }
    const xong = (w: string) => daHoc.has(khoa(b, w)) || daBiet.has(khoa(b, w))
    const dung = new Set([...daHoc, ...daBiet])
    const giu = (cu[homNay]?.[b] ?? []).filter((w) => k.theoTen.has(w) && !daBiet.has(khoa(b, w)) && (!lamLai || daHoc.has(khoa(b, w))))
    giu.forEach((w) => dung.add(khoa(b, w)))
    const nay = giu.concat(layTu(k, c, c.so - giu.length, homNay, dung))
    nay.forEach((w) => dung.add(khoa(b, w)))
    ra[homNay][b] = nay
    const hop = (w: string) => { const t = k.theoTen.get(w); return !!t && mucCua(b, t) === c.muc && (!c.chuDe.length || c.chuDe.includes(t.t)) }
    const lo = [...new Set(Object.keys(ra).filter((n) => n < homNay).sort().flatMap((n) => ra[n][b] ?? []))].filter((w) => !xong(w) && !nay.includes(w) && hop(w))
    lo.forEach((w) => dung.add(khoa(b, w)))
    for (let i = 1; i < SO_NGAY; i++) {
      const ngay = cong(homNay, i), tu = lo.splice(0, c.so)
      tu.push(...layTu(k, c, c.so - tu.length, ngay, dung))
      tu.forEach((w) => dung.add(khoa(b, w)))
      ra[ngay][b] = tu
    }
  }
  return ra
}
