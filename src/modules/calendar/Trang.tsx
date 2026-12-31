import type { TrangProps } from '../../core/tien-ich.ts'
import { ChiTiet, Soan } from './Buoi.tsx'
import { DanhSach, GioTiet, SuaKy, SuaMon } from './HocKy.tsx'
import { Lich } from './Lich.tsx'
import './calendar.css'

export default function Trang({ thamSo: { id, goc } }: TrangProps) {
  const h = location.hash, khoa = `${id}${goc}`
  switch (h.split('/')[2]) {
    case 'new': return <Soan che="moi" />
    case 'edit': return <Soan key={khoa} che={goc ? 'mot' : 'chuoi'} id={id} goc={goc} />
    case 'makeup': return <Soan key={khoa} che="bu" id={id} goc={goc} />
    case 'buoi': return <ChiTiet key={khoa} id={id} goc={goc} />
    case 'terms': return <DanhSach />
    case 'term': return <SuaKy key={id} id={id} />
    case 'course': return <SuaMon key={id} id={id} />
    case 'periods': return <GioTiet />
    default: return <Lich />
  }
}
