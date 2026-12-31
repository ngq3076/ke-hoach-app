import { render } from 'preact'
import { act } from 'preact/test-utils'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

const en = ['A1', 'B1'].flatMap((lv) => ['food', 'home'].flatMap((t) => Array.from({ length: 6 }, (_, i) => ({ w: `${t}${lv}${i}`, ipa: 'ab', lv, t, m: [['n', [`nghĩa ${t} ${lv === 'A1' ? 'dễ ' : ''}${i}`]], ['v', [`làm ${t}${lv}${i}`]]], x: [`Sentence ${i}.`], y: [['v0', 'Second one.']], c: [['Mẹo nhớ', [[`${t}${lv}${(i + 1) % 6}`, 'từ khác']]]], e: [['bad', 'good']], g: [['mẫu', 'ví dụ']] }))))
const it = [{ w: 'A/B testing', ipa: 'x', lv: 1, t: 'mang', m: [['n', ['thử hai bản']]], x: [['We ran an A/B test.']], g: 'Không đếm được.', c: [['canary', 'thả dần']], ct: 'Khác nhau.' }]
const TEP: Record<string, unknown> = { 'moi-nhat.json': { v: '1', topics: { food: 'Ăn uống', home: 'Nhà cửa' }, packs: [{ file: 'k/1.json' }], it: { groups: { ha: 'Hạ tầng' }, topics: [{ id: 'mang', name: 'Mạng', group: 'ha', file: 'it/1.json' }] } }, 'k/1.json': en, 'it/1.json': it }
let goc: HTMLElement, mang = true, Trang: typeof import('./Trang.tsx').default, routes: string[]
// Khớp đường dẫn như khung làm, viết gọn lại vì tiện ích không được gọi khung.
const khop = (mau: string, h: string) => { const a = mau.split('/'), b = h.slice(1).split('/'); return a.length === b.length && a.every((x, i) => x[0] === ':' || x === b[i]) ? Object.fromEntries(a.flatMap((x, i) => (x[0] === ':' ? [[x.slice(1), decodeURIComponent(b[i])]] : []))) : null }
const cho = (dieu: () => unknown) => vi.waitFor(async () => { await act(async () => {}); if (!dieu()) throw new Error(`chưa thấy: ${goc.textContent}`) })
const di = async (h: string) => { location.hash = h; const t = routes.map((r) => khop(r, h)).find(Boolean); await act(async () => render(<Trang thamSo={t ?? {}} tienIch={[]} />, goc)) }
const nut = (ten: string) => [...goc.querySelectorAll<HTMLElement>('button, a')].find((b) => (b.getAttribute('aria-label') ?? b.textContent) === ten)!
const bam = (ten: string) => act(async () => nut(ten).click())
const luu = (k: string) => JSON.parse(localStorage.getItem(k) ?? 'null')

beforeEach(async () => {
  vi.resetModules(); localStorage.clear(); mang = true
  vi.stubGlobal('fetch', vi.fn(async (u: string) => { const t = Object.keys(TEP).find((x) => u.endsWith(x)); if (!mang || !t) throw new Error('mất mạng'); return new Response(JSON.stringify(TEP[t])) }))
  Trang = (await import('./Trang.tsx')).default; routes = (await import('./module.json')).default.routes
  goc = document.body.appendChild(document.createElement('div'))
})
afterEach(() => { render(null, goc); goc.remove(); vi.unstubAllGlobals() })

test('có sẵn 3 từ hôm nay, học hết thì lên lịch ôn', async () => {
  await di('#/vocab'); await cho(() => nut('Học 3 từ'))
  await di(nut('Học 3 từ').getAttribute('href')!); await cho(() => nut('Nhớ'))
  expect(goc.textContent).toContain('Ngữ pháp'); expect(goc.textContent).toContain('Second one.')
  await bam('Quên'); await bam('Nhớ'); await bam('Nhớ')
  expect(nut('Nhớ')).toBeUndefined(); expect(goc.textContent).not.toContain('nghĩa food') // từ vừa quên quay lại, che nghĩa
  await bam('Hiện nghĩa'); await bam('Nhớ'); expect(goc.textContent).toContain('Xong 3 từ'); expect(luu('vocab_reviews')).toHaveLength(4)
  await di('#/vocab'); await cho(() => goc.textContent?.includes('Quên')); expect(nut('Học 3 từ')).toBeUndefined()
})
test('đổi số lượng và chủ đề thì từ hôm nay đổi ngay', async () => {
  await di('#/vocab'); await cho(() => nut('Học 3 từ')); await di('#/vocab/settings')
  await bam('Thêm một từ New Vocab'); await bam('Thêm một từ New Vocab')
  await act(async () => goc.querySelector<HTMLElement>('[aria-expanded]')!.click()); await cho(() => goc.querySelector('label'))
  await act(async () => goc.querySelectorAll<HTMLElement>('input[type=checkbox]')[1].click())
  await di('#/vocab'); await cho(() => nut('Học 5 từ'))
  const ngay = Object.keys(luu('vocab_days')).sort()[0]; expect(luu('vocab_days')[ngay].en.every((w: string) => w.startsWith('homeB1'))).toBe(true)
})
test('tắt sẵn mục CNTT, bật lên là có từ; tên có dấu / vẫn mở được', async () => {
  await di('#/vocab/it'); await cho(() => goc.textContent?.includes('Đang tắt')); await di('#/vocab/settings'); await bam('Thêm một từ New IT Vocab')
  await di('#/vocab/it'); await cho(() => nut('Học 1 từ')); await di(goc.querySelector('.v-hang a')!.getAttribute('href')!)
  await cho(() => goc.textContent?.includes('thử hai bản')); expect(goc.textContent).toContain('canary')
})
test('học theo chủ đề lúc rảnh, chọn mức khác', async () => {
  await di('#/vocab/topic/en/food'); await cho(() => nut('Học 6 từ')); await bam('Cơ bản'); expect(goc.textContent).toContain('foodA10')
  await di(nut('Học 6 từ').getAttribute('href')!); await cho(() => nut('Nhớ')); expect(goc.textContent).toContain('1 / 6')
  await bam('Nhớ'); await di('#/vocab/topic/en/food'); await bam('Cơ bản'); await cho(() => nut('Học 5 từ'))
})
test('Đã biết thì thay từ khác; mở lại app vẫn còn', async () => {
  await di('#/vocab'); await cho(() => nut('Học 3 từ')); const w = goc.querySelector('.v-hang b')!.textContent!
  await bam(`Đã biết ${w}`); await cho(() => !goc.textContent!.includes(w)); expect(nut('Học 3 từ')).toBeTruthy(); expect(luu('vocab_words')).toEqual([`en:${w}`])
})
test('mất mạng lần đầu: tiếng Anh dùng từ mẫu; CNTT thì báo, có mạng bấm Thử lại là chạy', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); mang = false
  await di('#/vocab'); await cho(() => nut('Học 3 từ'))
  await di('#/vocab/it'); await cho(() => nut('Thử lại')); mang = true; await bam('Thử lại'); await cho(() => !nut('Thử lại') && goc.textContent!.includes('Đang tắt'))
})
test('đố từ: đúng sai đều ghi vào nhật ký, câu sai hiện lại', async () => {
  const w = ['foodB10', 'foodB11', 'homeB10', 'homeB11'], luc = Date.now() - 3 * 86_400_000
  localStorage.setItem('vocab_reviews', JSON.stringify(w.map((x) => ({ bo: 'en', w: x, luc, nho: true }))))
  await di('#/vocab'); await cho(() => nut('Đố từ')); await di(nut('Đố từ').getAttribute('href')!); await cho(() => goc.querySelector('.v-chon4'))
  const cac = () => [...goc.querySelectorAll<HTMLElement>('.v-chon4 button')]
  for (let i = 0; i < 4; i++) {
    expect(cac()).toHaveLength(4); const co = cac(); await act(async () => co[0].click())
    expect(goc.textContent).toContain('Đúng'); await act(async () => co[1].click()); await bam('Tiếp')
  }
  const them = luu('vocab_reviews').slice(4); expect(them.map((l: { w: string }) => l.w).sort()).toEqual([...w].sort())
  expect(goc.textContent).toContain(`Đúng ${them.filter((l: { nho: boolean }) => l.nho).length} / 4`)
})
test('gộp lần bấm ngoài app, gộp hai lần không trùng', async () => {
  const { gopNgoai } = await import('./hoc/viec.ts'), t = [{ k: 'en:a/b', luc: 5, nho: true }, { k: 'it:c', luc: 6, nho: false }]
  gopNgoai(t); gopNgoai(t); expect(luu('vocab_reviews')).toEqual([{ bo: 'en', w: 'a/b', luc: 5, nho: true }, { bo: 'it', w: 'c', luc: 6, nho: false }])
})
test('nút thêm widget chỉ có trên Android, hỏng thì báo', async () => {
  await di('#/vocab/settings'); expect(nut('Thêm')).toBeUndefined()
  const { ngoai } = await import('./hoc/ngoai.ts'); ngoai.themWidget = async () => { throw new Error('Không được') }
  render(null, goc); await di('#/vocab/settings'); await bam('Thêm'); await cho(() => goc.textContent?.includes('Không được'))
})
test('tìm theo từ và theo nghĩa không dấu', async () => {
  await di('#/vocab'); await cho(() => goc.querySelector('input[type=search]')); const o = goc.querySelector<HTMLInputElement>('input[type=search]')!
  await act(async () => { o.value = 'thu hai ban'; o.dispatchEvent(new Event('input', { bubbles: true })) }); await cho(() => goc.textContent?.includes('A/B testing'))
})
test('từ lạ, dữ liệu hỏng thì không sập', async () => {
  localStorage.setItem('vocab_settings', '{hỏng'); await di('#/vocab/word/en/khong-co'); await cho(() => goc.textContent?.includes('Không thấy từ này'))
})
