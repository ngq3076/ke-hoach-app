import type { ComponentType } from 'preact'

/** Điều khung truyền cho mọi trang. Trang không được đọc gì khác từ khung. */
export type TrangProps = {
  thamSo: Record<string, string>
  /** Các tiện ích nằm trong mục Tiện ích. `homNay` là tiện ích khai `provides.today`: Hôm nay có một dòng dẫn tới. */
  tienIch: { id: string; ten: string; duong: string; homNay?: boolean }[]
}
export type TaiTrang = () => Promise<{ default: ComponentType<TrangProps> }>
