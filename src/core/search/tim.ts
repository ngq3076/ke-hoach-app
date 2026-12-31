// Tìm trong lịch, việc, mốc, ghi chú. Gõ không dấu vẫn ra; gõ có dấu thì dấu phải đúng.
import { khongDau } from '../data/lich-hoc.ts'
import type { Muc } from '../data/muc.ts'

const TOI_DA = 50
/** Mọi từ phải có mặt. Khớp ở tên đứng trước khớp ở nội dung, rồi tới mục sửa gần đây. */
export function tim(ds: Muc[], cau: string): Muc[] {
  const tu = cau.normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean)
  if (!tu.length) return []
  const co = (chu: string, t: string) => (khongDau(t) === t ? khongDau(chu) : chu.normalize('NFC').toLowerCase()).includes(t)
  return ds.map((m) => ({ m, diem: tu.every((t) => co(m.ten, t)) ? 2 : tu.every((t) => co(`${m.ten} ${m.than} ${m.phong}`, t)) ? 1 : 0 }))
    .filter((x) => x.diem).sort((a, b) => b.diem - a.diem || b.m.edited_at.localeCompare(a.m.edited_at)).slice(0, TOI_DA).map((x) => x.m)
}
