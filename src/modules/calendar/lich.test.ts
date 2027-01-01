import { expect, test } from 'vitest'
import { type Muc, PHU } from '../../core/data/muc.ts'
import { chuThe, locLich } from './Lich.tsx'

const m = (d: Partial<Muc>) => ({ ...PHU, loai: 'event', ten: d.id, ngay: '2027-01-05', gio: '08:00', den: null, nhac: [], xong: false, deleted_at: null, ...d }) as Muc
test('lọc lịch học, cá nhân; bảng chỉ ghi tiết và phòng', () => {
  const lop = { thu: 2, tu: null, den: null, hinh: 'Trực tuyến', dot: [] }
  const ds = [m({ id: 'họp' }), m({ id: 'toán', tiet: [1, 3], lop, phong: 'A1' }), m({ id: 'văn', gio: '13:00', lop }), m({ id: 'nộp', loai: 'task', gio: null }), m({ id: 'ghi', loai: 'note' })]
  const ten = (loc: 'hoc' | 'rieng' | 'ca') => locLich(ds, '2027-01-04', '2027-01-10', loc).map((c) => c.ten)
  expect(ten('hoc')).toEqual(['toán', 'văn']); expect(ten('rieng')).toEqual(['nộp', 'họp']); expect(ten('ca')).toEqual(['nộp', 'toán', 'họp', 'văn'])
  expect(locLich(ds, '2027-01-04', '2027-01-10', 'ca').map(chuThe)).toEqual([['nộp'], ['T1-3', 'A1'], ['họp'], ['13:00', 'Trực tuyến']])
})
