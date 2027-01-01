// Trải lịch lặp thành từng buổi. Chuỗi chỉ lưu một dòng; đổi hay nghỉ một buổi là ngoại lệ theo ngày gốc của buổi đó.
import { type HocKy, hocKy, type Mon, mon, tiet, type Tiet } from './lich-hoc.ts'
import type { Muc } from './muc.ts'
import { cachNgay, congNgay, ghepNgay, thuCua } from './ngay.ts'

export interface Lap { kieu: 'tuan' | 'thang' | 'nam'; den: string | null }
export interface NgoaiLe { nghi?: boolean; ngay?: string; gio?: string; den?: string | null; phong?: string }
/** Trong khoảng này lớp đổi phòng hay hình thức, như mấy tuần học trực tuyến. */
export interface Dot { tu: string; den: string; hinh: string; phong: string }
/** Lớp học nhập tay, không cần học kỳ: thứ mấy, từ ngày nào tới ngày nào (trống là không giới hạn), nhãn tự ghi. */
export interface Lop { thu: number; tu: string | null; den: string | null; hinh: string; dot: Dot[] }
/** Một buổi: ngày, giờ, phòng, nhãn lớp đã tính xong; `goc` là ngày trong chuỗi. */
export type Buoi = Muc & { ngay: string; goc: string; hinh: string }
export interface BoiCanh { ky: (HocKy & { id: string })[]; mon: (Mon & { id: string })[]; tiet: Pick<Tiet, 'tu' | 'den'>[] }
export const boiCanh = (): BoiCanh => ({ ky: hocKy.lay(), mon: mon.lay(), tiet: tiet.lay() })

export const laChuoi = (m: Muc) => m.loai === 'event' && (!!m.lap || !!m.tiet || !!m.lop)
/** Buổi thuộc lịch học; còn lại là lịch cá nhân. */
export const laHoc = (m: Muc) => m.loai === 'event' && (!!m.lop || !!m.tiet || !!m.mon)
/** Ngày đầu tiên đúng thứ, từ `tu` trở đi. */
export const ngayDung = (tu: string, thu: number) => congNgay(tu, (thu - thuCua(tu) + 7) % 7)
const RAT_LAU = '2000-01-01'
const cuoiKy = (k: HocKy) => congNgay(k.dau, k.tuan * 7 - 1)
const trongNghi = (k: HocKy, ngay: string) => k.nghi.some((n) => n.tu <= ngay && ngay <= n.den)

/** Lần thứ i của chuỗi tháng, năm. Tháng thiếu ngày thì lấy ngày cuối tháng. */
function lanThu(dau: string, kieu: 'thang' | 'nam', i: number) {
  const [y, m, d] = dau.split('-').map(Number), t = m - 1 + i * (kieu === 'nam' ? 12 : 1), nam = y + Math.floor(t / 12), thang = (t % 12) + 1
  for (let n = d; ; n--) { const x = ghepNgay(nam, thang, n); if (x) return x }
}
function ngayGoc(dau: string, het: string, lap: Lap['kieu'] | null, tu: string, den: string): string[] {
  const cuoi = den < het ? den : het
  if (!lap) return dau >= tu && dau <= cuoi ? [dau] : []
  const ra: string[] = []
  if (lap === 'tuan') { for (let n = tu <= dau ? dau : congNgay(dau, Math.ceil(cachNgay(dau, tu) / 7) * 7); n <= cuoi; n = congNgay(n, 7)) ra.push(n) }
  else for (let i = Math.max(0, Math.floor(cachNgay(dau, tu) / (lap === 'nam' ? 366 : 31)) - 1); ; i++) { const n = lanThu(dau, lap, i); if (n > cuoi) break; if (n >= tu) ra.push(n) }
  return ra
}
/** Mọi buổi từ `tu` tới hết `den`, xếp theo giờ; buổi cả ngày đứng đầu. */
export function cacBuoi(ds: Muc[], tu: string, den: string, bc?: BoiCanh): Buoi[] {
  const ra: Buoi[] = []
  for (const m of ds) if (m.loai === 'event' && m.ngay && !m.deleted_at) {
    let dau = m.ngay, het = m.lap ? (m.lap.den ?? '9999') : m.ngay, gio = m.gio, xong = m.den, phong = m.phong, ky: HocKy | undefined
    if (m.tiet) bc ??= boiCanh()
    if (m.lop) { dau = ngayDung(m.lop.tu ?? RAT_LAU, m.lop.thu); het = m.lop.den ?? '9999' }
    else if (m.tiet) {
      const cua = bc!.mon.find((x) => x.id === m.mon)
      ky = bc!.ky.find((k) => k.id === cua?.ky)
      if (!ky) continue // môn hoặc học kỳ đã xóa
      dau = ngayDung(ky.dau, thuCua(m.ngay))
      het = cuoiKy(ky)
      phong ||= cua!.phong
    }
    if (m.tiet) { gio = bc!.tiet[m.tiet[0] - 1]?.tu ?? m.gio; xong = bc!.tiet[m.tiet[1] - 1]?.den ?? m.den }
    const kieu = m.tiet || m.lop ? 'tuan' : (m.lap?.kieu ?? null)
    // Buổi bị dời từ ngoài khoảng vào thì vẫn phải thấy.
    const doi = Object.keys(m.ngoai).filter((g) => m.ngoai[g].ngay && (g < tu || g > den) && ngayGoc(dau, het, kieu, g, g).length)
    for (const goc of [...ngayGoc(dau, het, kieu, tu, den), ...doi]) {
      const n = m.ngoai[goc] ?? {}, ngay = n.ngay ?? goc
      if (n.nghi || ngay < tu || ngay > den || (ky && !m.ngoai[goc] && trongNghi(ky, goc))) continue
      const dot = m.lop?.dot.find((d) => d.tu <= goc && goc <= d.den)
      ra.push({ ...m, goc, ngay, hinh: (dot ?? m.lop)?.hinh ?? '', gio: n.gio ?? gio, den: n.den !== undefined ? n.den : xong, phong: n.phong ?? dot?.phong ?? phong })
    }
  }
  return ra.sort((a, b) => `${a.ngay} ${a.gio ?? ''}`.localeCompare(`${b.ngay} ${b.gio ?? ''}`))
}
/** Ngày này là tuần mấy của học kỳ nào. */
export function tuanHoc(ngay: string, ky: HocKy[]) {
  const k = ky.find((x) => x.dau <= ngay && ngay <= cuoiKy(x))
  return k && { ky: k, tuan: Math.floor(cachNgay(k.dau, ngay) / 7) + 1, nghi: trongNghi(k, ngay) }
}
