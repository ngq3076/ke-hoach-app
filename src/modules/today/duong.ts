import type { Muc } from '../../core/data/muc.ts'
/** Trang chi tiết của một mục, nằm ở tiện ích lo loại đó. Chỉ là đường dẫn, không gọi mã. Việc thì không có trang, mở tấm sửa. */
export const duongMuc = (m: Muc & { goc?: string }) => (m.loai === 'event' ? `#/calendar/buoi/${m.id}/${m.goc ?? m.ngay}` : m.loai === 'milestone' ? `#/plan/${m.id}` : m.loai === 'note' ? `#/notes/${m.id}` : null)
