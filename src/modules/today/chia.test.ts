import { expect, test } from 'vitest'
import { type Muc, PHU } from '../../core/data/muc.ts'
import { chia } from './chia.ts'

const m = (id: string, them: Partial<Muc>): Muc => ({ id, ten: id, loai: 'task', ngay: null, gio: null, den: null, nhac: [], xong: false, mui: '', edited_at: '2026-12-31T05:00:00Z', deleted_at: null, cho: true, ...PHU, buoc: '', hoan: 0, nhac_lai: null, hoi_lai: null, ...them })
const ten = (ds: Muc[]) => ds.map((x) => x.id).join(' ')

test('mỗi việc, mốc chưa xong nằm ở đúng một khối; trễ đứng trước, chưa có ngày đứng cuối', () => {
  const ds = [
    m('khong-ngay', {}), m('tre', { ngay: '2026-12-20' }), m('chieu', { ngay: '2026-12-31', gio: '15:00' }), m('sang', { ngay: '2026-12-31', gio: '07:00' }), m('mai', { ngay: '2027-01-01' }),
    m('hop', { loai: 'event', ngay: '2026-12-31', gio: '09:00' }), m('hop-mai', { loai: 'event', ngay: '2027-01-01', gio: '08:00' }),
    m('han-qua', { loai: 'milestone', ngay: '2026-12-30' }), m('han-nay', { loai: 'milestone', ngay: '2026-12-31' }), m('han-xa', { loai: 'milestone', ngay: '2027-01-15' }),
    m('note', { loai: 'note' }), m('vua-xong', { xong: true }), m('xong-lau', { xong: true, edited_at: '2026-12-01T05:00:00Z' }),
  ]
  const { lich, can, han, toi } = chia(ds, '2026-12-31')
  expect(ten(lich)).toBe('hop'); expect(ten(can)).toBe('tre sang chieu khong-ngay vua-xong')
  expect(ten(han)).toBe('han-qua han-nay'); expect(ten(toi)).toBe('hop-mai mai han-xa')
})
