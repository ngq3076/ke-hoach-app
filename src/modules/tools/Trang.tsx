import { datCaiDatNhac, useCaiDatNhac } from '../../core/reminders/cai-dat.ts'
import type { TrangProps } from '../../core/tien-ich.ts'
import { DuLieu, Nhan, ThungRac } from './CaiDat.tsx'
import './tools.css'

// Danh sách lấy từ khung, nên thêm tiện ích mới thì trang này tự có, không phải sửa.
export default function Trang(props: TrangProps) {
  switch (location.hash.split('/')[2]) {
    case 'labels': return <Nhan />
    case 'trash': return <ThungRac />
    case 'data': return <DuLieu />
    default: return <Chinh {...props} />
  }
}
function Chinh({ tienIch }: TrangProps) {
  const { toi, gioToi } = useCaiDatNhac()
  return (
    <div class="trang">
      <h1>Tiện ích</h1>
      {tienIch.map((t) => <a key={t.id} class="dong" href={t.duong}>{t.ten}</a>)}
      <label class="dong c-hang"><span>Nhắc tối, mai có gì</span><input type="checkbox" checked={toi} onChange={() => datCaiDatNhac({ toi: !toi })} /></label>
      {toi && <label class="dong c-hang"><span>Giờ nhắc tối</span><input type="time" value={gioToi} onChange={(e) => e.currentTarget.value && datCaiDatNhac({ gioToi: e.currentTarget.value })} /></label>}
      <a class="dong" href="#/tools/labels">Nhãn</a>
      <a class="dong" href="#/tools/trash">Thùng rác</a>
      <a class="dong" href="#/tools/data">Sao lưu</a>
    </div>
  )
}
