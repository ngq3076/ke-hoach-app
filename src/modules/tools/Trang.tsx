import type { TrangProps } from '../../core/tien-ich.ts'

// Danh sách lấy từ khung, nên thêm tiện ích mới thì trang này tự có, không phải sửa.
export default function Trang({ tienIch }: TrangProps) {
  return (
    <div class="trang">
      <h1>Tiện ích</h1>
      {tienIch.map((t) => <a key={t.id} class="dong" href={t.duong}>{t.ten}</a>)}
    </div>
  )
}
