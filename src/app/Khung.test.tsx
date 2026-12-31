import { render } from 'preact'
import { act } from 'preact/test-utils'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { trang } from '../modules/registry.ts'
import { ghep, type KhaiBao } from './danh-sach.ts'
import { Khung } from './Khung.tsx'

const khaiBao = Object.values(import.meta.glob<KhaiBao>('../modules/*/module.json', { eager: true, import: 'default' }))
const that = ghep(trang, khaiBao)
let goc: HTMLElement
const doi = () => act(async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r)) })
const mo = async (hash: string, muc = that) => {
  location.hash = hash
  act(() => render(<Khung muc={muc} />, goc))
  await doi()
}
const sang = async (hash: string) => { location.hash = hash; act(() => { dispatchEvent(new Event('hashchange')) }); await doi() }
const tieuDe = () => goc.querySelector('main h1')?.textContent
const dangSang = () => goc.querySelector('nav [aria-current]')?.textContent

beforeEach(() => { goc = document.body.appendChild(document.createElement('div')); vi.spyOn(console, 'error').mockImplementation(() => {}) })
afterEach(() => { render(null, goc); goc.remove(); vi.restoreAllMocks() })

test('đủ 5 mục, đúng thứ tự, mục nào cũng mở được trang của nó', async () => {
  await mo('#/')
  expect([...goc.querySelectorAll('nav a')].map((a) => a.textContent)).toEqual(['Hôm nay', 'Lịch', 'Kế hoạch', 'Ghi chú', 'Tiện ích'])
  for (const a of [...goc.querySelectorAll('nav a')]) {
    await sang(a.getAttribute('href')!)
    expect(tieuDe()).toBe(a.textContent)
    expect(dangSang()).toBe(a.textContent)
    expect(goc.querySelector('[role=alert]')).toBeNull()
  }
})
test('đường dẫn lạ có lối về', async () => {
  await mo('#/khong-co')
  expect(tieuDe()).toBe('Không có trang này')
  expect(goc.querySelector('main a')?.getAttribute('href')).toBe('#/')
})
test('một trang hỏng thì menu và trang khác vẫn chạy', async () => {
  let hong = true
  const Loi = () => { if (hong) throw new Error('thử'); return <h1>Lành rồi</h1> }
  const muc = that.map((m) => (m.id === 'plan' ? { ...m, tai: async () => ({ default: Loi }) } : m))
  await mo('#/plan', muc)
  expect(goc.querySelector('[role=alert]')?.textContent).toContain('Trang này bị lỗi')
  await sang('#/notes')
  expect(tieuDe()).toBe('Ghi chú')
  await sang('#/plan'); hong = false
  act(() => goc.querySelector<HTMLButtonElement>('[role=alert] button')!.click())
  expect(tieuDe()).toBe('Lành rồi')
})
test('tải trang thất bại thì báo và thử lại được', async () => {
  let lan = 0
  const muc = that.map((m) => (m.id === 'notes' ? { ...m, tai: () => (lan++ ? m.tai() : Promise.reject(new Error('mất mạng'))) } : m))
  await mo('#/notes', muc)
  expect(goc.querySelector('[role=alert]')).not.toBeNull()
  act(() => goc.querySelector<HTMLButtonElement>('[role=alert] button')!.click()); await doi()
  expect(goc.querySelector('[role=alert]')).toBeNull()
})
test('tắt một tiện ích thì chỉ mục đó biến mất', () => {
  expect(ghep(trang, khaiBao.map((k) => (k.id === 'plan' ? { ...k, status: 'off' } : k))).map((m) => m.id)).toEqual(that.map((m) => m.id).filter((id) => id !== 'plan'))
})
test('tiện ích phụ hiện trong mục Tiện ích và làm mục đó sáng', async () => {
  const phu = { id: 'phu', name: 'Phụ', status: 'building', nav: 'tools', routes: ['/phu', '/phu/word/:word'], tai: async () => ({ default: ({ thamSo }: { thamSo: Record<string, string> }) => <h1>{thamSo.word ?? 'Phụ'}</h1> }) }
  await mo('#/tools', [...that, phu])
  await vi.waitFor(() => expect([...goc.querySelectorAll('main a')].map((a) => a.textContent)).toEqual(expect.arrayContaining([...that.filter((m) => m.nav === 'tools').map((m) => m.name), 'Phụ'])))
  await sang('#/phu/word/run')
  expect(tieuDe()).toBe('run'); expect(dangSang()).toBe('Tiện ích')
})
