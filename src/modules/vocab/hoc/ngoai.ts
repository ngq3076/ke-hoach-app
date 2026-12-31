/** Những việc chỉ bản Android làm được. Vỏ Android điền vào lúc mở app; trên web thì để trống và nút tự ẩn. */
export const ngoai: {
  themWidget?: () => Promise<void>
  doc?: (w: string) => Promise<void>
  caiGiong?: () => Promise<void>
} = {}
