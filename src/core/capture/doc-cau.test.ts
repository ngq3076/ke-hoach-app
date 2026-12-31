import { expect, test } from 'vitest'
import { lucCua } from '../data/ngay.ts'
import { docCau, docHet, tachCau } from './doc-cau.ts'

// Thứ Tư, 30/12/2026, 10:00.
const NAY = lucCua('2026-12-30', '10:00')
const gon = (c: string, luc = NAY) => { const d = docCau(c, luc); return [d.ten, d.ngay, d.den ? `${d.gio}-${d.den}` : d.gio, ...d.moHo.map((m) => `?${m.truong}`)].filter((x) => x !== null).join(' | ') }

test.each([
  ['thứ 5 tuần sau 14h nộp báo cáo', 'Nộp báo cáo | 2027-01-07 | 14:00'],
  ['mai 7h học toán', 'Học toán | 2026-12-31 | 07:00'],
  ['t5 8-9h lấy sách', 'Lấy sách | 2026-12-31 | 08:00-09:00'],
  ['t7 nộp bài', 'Nộp bài | 2027-01-02'],
  ['cn đi chợ', 'Đi chợ | 2027-01-03'],
  ['mua bút', 'Mua bút'],
  ['8h30 tối nay họp ở tp. HCM', 'Họp ở tp. HCM | 2026-12-30 | 20:30'],
  ['chiều mai 3h đi khám răng', 'Đi khám răng | 2026-12-31 | 15:00'],
  ['3h chiều t6 gặp thầy Nam', 'Gặp thầy Nam | 2027-01-01 | 15:00'],
  ['15/1 thi cuối kỳ lúc 7h30', 'Thi cuối kỳ | 2027-01-15 | 07:30'],
  ['ngày 5 tháng 2 năm 2027 đóng học phí', 'Đóng học phí | 2027-02-05'],
  ['nop bao cao truoc 14h30 mai', 'Nop bao cao | 2026-12-31 | 14:30'],
  ['mai 19h hop nhom', 'Hop nhom | 2026-12-31 | 19:00'],
  ['thu 2 tuan sau 9h ruoi day lop ielts', 'Day lop ielts | 2027-01-04 | 09:30'],
  ['toi mai 8h goi ve nha', 'Goi ve nha | 2026-12-31 | 20:00'],
  ['20 phút nữa tắt bếp', 'Tắt bếp | 2026-12-30 | 10:20'],
  ['2 tiếng nữa gọi cho mẹ', 'Gọi cho mẹ | 2026-12-30 | 12:00'],
  ['từ 14h đến 16h30 thứ sáu họp khoa', 'Họp khoa | 2027-01-01 | 14:00-16:30'],
  ['2h-4h chiều mai dạy bù', 'Dạy bù | 2026-12-31 | 14:00-16:00'],
  ['11h-1h mai ăn trưa với Mai', 'Ăn trưa với Mai | 2026-12-31 | 11:00-13:00'],
  ['9 giờ kém 10 mai ra bến xe', 'Ra bến xe | 2026-12-31 | 08:50'],
  ['14h lấy áo', 'Lấy áo | 2026-12-30 | 14:00'],
  ['gặp chị mai 14h', 'Gặp chị mai | 2026-12-30 | 14:00'],
  ['2 tuần nữa nộp đồ án', 'Nộp đồ án | 2027-01-13'],
])('đọc chắc: %s', (cau, mong) => expect(gon(cau)).toBe(mong))

test.each([
  ['tuần sau học bù', 'Học bù | ?ngay'],
  ['cuối tuần dọn nhà', 'Dọn nhà | ?ngay'],
  ['mai 3h họp', 'Họp | 2026-12-31 | ?gio'],
  ['chiều mai đi khám', 'Đi khám | 2026-12-31 | ?gio'],
  ['thứ 4 họp lớp', 'Họp lớp | ?ngay'], // hôm nay đang là Thứ Tư
  ['thứ 6 tới 9h họp', 'Họp | 09:00 | ?ngay'],
  ['mùng 5 về quê', 'Về quê | ?ngay'],
  ['31/2 nộp bài', 'Nộp bài | ?ngay'],
  ['t5 t6 đi thực tế', 'Đi thực tế | ?ngay'],
  ['mai 25h họp', 'Họp | 2026-12-31 | ?gio'],
  ['8h họp', 'Họp | 08:00 | ?ngay'],
  ['thứ 2 tuần này nộp bài', 'Nộp bài | ?ngay'],
  ['mai 7h', '2026-12-31 | 07:00 | ?ten'],
  ['hàng tuần t2 7h học toán', 'Học toán | 2027-01-04 | 07:00 | ?lap'],
  ['mỗi thứ 2 7h học toán', 'Học toán | 2027-01-04 | 07:00 | ?lap'],
])('mơ hồ thì để trống, nói rõ chỗ nào: %s', (cau, mong) => expect(gon(cau).replace(/^ \| /, '')).toBe(mong))

test('chỗ mơ hồ có sẵn lựa chọn đúng', () => {
  expect(docCau('mai 3h họp', NAY).moHo[0].chon.map((c) => c.nhan)).toEqual(['03:00', '15:00'])
  expect(docCau('cuối tuần dọn nhà', NAY).moHo[0].chon.map((c) => c.nhan)).toEqual(['Thứ Bảy, 2/1/2027', 'Chủ Nhật, 3/1/2027'])
  expect(docCau('thứ 4 họp', NAY).moHo[0].chon.map((c) => c.dat.ngay)).toEqual(['2026-12-30', '2027-01-06'])
})
test('lời nhắc: có đơn vị mới là nhắc trước, "trước 14h30" thì không', () => {
  expect(docCau('mai 14h họp nhắc trước 45 phút', NAY)).toMatchObject({ ten: 'Họp', gio: '14:00', nhac: [45] })
  expect(docCau('nhắc tôi mai 7h uống thuốc', NAY)).toMatchObject({ ten: 'Uống thuốc', gio: '07:00', nhac: [0] })
  expect(docCau('nhac toi mai 7h uong thuoc', NAY)).toMatchObject({ ten: 'Uong thuoc', ngay: '2026-12-31', gio: '07:00' })
  expect(docCau('trước 14h30 mai gửi mail', NAY)).toMatchObject({ ten: 'Gửi mail', gio: '14:30', nhac: [0] })
  expect(docCau('t6 9h thi, trước 1 ngày, nhắc trước 2 tiếng', NAY)).toMatchObject({ ten: 'Thi', nhac: [1440, 120] })
  expect(gon('t7 nộp bài nhắc trước 2 ngày')).toBe('Nộp bài | 2027-01-02 | ?gio')
  expect(docCau('mua bút', NAY).nhac).toEqual([])
})
test('nửa đêm: "9 giờ nữa" qua ngày mới', () => { expect(gon('9 giờ nữa uống thuốc', lucCua('2026-12-31', '20:15'))).toBe('Uống thuốc | 2027-01-01 | 05:15') })
test('loại: hạn, lịch, việc, ghi chú', () => {
  const loai = (c: string) => docCau(c, NAY).loai
  expect(['t7 nộp bài', 'mai 19h họp', 't5 8-9h lấy sách', 'mua bút', 'ghi chú: ý hay mai 7h', 'nộp bài'].map(loai)).toEqual(['milestone', 'event', 'event', 'task', 'note', 'task'])
  expect(docCau('ghi chú: ý hay mai 7h', NAY).ten).toBe('Ý hay mai 7h')
})
test('một ô nhiều việc, chừa chữ viết tắt', () => {
  expect(docHet('mai 19h họp. mua bút. t7 nộp bài', NAY).map((d) => d.ten)).toEqual(['Họp', 'Mua bút', 'Nộp bài'])
  expect(tachCau('8h30 họp ở tp. HCM\nmua sữa.\n\n')).toEqual(['8h30 họp ở tp. HCM', 'mua sữa'])
  expect(tachCau('gửi file v1.2 cho ths. Lan')).toEqual(['gửi file v1.2 cho ths. Lan'])
})
test('câu nói lặp: cho chọn lặp, chọn thì thành buổi trong lịch', () => {
  const chon = (c: string) => docCau(c, new Date(2026, 11, 31, 10).getTime()).moHo.find((m) => m.truong === 'lap')!.chon
  expect(chon('mỗi thứ 2 7h học toán').map((x) => x.nhan)).toEqual(['Hằng tuần', 'Chỉ một lần'])
  expect(chon('hang thang dong tien nha')[0].dat).toEqual({ loai: 'event', lap: { kieu: 'thang', den: null } })
  expect(chon('mỗi ngày uống thuốc').map((x) => x.nhan)).toEqual(['Chỉ một lần'])
})
