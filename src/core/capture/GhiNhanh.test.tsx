import { render } from 'preact'
import { act } from 'preact/test-utils'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

let goc: HTMLElement
const NAY = new Date(2026, 11, 30, 10).getTime() // Thứ Tư
const nut = (ten: string) => [...document.querySelectorAll<HTMLElement>('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent) === ten)!
const bam = (ten: string) => act(async () => nut(ten).click())
const dien = (el: HTMLInputElement | HTMLTextAreaElement, v: string) => act(async () => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })) })
const o = () => goc.querySelector('textarea')!
const luu = (b: string) => JSON.parse(localStorage.getItem(`data_${b}`) ?? '[]').filter((m: { deleted_at: string }) => !m.deleted_at)

beforeEach(async () => {
  vi.resetModules(); localStorage.clear(); vi.useFakeTimers({ toFake: ['Date'], now: NAY })
  const { NutGhi } = await import('./GhiNhanh.tsx')
  goc = document.body.appendChild(document.createElement('div')); act(() => render(<NutGhi />, goc)); await bam('Ghi nhanh')
})
afterEach(() => { act(() => render(null, goc)); goc.remove(); vi.useRealTimers() })

test('một ô ba việc: xem lại rồi mới lưu, mỗi loại vào đúng bảng', async () => {
  await dien(o(), 'mai 19h họp. mua bút. t7 nộp bài')
  expect(goc.textContent).toContain('Thứ Năm, 31/12/2026, 19:00'); expect(localStorage.length).toBe(0)
  await bam('Lưu 3 mục')
  expect(luu('events')).toMatchObject([{ ten: 'Họp', ngay: '2026-12-31', gio: '19:00', nhac: [0], cho: true, deleted_at: null }])
  expect(luu('tasks')).toMatchObject([{ ten: 'Mua bút', ngay: null }]); expect(luu('milestones')).toMatchObject([{ ngay: '2027-01-02' }])
  expect(goc.textContent).toContain('Đã lưu 3 mục'); expect(o()).toBeNull()
})
test('chỗ mơ hồ phải chọn rồi mới lưu được', async () => {
  await dien(o(), 'mai 3h họp'); expect(goc.textContent).toContain('Chưa rõ: 3h'); await bam('Lưu')
  expect(goc.querySelector('[role=alert]')!.textContent).toBe('Họp: chưa rõ 3h'); expect(luu('events')).toEqual([])
  await bam('15:00'); expect(goc.textContent).not.toContain('Chưa rõ'); await bam('Lưu'); expect(luu('events')).toMatchObject([{ gio: '15:00' }])
})
test('sửa tay một dòng rồi gõ thêm dòng khác thì phần sửa còn nguyên', async () => {
  await dien(o(), 'mua bút'); await act(async () => goc.querySelector<HTMLElement>('.g-dong')!.click())
  await dien(goc.querySelector<HTMLInputElement>('input[type=date]')!, '2027-01-05'); await dien(o(), 'mua bút\nmua vở')
  expect(goc.textContent).toContain('Thứ Ba, 5/1/2027'); await bam('Lưu 2 mục'); expect(luu('tasks')).toHaveLength(2)
})
test('tách nhầm thì gộp lại được', async () => {
  await dien(o(), 'gọi cho th. Lan'); await act(async () => goc.querySelectorAll<HTMLElement>('.g-dong')[1].click()); await bam('Gộp vào dòng trên')
  expect(goc.querySelectorAll('.g-dong')).toHaveLength(1); expect(nut('Lưu')).toBeTruthy()
})
test('đóng lỡ tay thì mở lại còn nguyên chữ; loại bỏ ô không dùng', async () => {
  await dien(o(), 'mai 8-9h học'); await bam('Đóng'); await bam('Ghi nhanh'); expect(o().value).toBe('mai 8-9h học')
  await act(async () => goc.querySelector<HTMLElement>('.g-dong')!.click()); await bam('Ghi chú'); await bam('Lưu')
  expect(luu('notes')).toMatchObject([{ ten: 'Học', ngay: null, gio: null, den: null, nhac: [] }])
})
test('sửa, đổi loại, xóa và hoàn tác một mục đã lưu', async () => {
  const data = await import('../data/muc.ts'), { useSua } = await import('./GhiNhanh.tsx')
  await bam('Đóng')
  const [m] = data.them([{ loai: 'task', ten: 'A', ngay: '2027-01-05', gio: '08:00', den: null, nhac: [0], xong: false, buoc: '' }])
  let moTam: (id: string) => void
  const T = () => { const s = useSua(); moTam = s.mo; return s.khung }
  const cho2 = document.body.appendChild(document.createElement('div')); act(() => render(<T />, cho2))
  await act(async () => moTam(m.id)); await bam('Lịch'); await bam('Lưu'); expect(luu('tasks')).toEqual([]); expect(luu('events')).toHaveLength(1)
  await act(async () => moTam(luu('events')[0].id)); await bam('Xóa'); expect(data.layMuc()).toEqual([]); await bam('Hoàn tác'); expect(data.layMuc()).toHaveLength(1)
  render(null, cho2); cho2.remove()
})
test('bảng hỏng thì giữ lại một bản, không ghi đè mất', async () => {
  vi.resetModules(); vi.spyOn(console, 'error').mockImplementation(() => {}); localStorage.setItem('data_tasks', '{hỏng')
  const d = await import('../data/muc.ts'); expect(d.layMuc()).toEqual([]); expect(localStorage.getItem('data_tasks_hong')).toBe('{hỏng')
})
