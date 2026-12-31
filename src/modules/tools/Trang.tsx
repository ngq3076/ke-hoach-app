import { datCaiDatNhac, useCaiDatNhac } from '../../core/reminders/cai-dat.ts'
import type { TrangProps } from '../../core/tien-ich.ts'
import './tools.css'

// Danh sách lấy từ khung, nên thêm tiện ích mới thì trang này tự có, không phải sửa.
export default function Trang({ tienIch }: TrangProps) {
  const { toi, gioToi } = useCaiDatNhac()
  return (
    <div class="trang">
      <h1>Tiện ích</h1>
      {tienIch.map((t) => <a key={t.id} class="dong" href={t.duong}>{t.ten}</a>)}
      <label class="dong c-hang"><span>Nhắc tối, mai có gì</span><input type="checkbox" checked={toi} onChange={() => datCaiDatNhac({ toi: !toi })} /></label>
      {toi && <label class="dong c-hang"><span>Giờ nhắc tối</span><input type="time" value={gioToi} onChange={(e) => e.currentTarget.value && datCaiDatNhac({ gioToi: e.currentTarget.value })} /></label>}
    </div>
  )
}
