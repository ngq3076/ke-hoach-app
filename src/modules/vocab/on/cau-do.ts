// Câu đố điền từ: câu tiếng Anh khoét chỗ trống kèm nghĩa, bốn lựa chọn, ưu tiên từ dễ nhầm. Hàm thuần.
import { type Kho, khoa, nghiaDau, type Tu } from '../kho/kieu.ts'
import { type LanOn, tinhBac } from './lich-on.ts'

export interface CauDo { w: string; nghia: string; truoc: string; sau: string; chon: string[] }
export const LUOT_DO = 10
const TOI_THIEU = 4 // gặp ít hơn chừng này từ thì chưa có gì để đố

const daGap = (kho: Kho, nhatKy: LanOn[]) => [...new Set(nhatKy.filter((l) => l.bo === kho.bo && kho.theoTen.has(l.w)).map((l) => l.w))]
export const coTheDo = (kho: Kho, nhatKy: LanOn[]) => daGap(kho, nhatKy).length >= TOI_THIEU

const tron = <T>(ds: T[], ngau: () => number) => { const ra = [...ds]; for (let i = ra.length - 1; i > 0; i--) { const j = Math.floor(ngau() * (i + 1)); [ra[i], ra[j]] = [ra[j], ra[i]] } return ra }

/** Câu có đúng dạng của từ, cắt làm hai ở chỗ từ đó. Câu chỉ có dạng đã chia thì không dùng được. */
export function khoet(tu: Tu): [string, string] | null {
  const cau = [...(tu.x as (string | [string, string?])[]).map((x) => (typeof x === 'string' ? x : x[0])), ...(tu.y ?? []).map(([, c]) => c)]
  const tim = new RegExp(`(?<![\\p{L}\\p{N}-])${tu.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}-])`, 'iu')
  for (const c of cau) { const m = tim.exec(c); if (m) return [c.slice(0, m.index), c.slice(m.index + m[0].length)] }
  return null
}

const deNham = (kho: Kho, tu: Tu): string[] => kho.bo === 'it' ? ((tu.c ?? []) as [string, string][]).map(([w]) => w) : ((tu.c ?? []) as [string, [string, string][]][]).flatMap(([, ds]) => ds.map(([w]) => w))
/** Ba từ gây nhiễu: từ dễ nhầm trước, thiếu thì lấy cùng loại từ và chủ đề. Không lấy từ trùng nghĩa, kẻo có hai đáp án. */
export function gayNhieu(kho: Kho, tu: Tu, ngau: () => number): string[] {
  const nghia = new Set(tu.m.flatMap(([, n]) => n)), loai = tu.m[0][0]
  const duoc = (w: string) => w.toLowerCase() !== tu.w.toLowerCase() && !(kho.theoTen.get(w)?.m.some(([, n]) => n.some((x) => nghia.has(x))))
  const ra = new Set(tron(deNham(kho, tu).filter(duoc), ngau).slice(0, 3))
  for (const hop of [(t: Tu) => t.t === tu.t && t.lv === tu.lv, (t: Tu) => t.t === tu.t, () => true]) {
    if (ra.size >= 3) break
    for (const t of tron(kho.tu.filter((t) => t.m[0][0] === loai && hop(t) && duoc(t.w)), ngau)) { ra.add(t.w); if (ra.size >= 3) break }
  }
  return [...ra]
}

/** Một lượt đố: từ tới hẹn ôn trước, rồi từ lần gần nhất bị quên, còn lại lấy ngẫu nhiên trong các từ đã gặp. */
export function raDe(kho: Kho, nhatKy: LanOn[], homNay: string, daBiet: Set<string>, ngau: () => number = Math.random): CauDo[] {
  const bac = tinhBac(nhatKy)
  const hang = (w: string) => { const b = bac.get(khoa(kho.bo, w))!; return b.den <= homNay ? 0 : b.nho ? 2 : 1 }
  return tron(daGap(kho, nhatKy).filter((w) => !daBiet.has(khoa(kho.bo, w))), ngau).sort((a, b) => hang(a) - hang(b)).slice(0, LUOT_DO).map((w) => {
    const tu = kho.theoTen.get(w)!, [truoc, sau] = khoet(tu) ?? ['', '']
    return { w, nghia: nghiaDau(tu), truoc, sau, chon: tron([w, ...gayNhieu(kho, tu, ngau)], ngau) }
  })
}
