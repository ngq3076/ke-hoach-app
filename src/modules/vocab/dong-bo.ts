// Nhật ký ôn, từ đã biết, cài đặt của Học tiếng Anh đi đồng bộ. Mỗi lần ôn là một dòng và không bao giờ sửa; ba bảng kia là một dòng cả khối.
import { type DongXa, khaiNguon } from '../../core/data/dong-bo.ts'
import { doi, lay, theoDoi, type TrangThai } from './luu.ts'
import type { LanOn } from './on/lich-on.ts'

const KHOA = 'dong-bo-vocab', LUI = 3 * 86_400_000 // lần bấm trên thông báo có thể gộp vào muộn, nên đẩy lại vài ngày cuối cho chắc
const KHOI = ['caiDat', 'keHoach', 'daBiet'] as const
type Khoi = (typeof KHOI)[number]
interface DaGui { on: number; khoi: Partial<Record<Khoi, string>> }
const nho = (): DaGui => { try { return { on: 0, khoi: {}, ...JSON.parse(localStorage.getItem(KHOA) ?? '{}') } } catch { return { on: 0, khoi: {} } } }
const ghi = (d: Partial<DaGui>) => localStorage.setItem(KHOA, JSON.stringify({ ...nho(), ...d }))
const idOn = (l: LanOn) => `${l.bo}:${l.w}@${l.luc}`
const guiOn = new Set<string>() // đã đẩy trong phiên này
/** Máy chủ xếp lại thứ tự khóa, nên so bằng chuỗi đã xếp khóa. */
const chuan = (x: unknown): string => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v))

khaiNguon('vocab', {
  cho: () => {
    const { on, khoi } = nho(), t = lay()
    return [
      ...t.nhatKy.filter((l) => l.luc > on - LUI && !guiOn.has(idOn(l))).map((l) => ({ bang: 'vocab', id: `on/${idOn(l)}`, edited_at: new Date(l.luc).toISOString(), noi_dung: { ...l } })),
      ...KHOI.filter((k) => localStorage.getItem({ caiDat: 'vocab_settings', keHoach: 'vocab_days', daBiet: 'vocab_words' }[k]) !== null && khoi[k] !== chuan(t[k])).map((k) => ({ bang: 'vocab', id: k, edited_at: new Date().toISOString(), noi_dung: { gia: t[k] } })),
    ]
  },
  daDay: (ds) => {
    const { on, khoi } = nho(), lanOn = ds.filter((d) => d.id.startsWith('on/'))
    lanOn.forEach((d) => guiOn.add(d.id.slice(3)))
    ghi({ on: Math.max(on, ...lanOn.map((d) => (d.noi_dung as unknown as LanOn).luc)), khoi: { ...khoi, ...Object.fromEntries(ds.filter((d) => !d.id.startsWith('on/')).map((d) => [d.id, chuan(d.noi_dung.gia)])) } })
  },
  nhan: (ds: DongXa[]) => {
    const t = lay(), co = new Set(t.nhatKy.map(idOn)), moi: Partial<TrangThai> = {}, { khoi } = nho()
    const on = ds.filter((d) => d.id.startsWith('on/')).map((d) => d.noi_dung as unknown as LanOn)
    on.forEach((l) => guiOn.add(idOn(l)))
    const them = on.filter((l) => !co.has(idOn(l)))
    if (them.length) moi.nhatKy = [...t.nhatKy, ...them].sort((a, b) => a.luc - b.luc)
    for (const d of ds) if ((KHOI as readonly string[]).includes(d.id)) {
      const k = d.id as Khoi, xa = d.noi_dung.gia as never
      if (chuan(xa) === khoi[k]) continue // chính bản máy này vừa đẩy, đừng đè lên chỗ mới sửa thêm
      // Từ đã biết: gộp cả hai máy. Cài đặt, kế hoạch từ mới: theo bản vừa kéo về, để hai máy học cùng một bộ từ.
      ;(moi as Record<string, unknown>)[k] = k === 'daBiet' ? [...new Set([...(xa as string[]), ...t.daBiet])] : xa
      khoi[k] = chuan(xa)
    }
    if (Object.keys(moi).length) doi(moi)
    ghi({ khoi })
  },
  theoDoi,
  dayLai: () => { guiOn.clear(); localStorage.removeItem(KHOA) },
})
