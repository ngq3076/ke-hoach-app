// Gói từ gửi ra ngoài app cho thông báo và widget. Chọn từ nào hiện lúc nào là việc của bản Android,
// vì lúc đó app đang tắt: xem ban-thu/nhac-hen/android/.../HangTu.java.
import { type Bo, CAC_BO, cauDau, type Kho, khoa, nghiaDau, tachKhoa } from '../kho/kieu.ts'
import { type Bac, cong, denHan, NGHI } from '../on/lich-on.ts'
import type { CaiDat, KeHoach } from './chon-tu.ts'
import { duong } from './duong.ts'

export interface TuNgoai { w: string; am: string; nghia: string; cau: string; duong: string; bac?: number; den?: string; ngay?: string }
export interface GoiNgoai { gio: string[]; anNghia: boolean; nghi: number[]; tu: Record<string, TuNgoai>; moi: Record<string, string[]> }
export interface VaoGoi { kho: Partial<Record<Bo, Kho>>; caiDat: CaiDat; keHoach: KeHoach; bac: Map<string, Bac>; daBiet: Set<string>; homNay: string }
/** Mang theo từ tới hẹn ôn trong 30 ngày, để lâu không mở app vẫn ôn được. */
const ON_TRUOC = 30, TOI_DA_ON = 300

export function goiNgoai({ kho, caiDat, keHoach, bac, daBiet, homNay }: VaoGoi): GoiNgoai {
  const tu: GoiNgoai['tu'] = {}, moi: GoiNgoai['moi'] = {}
  const them = (k: string) => {
    const { bo, w } = tachKhoa(k), t = kho[bo]?.theoTen.get(w), b = bac.get(k)
    if (!t || !caiDat[bo].so || daBiet.has(k)) return false
    tu[k] = { w, am: t.ipa ?? '', nghia: nghiaDau(t), cau: cauDau(t), duong: duong.tu(bo, w), ...(b && { bac: b.bac, den: b.den, ngay: b.ngay }) }
    return true
  }
  for (const [ngay, theoBo] of Object.entries(keHoach)) if (ngay >= homNay) moi[ngay] = CAC_BO.flatMap((b) => (theoBo[b] ?? []).map((w) => khoa(b, w))).filter(them)
  denHan(bac, cong(homNay, ON_TRUOC)).slice(0, TOI_DA_ON).forEach(them)
  return { gio: caiDat.gio, anNghia: caiDat.anNghia, nghi: NGHI, tu, moi }
}
