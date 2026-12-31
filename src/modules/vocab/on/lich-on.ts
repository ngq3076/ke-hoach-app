// Lịch ôn, tính lại từ nhật ký mỗi lần cần, nên đổi cách tính sau này không mất gì.
// Hiện dùng bậc cố định; đặc tả chọn FSRS cho bản sau.
import type { Bo } from '../kho/kieu.ts'
import { khoa } from '../kho/kieu.ts'

export interface LanOn { bo: Bo; w: string; luc: number; nho: boolean }
export const NGHI = [1, 3, 7, 14, 30, 60, 120] // ngày chờ sau lần Nhớ thứ 1, 2, 3...

/** Ngày theo giờ của máy, dạng 2026-12-31. */
export const ngayCua = (luc: number) => { const d = new Date(luc); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const lucCua = (ngay: string, gio = '00:00') => { const [y, m, d] = ngay.split('-').map(Number), [h, p] = gio.split(':').map(Number); return new Date(y, m - 1, d, h, p).getTime() }
export const cong = (ngay: string, so: number) => { const [y, m, d] = ngay.split('-').map(Number); return ngayCua(new Date(y, m - 1, d + so).getTime()) }

export interface Bac { bac: number; den: string; ngay: string; nho: boolean }
/** Mỗi ngày chỉ lần trả lời đầu tính bậc: quên rồi bấm lại Nhớ ngay thì mai vẫn phải ôn. */
export function tinhBac(nhatKy: LanOn[]): Map<string, Bac> {
  const ra = new Map<string, Bac>()
  for (const l of [...nhatKy].sort((a, b) => a.luc - b.luc)) {
    const k = khoa(l.bo, l.w), ngay = ngayCua(l.luc), cu = ra.get(k)
    if (cu?.ngay === ngay) { if (l.nho || !cu.nho) continue }
    // Ôn sớm hơn hẹn mà vẫn nhớ thì không nhảy bậc, để học dồn một buổi không đẩy từ đi quá xa.
    const som = cu && l.nho && ngay < cu.den
    const bac = !l.nho ? 0 : som ? cu.bac : Math.min((cu?.bac ?? 0) + 1, NGHI.length)
    ra.set(k, { bac, ngay, nho: l.nho, den: som ? cu.den : cong(ngay, bac ? NGHI[bac - 1] : 1) })
  }
  return ra
}
/** Từ phải ôn vào ngày đó, từ trễ lâu nhất đứng trước. */
export const denHan = (bac: Map<string, Bac>, ngay: string, bo?: Bo) =>
  [...bac].filter(([k, b]) => b.den <= ngay && (!bo || k.startsWith(bo))).sort((a, b) => a[1].den.localeCompare(b[1].den)).map(([k]) => k)
