import { expect, test } from 'vitest'
import type { Bo, Kho, Tu } from '../kho/kieu.ts'
import { cong, denHan, type LanOn, lucCua, ngayCua, tinhBac } from '../on/lich-on.ts'
import { type CaiDat, type KeHoach, lapKeHoach, layTu, MAC_DINH, SO_NGAY } from './chon-tu.ts'
import { gioMoi, xepGio } from './ManCaiDat.tsx'
import { xepNhac } from './xep-nhac.ts'

const CHU_DE = ['an', 'choi', 'hoc']
const kho = (bo: Bo = 'en', moiChuDe = 10): Kho => {
  const tu: Tu[] = CHU_DE.flatMap((t) => Array.from({ length: moiChuDe }, (_, i) => ({ w: `${t}${i}`, lv: bo === 'it' ? 1 : i % 2 ? 'B1' : 'B2', t, m: [['n', [`nghĩa ${t}${i}`]]] as [string, string[]][], x: [`Câu ${t}${i}.`], ipa: 'x' })))
  return { bo, tu, theoTen: new Map(tu.map((x) => [x.w, x])), chuDe: CHU_DE.map((id) => ({ id, ten: id, nhom: '' })), nhom: [['', 'Chủ đề']] }
}
const NAY = '2026-12-31'
const dat = (en: Partial<CaiDat['en']> = {}, them: Partial<CaiDat> = {}): CaiDat => ({ ...MAC_DINH, en: { ...MAC_DINH.en, ...en }, ...them })
const lap = (caiDat: CaiDat, them: Partial<Parameters<typeof lapKeHoach>[0]> = {}) => lapKeHoach({ kho: { en: kho() }, caiDat, cu: {}, daHoc: new Set(), daBiet: new Set(), homNay: NAY, ...them })
const on = (w: string, ngay: string, nho: boolean, gio = '09:00'): LanOn => ({ bo: 'en', w, nho, luc: lucCua(ngay, gio) })

test('ngày qua năm mới và tháng 2', () => { expect(cong(NAY, 1)).toBe('2027-01-01'); expect(cong('2027-02-28', 1)).toBe('2027-03-01'); expect(ngayCua(lucCua(NAY, '23:59'))).toBe(NAY) })

test('ngẫu nhiên: mỗi ngày một chủ đề, ngày sau đổi chủ đề', () => {
  const k = kho(), c = dat().en, a = layTu(k, c, 3, NAY, new Set()), b = layTu(k, c, 3, cong(NAY, 1), new Set()), chu = (w: string[]) => new Set(w.map((x) => x.replace(/\d+/, '')))
  expect(a).toHaveLength(3); expect(chu(a).size).toBe(1); expect([...chu(a)][0]).not.toBe([...chu(b)][0])
})
test('một chủ đề hết từ thì lấy tiếp chủ đề kế, hết kho thì trả ít hơn', () => {
  expect(layTu(kho('en', 2), dat().en, 5, NAY, new Set())).toHaveLength(5)
  expect(layTu(kho('en', 2), dat().en, 30, NAY, new Set())).toHaveLength(6)
})
test('chọn chủ đề thì chia đều và không lấy chủ đề khác', () => {
  const tu = layTu(kho(), dat({ chuDe: ['an', 'hoc'] }).en, 4, NAY, new Set())
  expect(tu.filter((w) => w.startsWith('an'))).toHaveLength(2); expect(tu.filter((w) => w.startsWith('hoc'))).toHaveLength(2)
})
test('sai mức thì không có từ, số 0 là tắt', () => { expect(layTu(kho(), dat({ muc: 'C' }).en, 3, NAY, new Set())).toEqual([]); expect(lap(dat({ so: 0 }))[NAY].en).toEqual([]) })

test('kế hoạch 7 ngày không lặp từ, gọi lại vẫn y như cũ', () => {
  const a = lap(dat()), het = Object.values(a).flatMap((n) => n.en)
  expect(Object.keys(a)).toHaveLength(SO_NGAY); expect(new Set(het).size).toBe(21); expect(lap(dat(), { cu: a })).toEqual(a)
})
test('Đã biết thì thay đúng một từ, vẫn đủ số', () => {
  const a = lap(dat()), bo = a[NAY].en[1], b = lap(dat(), { cu: a, daBiet: new Set([`en:${bo}`]) })
  expect(b[NAY].en).toHaveLength(3); expect(b[NAY].en).not.toContain(bo); expect(b[NAY].en).toContain(a[NAY].en[0])
})
test('đổi số lượng, chủ đề: áp dụng ngay, giữ từ đã học', () => {
  const a = lap(dat()), hoc = a[NAY].en[0], b = lap(dat({ so: 5, chuDe: ['choi'] }), { cu: a, daHoc: new Set([`en:${hoc}`]), lamLai: true })
  expect(b[NAY].en[0]).toBe(hoc); expect(b[NAY].en).toHaveLength(5); expect(b[NAY].en.slice(1).every((w) => w.startsWith('choi'))).toBe(true)
})
test('bỏ một hôm: từ lỡ quay lại hôm sau, không dồn vào hôm nay', () => {
  const a = lap(dat()), mai = cong(NAY, 1), b = lap(dat(), { cu: a, homNay: mai })
  expect(b[mai].en).toEqual(a[mai].en); expect(b[cong(NAY, 2)].en).toEqual(a[NAY].en)
})
test('hai bộ đứng riêng, cùng chữ không cản nhau', () => {
  const c = { ...dat(), it: { so: 2, muc: '1', chuDe: [] } }, a = lap(c, { kho: { en: kho(), it: kho('it') }, daBiet: new Set(CHU_DE.flatMap((t) => Array.from({ length: 10 }, (_, i) => `en:${t}${i}`))) })
  expect(a[NAY].en).toEqual([]); expect(a[NAY].it).toHaveLength(2)
})

test('nhớ thì giãn dần, quên thì về đầu', () => {
  const b = (l: LanOn[]) => tinhBac(l).get('en:a')!
  expect(b([on('a', '2026-12-01', true)]).den).toBe('2026-12-02')
  expect(b([on('a', '2026-12-01', true), on('a', '2026-12-02', true)]).den).toBe('2026-12-05')
  expect(b([on('a', '2026-12-01', true), on('a', '2026-12-02', true), on('a', '2026-12-05', false)]).den).toBe('2026-12-06')
})
test('quên rồi bấm Nhớ ngay trong ngày thì mai vẫn ôn; học dồn không nhảy bậc', () => {
  expect(tinhBac([on('a', NAY, false), on('a', NAY, true, '09:05')]).get('en:a')!.den).toBe('2027-01-01')
  expect(tinhBac([on('a', '2026-12-01', true), on('a', '2026-12-02', true), on('a', '2026-12-03', true)]).get('en:a')!.den).toBe('2026-12-05')
})
test('từ trễ lâu nhất đứng trước', () => { expect(denHan(tinhBac([on('moi', '2026-12-29', true), on('cu', '2026-12-10', true)]), NAY)).toEqual(['en:cu', 'en:moi']) })

const nhac = (caiDat: CaiDat, keHoach: KeHoach, them: Partial<Parameters<typeof xepNhac>[0]> = {}) => xepNhac({ kho: { en: kho() }, caiDat, keHoach, bac: new Map(), daBiet: new Set(), daGui: [], bayGio: lucCua(NAY, '07:00'), ...them })
test('mỗi giờ một từ, đúng giờ, bỏ giờ đã qua', () => {
  const c = dat(), k = lap(c), a = nhac(c, k)
  expect(a).toHaveLength(21); expect(a.slice(0, 3).map((n) => n.w)).toEqual(k[NAY].en); expect(new Date(a[1].luc).getMinutes()).toBe(15)
  expect(nhac(c, k, { bayGio: lucCua(NAY, '12:15') })).toHaveLength(19)
})
test('từ ôn xen với từ mới, đi trước, và che nghĩa', () => {
  const c = dat(), k = lap(c), a = nhac(c, k, { bac: tinhBac([on('an9', '2026-12-29', true), on('an8', '2026-12-28', true)]) }).slice(0, 3)
  expect(a.map((n) => n.on)).toEqual([true, false, true]); expect(a[0].than).toBe('Câu an8.'); expect(a[1].than).toContain('nghĩa')
})
test('bật Ẩn nghĩa thì từ mới cũng chỉ có câu', () => { const c = dat({}, { anNghia: true }); expect(nhac(c, lap(c)).some((n) => n.than.includes('nghĩa'))).toBe(false) })
test('từ đã hiện sáng nay thì giờ sau nhường từ khác; đã trả lời thì thôi', () => {
  const c = dat(), k = lap(c), [x, y, z] = k[NAY].en, daGui = [{ luc: lucCua(NAY, '08:00'), k: `en:${x}` }], bayGio = lucCua(NAY, '09:00')
  expect(nhac(c, k, { daGui, bayGio }).slice(0, 2).map((n) => n.w)).toEqual([y, z])
  expect(nhac(c, k, { bayGio, bac: tinhBac([x, y, z].map((w) => on(w, NAY, true))) }).filter((n) => ngayCua(n.luc) === NAY)).toEqual([])
})
test('tắt hết từ hoặc hết giờ thì không có nhắc', () => { const k = lap(dat()); expect(nhac(dat({ so: 0 }), k)).toEqual([]); expect(nhac(dat({}, { gio: [] }), k)).toEqual([]) })
test('nhiều nhất 12 giờ thì vẫn dưới giới hạn 400 nhắc của máy', () => { const gio = Array.from({ length: 12 }, (_, i) => `${String(i + 8).padStart(2, '0')}:00`), c = dat({ so: 12 }, { gio }), k = { en: kho('en', 90) }; expect(nhac(c, lap(c, { kho: k }), { kho: k }).length).toBe(84) })

test('giờ nhắc: xếp lại, bỏ trùng, giữ khi trống, thêm giờ mới', () => {
  expect(xepGio(['21:07', '08:00', '08:00'], [])).toEqual(['08:00', '21:07']); expect(xepGio(['', '08:00'], ['07:00', '08:00'])).toEqual(['07:00', '08:00'])
  expect(gioMoi([])).toBe('08:00'); expect(gioMoi(['20:30'])).toBe('22:30'); expect(gioMoi(['22:30'])).toBe('07:30')
})
