// Viết một mục thành chữ, và kiểm xem đã đủ để lưu chưa.
import type { Loai, NoiDung } from '../data/muc.ts'
import { chuNgay } from '../data/ngay.ts'

export const TEN_LOAI: Record<Loai, string> = { task: 'Việc', event: 'Lịch', milestone: 'Mốc', note: 'Ghi chú' }
export const DON_VI = { phút: 1, giờ: 60, ngày: 1440 } as const
export type DonVi = keyof typeof DON_VI
export const tachPhut = (p: number): [number, DonVi] => (p && p % 1440 === 0 ? [p / 1440, 'ngày'] : p && p % 60 === 0 ? [p / 60, 'giờ'] : [p, 'phút'])
export const chuNhac = (nhac: number[]) => (nhac.length ? nhac.map((p) => (p ? `nhắc trước ${tachPhut(p).join(' ')}` : 'nhắc đúng giờ')).join(', ') : '')
export const chuLuc = (m: NoiDung) => [m.ngay && chuNgay(m.ngay), m.gio && (m.den ? `${m.gio} đến ${m.den}` : m.gio)].filter(Boolean).join(', ')

/** Trống là lưu được. */
export function thieu(m: NoiDung): string {
  if (!m.ten.trim()) return 'Chưa có tên'
  if (m.loai === 'note') return ''
  if (!m.ngay && (m.gio || m.loai !== 'task')) return 'Chưa có ngày'
  if (m.loai === 'event' && !m.gio) return 'Chưa có giờ'
  if (m.den && m.gio && m.den <= m.gio) return 'Giờ kết thúc phải sau giờ bắt đầu'
  return ''
}
/** Bỏ những ô không thuộc loại đã chọn, để không lưu thứ người dùng không thấy. */
export const gonLai = (m: NoiDung): NoiDung => ({
  loai: m.loai, ten: m.ten.trim(), xong: m.xong, buoc: m.loai === 'task' ? m.buoc.trim() : '',
  ngay: m.loai === 'note' ? null : m.ngay, gio: m.loai === 'note' ? null : m.gio, den: m.loai === 'event' ? m.den : null, nhac: m.loai === 'note' || !m.gio ? [] : m.nhac,
})
