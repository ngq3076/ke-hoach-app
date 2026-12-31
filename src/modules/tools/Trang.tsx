import { datCaiDatNhac, useCaiDatNhac } from '../../core/reminders/cai-dat.ts'
import { coMayChu } from '../../core/auth/tai-khoan.ts'
import type { TrangProps } from '../../core/tien-ich.ts'
import { DuLieu, Nhan, ThungRac } from './CaiDat.tsx'
import { TaiKhoan } from './TaiKhoan.tsx'
import './tools.css'

// Danh sách lấy từ khung, nên thêm tiện ích mới thì trang này tự có, không phải sửa.
export default function Trang(props: TrangProps) {
  switch (location.hash.split('/')[2]) {
    case 'account': return <TaiKhoan />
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
      {coMayChu() && <a class="dong" href="#/tools/account">Tài khoản</a>}
      <a class="dong" href="#/tools/labels">Nhãn</a>
      <a class="dong" href="#/tools/trash">Thùng rác</a>
      <a class="dong" href="#/tools/data">Sao lưu</a>
    </div>
  )
}
