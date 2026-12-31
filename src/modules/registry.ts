import type { TaiTrang } from '../core/tien-ich.ts'

// Mỗi tiện ích một dòng, theo thứ tự hiện trên menu. Tên, đường dẫn, biểu tượng nằm trong module.json của nó.
// Bỏ một dòng (hoặc đặt "status": "off") là tắt tiện ích đó, không phần nào khác phải sửa.
export const trang: Record<string, TaiTrang> = {
  today: () => import('./today/Trang.tsx'),
  calendar: () => import('./calendar/Trang.tsx'),
  plan: () => import('./plan/Trang.tsx'),
  notes: () => import('./notes/Trang.tsx'),
  tools: () => import('./tools/Trang.tsx'),
  vocab: () => import('./vocab/Trang.tsx'),
}
