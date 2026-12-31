// Từ các mục có giờ ra danh sách nhắc cần đặt. Hàm thuần.
import type { Muc } from '../data/muc.ts'
import { chuNgay, lucCua } from '../data/ngay.ts'
import { chonNhac, type Nhac } from './chon-nhac.ts'

export interface NhacMuc extends Nhac { muc: string; ten: string; than: string }
/** Số ổn định cho một lần nhắc, nằm trong 1 triệu tới dưới 1 tỉ: tách khỏi màn đo và từ vựng. */
export const soNhac = (muc: string, luc: number) => { let h = 2166136261; for (const c of `${muc}:${luc}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return 1_000_000 + ((h >>> 0) % 999_000_000) }
const truoc = (p: number) => (p % 1440 === 0 ? `${p / 1440} ngày` : p % 60 === 0 ? `${p / 60} giờ` : `${p} phút`)

export function nhacCanDat(ds: Muc[], bayGio: number): NhacMuc[] {
  const ra = new Map<number, NhacMuc>() // hai lần nhắc trùng giờ của một mục thì chỉ nổ một
  for (const m of ds) if (m.ngay && m.gio && !m.xong && !m.deleted_at && m.loai !== 'note') for (const p of m.nhac) {
    const luc = lucCua(m.ngay, m.gio) - p * 60_000, id = soNhac(m.id, luc)
    ra.set(id, { id, luc, loai: 'quan-trong', muc: m.id, ten: m.ten, than: p ? `Còn ${truoc(p)}: ${m.gio}, ${chuNgay(m.ngay)}` : `${m.gio}${m.den ? ` đến ${m.den}` : ''}` })
  }
  return chonNhac([...ra.values()], bayGio)
}
