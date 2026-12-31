import { useEffect, useState } from 'preact/hooks'
import { useSua } from '../../core/capture/GhiNhanh.tsx'
import { Bao } from '../../core/capture/Tam.tsx'
import { mon } from '../../core/data/lich-hoc.ts'
import { khoiPhuc, type Muc, sua, useMuc, xoa } from '../../core/data/muc.ts'
import { cachNgay, chuNgay, lucCua, ngayCua } from '../../core/data/ngay.ts'
import type { TrangProps } from '../../core/tien-ich.ts'
import { TrangCon } from '../../core/ui/TrangCon.tsx'
import { MauTrang } from './MauTrang.tsx'
import { SoanMoc } from './SoanMoc.tsx'
import './plan.css'

const luc = (m: Muc) => `${m.ngay ?? '9999'} ${m.gio ?? '99'}`
const theoGio = (a: Muc, b: Muc) => luc(a).localeCompare(luc(b))
const chuLuc = (m: Muc) => [m.ngay && chuNgay(m.ngay), m.gio].filter(Boolean).join(', ')
/** Mốc trong ngày đếm theo giờ và phút. */
export function conLai(m: Muc, bayGio: number) {
  const n = cachNgay(ngayCua(bayGio), m.ngay!)
  if (n) return n < 0 ? `Quá ${-n} ngày` : n === 1 ? 'Ngày mai' : `Còn ${n} ngày`
  if (!m.gio) return 'Hôm nay'
  const p = Math.round((lucCua(m.ngay!, m.gio) - bayGio) / 60_000), a = Math.abs(p)
  return `${p < 0 ? 'Quá' : 'Còn'} ${[a >= 60 && `${Math.floor(a / 60)} giờ`, (a % 60 || a < 60) && `${a % 60} phút`].filter(Boolean).join(' ')}`
}
const Vach = ({ ds }: { ds: Muc[] }) => ds.length ? <span class="p-vach" aria-hidden="true">{ds.map((b) => <span key={b.id} class={b.xong ? 'p-co' : ''} />)}</span> : null
const OXong = ({ m }: { m: Muc }) => <label class="tick"><input type="checkbox" aria-label={`Xong ${m.ten}`} checked={m.xong} onChange={() => sua(m.id, { xong: !m.xong })} /></label>

const ChiTiet = ({ id }: { id: string }) => {
  const ds = useMuc(), { mo, khung } = useSua(), [vuaXoa, datXoa] = useState(false), m = ds.find((x) => x.id === id), monHoc = mon.dung().find((x) => x.id === m?.mon)
  useEffect(() => { if (vuaXoa && m) datXoa(false) }, [m])
  if (!m) return <TrangCon ten="Mốc" cha="#/plan"><p class="trong">Mốc đã xóa</p>{vuaXoa && <Bao chu="Đã xóa mốc" hoanTac={() => khoiPhuc(id)} het={() => datXoa(false)} />}</TrangCon>
  const buoc = ds.filter((x) => x.moc === id && x.loai === 'task').sort(theoGio), xong = buoc.filter((b) => b.xong).length, ghiChu = ds.filter((x) => x.moc === id && x.loai === 'note')
  return (
    <TrangCon ten={m.ten} cha="#/plan">
      <div><p>{chuLuc(m)}</p><p class={m.ngay! < ngayCua(Date.now()) && !m.xong ? 'loi' : ''}>{m.xong ? 'Đã xong' : conLai(m, Date.now())}</p>{monHoc && <p class="phu">{monHoc.ten}</p>}</div>
      {buoc.length > 0 && <section class="muc"><h2>{`Xong ${xong} / ${buoc.length} bước`}</h2><Vach ds={buoc} />
        {buoc.map((b) => <div key={b.id} class="dong"><OXong m={b} /><button type="button" class="p-nut gian" onClick={() => mo(b.id)}><span class={b.xong ? 'xong' : ''}>{b.ten}</span><span class={`phu ${!b.xong && b.ngay && b.ngay < ngayCua(Date.now()) ? 'loi' : ''}`}>{chuLuc(b) || 'Chưa có giờ'}</span></button></div>)}
      </section>}
      {ghiChu.length > 0 && <section class="muc"><h2>Ghi chú</h2>{ghiChu.map((g) => <a key={g.id} class="dong" href={`#/notes/${g.id}`}>{g.ten}</a>)}</section>}
      <button type="button" class="nut" onClick={() => sua(id, { xong: !m.xong })}>{m.xong ? 'Chưa xong' : 'Xong mốc'}</button>
      <div class="doi"><a class="nut-chu" href={`#/plan/${id}/edit`}>Sửa</a><button type="button" class="nut-xoa" onClick={() => { xoa(id); datXoa(true) }}>Xóa</button></div>
      {khung}
    </TrangCon>
  )
}

const DanhSach = () => {
  const ds = useMuc(), { mo, khung } = useSua(), nay = ngayCua(Date.now()), homNay = (m: Muc) => !m.xong || ngayCua(Date.parse(m.edited_at)) === nay
  const moc = ds.filter((m) => m.loai === 'milestone' && homNay(m)).sort(theoGio), viec = ds.filter((m) => m.loai === 'task' && !m.moc && homNay(m)).sort(theoGio)
  return (
    <div class="trang p-trang">
      <header class="doi"><h1>Kế hoạch</h1><a class="nut-chu" href="#/plan/new">Tạo mốc</a></header>
      <section class="muc"><h2>Mốc</h2>
        {moc.map((m) => { const b = ds.filter((x) => x.moc === m.id && x.loai === 'task').sort(theoGio); return (
          <a key={m.id} class="dong p-moc" href={`#/plan/${m.id}`}><span class="doi"><span class="gian"><span class={m.xong ? 'xong' : ''}>{m.ten}</span><span class="phu">{chuLuc(m)}</span></span><strong class={m.ngay! < nay && !m.xong ? 'loi' : ''}>{m.xong ? 'Xong' : conLai(m, Date.now())}</strong></span><Vach ds={b} /></a>) })}
        {!moc.length && <p class="trong">Chưa có mốc</p>}
      </section>
      <section class="muc"><h2>Việc</h2>
        {viec.map((m) => <div key={m.id} class="dong"><OXong m={m} /><button type="button" class="p-nut gian" onClick={() => mo(m.id)}><span class={m.xong ? 'xong' : ''}>{m.ten}</span>{m.ngay && <span class={`phu ${!m.xong && m.ngay < nay ? 'loi' : ''}`}>{chuLuc(m)}</span>}</button></div>)}
        {!viec.length && <p class="trong">Hết việc</p>}
      </section>
      <a class="dong" href="#/plan/templates">Mẫu checklist</a>
      {khung}
    </div>
  )
}
export default function Trang({ thamSo: { id } }: TrangProps) {
  const h = location.hash
  if (h.startsWith('#/plan/templates')) return <MauTrang />
  if (h.startsWith('#/plan/new')) return <SoanMoc />
  if (id) return h.endsWith('/edit') ? <SoanMoc key={id} id={id} /> : <ChiTiet key={id} id={id} />
  return <DanhSach />
}
