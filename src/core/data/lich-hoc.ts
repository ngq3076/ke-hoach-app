// Nhãn, học kỳ, môn và bảng giờ tiết.
import { bang } from './bang.ts'

export const MAU_NHAN = ['#1d4ed8', '#d97706', '#15803d', '#7c3aed', '#db2777', '#0e7490']
export interface Nhan { ten: string; mau: number }
export const nhan = bang<Nhan>('data_labels', [{ id: 'hoc', ten: 'Học', mau: 0 }, { id: 'day', ten: 'Dạy', mau: 1 }, { id: 'duan', ten: 'Dự án', mau: 2 }])
/** Trùng tên (không phân biệt hoa thường, dấu) thì trả nhãn đang có. */
export function themNhan(ten: string) {
  const gon = khongDau(ten.trim())
  return nhan.lay().find((n) => khongDau(n.ten) === gon) ?? nhan.them({ ten: ten.trim(), mau: nhan.lay().length % MAU_NHAN.length })
}
export const khongDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()

/** dau là ngày Thứ Hai của tuần 1. */
export interface HocKy { ten: string; dau: string; tuan: number; nghi: { tu: string; den: string }[] }
export const hocKy = bang<HocKy>('data_terms')
export interface Mon { ky: string; ten: string; nhan: string | null; phong: string; gv: string }
export const mon = bang<Mon>('data_courses')

export interface Tiet { tu: string; den: string; thuTu: number }
const phut = (p: number) => `${String(Math.floor(p / 60)).padStart(2, '0')}:${String(p % 60).padStart(2, '0')}`
// Sáng 6 tiết từ 07:00, chiều 6 tiết từ 13:00, mỗi tiết 50 phút. Trường khác giờ thì sửa trong app.
const TIET_SAN = Array.from({ length: 12 }, (_, i) => { const b = (i < 6 ? 420 : 780) + (i % 6) * 50; return { id: String(i + 1), thuTu: i, tu: phut(b), den: phut(b + 50) } })
export const tiet = bang<Tiet>('data_periods', TIET_SAN, (a, b) => a.thuTu - b.thuTu)
