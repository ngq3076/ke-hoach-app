// Mẫu checklist: danh sách bước tính theo khoảng cách tới mốc. Sửa mẫu không đổi mốc đã tạo.
import { bang } from '../../core/data/bang.ts'
import type { Cach } from '../../core/data/moc.ts'

export interface BuocMau extends Cach { ten: string }
export interface Mau { ten: string; buoc: BuocMau[] }
const ngay = (ten: string, so: number): BuocMau => ({ ten, so, dv: 'ngày', sau: false, luc: '20:00' })
const phut = (ten: string, so: number): BuocMau => ({ ten, so, dv: 'phút', sau: false, luc: null })
export const mau = bang<Mau>('plan_templates', [
  { id: 'nop', ten: 'Nộp bài', buoc: [ngay('Chốt dàn ý', 6), ngay('Viết bản nháp', 4), ngay('Rà soát, chạy thử', 2), ngay('Đóng gói, nộp thử', 1), phut('Nộp', 0)] },
  { id: 'thi', ten: 'Thi', buoc: [ngay('Gom đề cương', 6), ngay('Ôn phần đầu', 4), ngay('Ôn phần còn lại', 2), ngay('Làm đề thử', 1), phut('Ra khỏi nhà', 45), phut('Vào thi', 0)] },
  { id: 'day', ten: 'Buổi dạy', buoc: [ngay('Soạn nội dung', 3), ngay('Soạn code demo', 2), ngay('Chạy thử', 1), phut('Đến lớp, mở máy', 15), phut('Đứng lớp', 0)] },
])
export const chuCach = (b: Cach) => (b.so === 0 ? 'Đúng lúc' : `${b.sau ? 'Sau' : 'Trước'} ${b.so} ${b.dv}`) + (b.dv === 'ngày' && b.luc ? `, ${b.luc}` : '')
