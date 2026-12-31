import { cacBuoi, laChuoi } from '../../core/data/buoi.ts'
import type { Muc } from '../../core/data/muc.ts'
import { congNgay, ngayCua } from '../../core/data/ngay.ts'

/** Mốc trong chừng này ngày thì nằm ở "Sắp đến hạn", xa hơn nằm ở "Sắp tới". */
const GAN = 14
const luc = (m: Muc) => `${m.ngay ?? '9999'} ${m.gio ?? '99'}`
/** Chia mọi mục vào các khối của màn Hôm nay. Việc và mốc chưa xong luôn nằm ở đúng một khối, không cái nào mất hút. */
export function chia(ds: Muc[], nay: string) {
  const xep = [...ds].sort((a, b) => luc(a).localeCompare(luc(b))), chua = xep.filter((m) => !m.xong), han = congNgay(nay, GAN)
  return {
    lich: cacBuoi(ds, nay, nay),
    can: [...chua.filter((m) => m.loai === 'task' && (m.ngay ? m.ngay <= nay : !m.moc)), ...xep.filter((m) => m.loai === 'task' && m.xong && ngayCua(Date.parse(m.edited_at)) === nay)],
    han: chua.filter((m) => m.loai === 'milestone' && m.ngay! <= han),
    toi: chua.filter((m) => (m.loai === 'milestone' ? m.ngay! > han : m.loai !== 'note' && !laChuoi(m) && !!m.ngay && m.ngay > nay)),
  }
}
