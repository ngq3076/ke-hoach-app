// Mai có gì: xem ngày mai, dọn việc còn dở và việc chưa có ngày. Nhắc tối mở vào đây.
import type { ComponentChildren } from 'preact'
import { useSua } from '../../core/capture/GhiNhanh.tsx'
import { type Doi, type Muc, sua, useMuc, xoa } from '../../core/data/muc.ts'
import { congNgay, ngayCua } from '../../core/data/ngay.ts'
import { buoiToi } from '../../core/reminders/nhac-muc.ts'

const DE_SAU = 7 // ngày
export const BuoiToi = () => {
  const nay = ngayCua(Date.now()), b = buoiToi(useMuc(), nay), { mo, khung } = useSua()
  const Nut = ({ m, chu, doi }: { m: Muc; chu: string; doi: Doi }) => <button type="button" class="t-chon" aria-label={`${chu}: ${m.ten}`} onClick={() => sua(m.id, doi)}>{chu}</button>
  const Dong = ({ m, children }: { m: Muc; children?: ComponentChildren }) => (
    <div class="dong t-hang t-toi"><button type="button" class="t-gian t-nut" onClick={() => mo(m.id)}>{m.ten}{m.gio && <span class="t-mo">{m.gio}</span>}</button>{children}</div>
  )
  return (
    <div class="trang t-trang">
      <header class="t-dau"><h1>Mai có gì</h1><a class="t-chon" href="#/">Hôm nay</a></header>
      <section><h2>Ngày mai</h2>{b.mai.map((m) => <Dong key={m.id} m={m} />)}{!b.mai.length && <p class="t-mo t-trong">Chưa có gì</p>}</section>
      {b.do.length > 0 && <section><h2>Chưa xong</h2>{b.do.map((m) => <Dong key={m.id} m={m}><Nut m={m} chu="Xong" doi={{ xong: true }} /><Nut m={m} chu="Mai" doi={{ ngay: congNgay(nay, 1) }} /></Dong>)}</section>}
      {b.chua.length > 0 && <section><h2>Chưa có ngày</h2>{b.chua.map((m) => <Dong key={m.id} m={m}><Nut m={m} chu="Mai" doi={{ ngay: congNgay(nay, 1) }} /><Nut m={m} chu="Để sau" doi={{ hoi_lai: congNgay(nay, DE_SAU) }} /><button type="button" class="t-chon t-tre" aria-label={`Bỏ: ${m.ten}`} onClick={() => xoa(m.id)}>Bỏ</button></Dong>)}</section>}
      {khung}
    </div>
  )
}
