import { beforeEach, expect, test, vi } from 'vitest'
import { bang } from './bang.ts'
import { type BoiCanh, cacBuoi, laChuoi, laHoc, tuanHoc } from './buoi.ts'
import { nhan, themNhan } from './lich-hoc.ts'
import { doiBuoc, lucBuoc } from './moc.ts'
import { khoiPhuc, layMuc, type Muc, type NoiDung, PHU, type Phu, sua, them, timMuc, xoa } from './muc.ts'
import { lucCua } from './ngay.ts'

const goc: NoiDung = { loai: 'event', ten: 'Toán', ngay: '2026-12-29', gio: '07:00', den: '09:00', nhac: [], xong: false, buoc: '' }
const e = (d: Partial<Muc>) => ({ ...PHU, ...goc, id: 'a', mui: '', hoan: 0, nhac_lai: null, hoi_lai: null, edited_at: '', deleted_at: null, cho: true, ...d }) as Muc
const ngay = (ds: Muc[], tu: string, den: string, bc?: BoiCanh) => cacBuoi(ds, tu, den, bc).map((b) => b.ngay)
beforeEach(() => { vi.useRealTimers() })

test('lặp tuần, tháng, năm; tháng thiếu ngày lấy ngày cuối', () => {
  expect(ngay([e({ lap: { kieu: 'tuan', den: '2027-01-12' } })], '2026-12-30', '2027-02-01')).toEqual(['2027-01-05', '2027-01-12'])
  expect(ngay([e({ ngay: '2026-12-31', lap: { kieu: 'thang', den: null } })], '2027-01-01', '2027-04-30')).toEqual(['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30'])
  expect(ngay([e({ ngay: '2024-02-29', lap: { kieu: 'nam', den: null } })], '2027-01-01', '2028-12-31')).toEqual(['2027-02-28', '2028-02-29'])
  expect(ngay([e({})], '2026-12-29', '2026-12-29')).toEqual(['2026-12-29'])
})
test('nghỉ, đổi một buổi không đụng buổi khác; dời từ tuần khác vào vẫn thấy', () => {
  const m = e({ lap: { kieu: 'tuan', den: null }, ngoai: { '2027-01-05': { nghi: true }, '2027-01-12': { ngay: '2027-01-20', gio: '13:00', phong: 'B2' } } })
  expect(ngay([m], '2026-12-29', '2027-01-19')).toEqual(['2026-12-29', '2027-01-19'])
  expect(cacBuoi([m], '2027-01-20', '2027-01-25').map((b) => [b.ngay, b.goc, b.gio, b.den, b.phong])).toEqual([['2027-01-20', '2027-01-12', '13:00', '09:00', 'B2']])
})
test('buổi của môn theo học kỳ: giờ theo tiết, bỏ tuần nghỉ, hết kỳ thì dừng', () => {
  const ky = { id: 'k', ten: 'HK2', dau: '2027-01-04', tuan: 4, nghi: [{ tu: '2027-01-11', den: '2027-01-17' }] }
  const bc = { ky: [ky], mon: [{ id: 'm', ky: 'k', ten: 'Toán', nhan: null, phong: 'A1', gv: '' }], tiet: [{ tu: '07:00', den: '07:50' }, { tu: '07:50', den: '08:40' }] }
  const m = e({ mon: 'm', tiet: [1, 2], ngay: '2026-12-31' }) // Thứ Năm
  const b = cacBuoi([m], '2027-01-01', '2027-03-01', bc)
  expect(b.map((x) => x.ngay)).toEqual(['2027-01-07', '2027-01-21', '2027-01-28'])
  expect([b[0].gio, b[0].den, b[0].phong]).toEqual(['07:00', '08:40', 'A1'])
  expect(cacBuoi([m], '2027-01-01', '2027-03-01', { ...bc, ky: [] })).toEqual([])
  expect(tuanHoc('2027-01-12', [ky])).toMatchObject({ tuan: 2, nghi: true })
  expect(tuanHoc('2027-02-01', [ky])).toBeUndefined()
})
test('lịch học nhập tay: thứ, khoảng ngày, giai đoạn trực tuyến, trống ngày thì không giới hạn', () => {
  const bc = { ky: [], mon: [], tiet: [{ tu: '06:30', den: '07:20' }, { tu: '07:20', den: '08:10' }] }
  const lop = { thu: 2, tu: '2026-12-28', den: '2027-01-19', hinh: 'Trực tiếp', dot: [{ tu: '2027-01-05', den: '2027-01-12', hinh: 'Trực tuyến', phong: '' }] }
  const m = e({ tiet: [1, 2], phong: 'B1', lop, ngoai: { '2027-01-12': { nghi: true } } })
  expect(cacBuoi([m], '2026-12-01', '2027-03-01', bc).map((b) => [b.ngay, b.gio, b.den, b.phong, b.hinh])).toEqual([['2026-12-29', '06:30', '08:10', 'B1', 'Trực tiếp'], ['2027-01-05', '06:30', '08:10', '', 'Trực tuyến'], ['2027-01-19', '06:30', '08:10', 'B1', 'Trực tiếp']])
  expect(ngay([e({ lop: { thu: 7, tu: null, den: null, hinh: '', dot: [] } })], '2031-06-02', '2031-06-15')).toEqual(['2031-06-08', '2031-06-15'])
  expect([laHoc(m), laHoc(e({})), laChuoi(m)]).toEqual([true, false, true])
  expect(cacBuoi([e({ id: 'b' }), e({ gio: null, den: null })], '2026-12-29', '2026-12-29').map((b) => b.id)).toEqual(['a', 'b'])
})
test('bước tính theo mốc', () => {
  const nay = lucCua('2026-12-31', '10:00'), moc = { ngay: '2027-01-05', gio: '00:10' }
  expect(lucBuoc(moc, { so: 45, dv: 'phút', sau: false, luc: null }, nay)).toEqual({ ngay: '2027-01-04', gio: '23:25' })
  expect(lucBuoc(moc, { so: 2, dv: 'ngày', sau: false, luc: '20:00' }, nay)).toEqual({ ngay: '2027-01-03', gio: '20:00' })
  expect(lucBuoc(moc, { so: 9, dv: 'ngày', sau: false, luc: '08:00' }, nay)).toEqual({ ngay: '2026-12-31', gio: null })
  expect(lucBuoc(moc, { so: 9, dv: 'ngày', sau: false, luc: '20:00' }, nay)).toEqual({ ngay: '2026-12-31', gio: '20:00' })
  expect(lucBuoc({ ngay: '2027-01-05', gio: null }, { so: 5, dv: 'phút', sau: false, luc: null }, nay)).toEqual({ ngay: null, gio: null })
  expect(doiBuoc(moc, { ngay: '2027-01-08', gio: '09:00' }, { ngay: '2027-01-02', gio: '20:00', cach: null }, nay)).toEqual({ ngay: '2027-01-05', gio: '20:00' })
})
test('dời mốc thì bước chưa xong đi theo; xóa mốc, hoàn tác thì cả bước', () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 31, 10) })
  const t = (d: Partial<NoiDung & Phu>) => them([{ ...goc, loai: 'task', gio: '20:00', den: null, ...d }])[0].id
  const moc = them([{ ...goc, loai: 'milestone', ngay: '2027-01-10', gio: '14:00', den: null }])[0].id
  const a = t({ moc, ngay: '2027-01-09', cach: { so: 1, dv: 'ngày', sau: false, luc: '20:00' } }), b = t({ moc, ngay: '2027-01-08', xong: true })
  sua(moc, { ngay: '2027-01-12' })
  expect([timMuc(a)!.ngay, timMuc(a)!.nhac, timMuc(b)!.ngay]).toEqual(['2027-01-11', [0], '2027-01-08'])
  xoa(moc); expect(layMuc().some((m) => m.moc === moc || m.id === moc)).toBe(false)
  khoiPhuc(moc); expect(layMuc().filter((m) => m.moc === moc || m.id === moc).length).toBe(3)
  sua(moc, { xong: true }); expect(timMuc(a)!.xong).toBe(true)
})
test('bảng: nhãn có sẵn, trùng tên thì dùng lại, xóa hoàn tác được, hỏng thì giữ bản cứu', () => {
  expect(nhan.lay().map((n) => n.ten)).toEqual(['Học', 'Dạy', 'Dự án'])
  expect(themNhan(' hoc ').id).toBe('hoc'); expect(themNhan('Nhà').mau).toBe(3)
  const lai = nhan.xoa('hoc'); expect(nhan.tim('hoc')).toBeUndefined(); lai(); expect(nhan.tim('hoc')!.ten).toBe('Học')
  localStorage.setItem('data_thu', '{hong'); expect(bang('data_thu').lay()).toEqual([]); expect(localStorage.getItem('data_thu_hong')).toBe('{hong')
})
