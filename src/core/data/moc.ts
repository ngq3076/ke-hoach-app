// Bước chuẩn bị của một mốc: giờ tính theo khoảng cách tới mốc. Hàm thuần.
import { cachNgay, congNgay, gioCua, lucCua, ngayCua } from './ngay.ts'

export interface Cach { so: number; dv: 'phút' | 'giờ' | 'ngày'; sau: boolean; /** Giờ riêng, chỉ với đơn vị ngày. */ luc: string | null }
interface Luc { ngay: string | null; gio: string | null }

export function lucBuoc(moc: Luc, c: Cach, bayGio: number): Luc {
  if (!moc.ngay) return { ngay: null, gio: null }
  const so = c.sau ? c.so : -c.so
  if (c.dv !== 'ngày') {
    if (!moc.gio) return { ngay: null, gio: null }
    const l = lucCua(moc.ngay, moc.gio) + so * (c.dv === 'giờ' ? 60 : 1) * 60_000
    return { ngay: ngayCua(l), gio: gioCua(l) }
  }
  const ngay = congNgay(moc.ngay, so), gio = c.luc ?? moc.gio, nay = ngayCua(bayGio)
  if (ngay > nay || moc.ngay < nay) return { ngay, gio }
  // Mốc quá gần thì dồn vào hôm nay; giờ đã qua thì bỏ giờ để không lưu một nhắc không bao giờ nổ.
  return { ngay: nay, gio: gio && lucCua(nay, gio) > bayGio ? gio : null }
}
/** Dời mốc thì bước chưa xong đi theo: bước có khoảng cách tính lại, bước chọn thẳng ngày thì dời bằng số ngày. */
export function doiBuoc(cu: Luc, moi: Luc, b: Luc & { cach: Cach | null }, bayGio: number): Luc {
  if (b.cach) return lucBuoc(moi, b.cach, bayGio)
  if (!b.ngay || !cu.ngay || !moi.ngay) return { ngay: b.ngay, gio: b.gio }
  return { ngay: congNgay(b.ngay, cachNgay(cu.ngay, moi.ngay)), gio: b.gio }
}
