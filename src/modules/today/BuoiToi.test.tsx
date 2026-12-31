import { render } from 'preact'
import { act } from 'preact/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { layMuc, them, timMuc } from '../../core/data/muc.ts'
import Trang from './Trang.tsx'

const goc = document.body.appendChild(document.createElement('div'))
const nut = (ten: string) => [...document.querySelectorAll<HTMLElement>('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent) === ten)!
const bam = (ten: string) => act(async () => nut(ten).click())
const viec = (ten: string, ngay: string | null) => them([{ loai: 'task', ten, ngay, gio: ngay && '08:00', den: null, nhac: [], xong: false, buoc: '' }])[0].id
const mo = (h: string, thamSo = {}) => { location.hash = h; return act(async () => render(<Trang key={h} thamSo={thamSo} tienIch={[]} />, goc)) }
afterEach(() => { act(() => render(null, goc)); vi.useRealTimers() })

test('buổi tối: dời sang mai, để sau, bỏ', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 30, 21) })
  const a = viec('A', '2026-12-30'), b = viec('B', null), c = viec('C', null)
  await mo('#/toi'); await bam('Mai: A'); await bam('Để sau: B'); await bam('Bỏ: C')
  expect(timMuc(a)!.ngay).toBe('2026-12-31'); expect(timMuc(b)!.hoi_lai).toBe('2027-01-06'); expect(timMuc(c)!.deleted_at).toBeTruthy(); expect(goc.textContent).not.toContain('Chưa có ngày')
})
test('kẹt gì: khó bắt đầu thì ghi bước 10 phút đầu; bận thì sang mai', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 30, 21) })
  const a = viec('Viết báo cáo', '2026-12-30'); await mo(`#/muc/${a}/ket`, { id: a }); await bam('Khó bắt đầu')
  const o = document.querySelector<HTMLInputElement>('[role=dialog] input')!; await act(async () => { o.value = 'Mở file'; o.dispatchEvent(new Event('input', { bubbles: true })) }); await bam('Lưu')
  expect(timMuc(a)).toMatchObject({ buoc: 'Mở file', hoan: 0 }); expect(document.querySelector('[role=dialog]')).toBeNull()
  const b = viec('X', '2026-12-30'); await mo(`#/muc/${b}/ket`, { id: b }); await bam('Hôm nay bận, để mai'); expect(timMuc(b)).toMatchObject({ ngay: '2026-12-31', gio: '08:00' })
  expect(layMuc().length).toBeGreaterThan(0)
})
