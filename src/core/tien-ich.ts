import type { ComponentType } from 'preact'

/** Điều khung truyền cho mọi trang. Trang không được đọc gì khác từ khung. */
export type TrangProps = {
  thamSo: Record<string, string>
  /** Các tiện ích nằm trong mục Tiện ích, chỉ mục đó dùng. */
  tienIch: { id: string; ten: string; duong: string }[]
}
export type TaiTrang = () => Promise<{ default: ComponentType<TrangProps> }>
