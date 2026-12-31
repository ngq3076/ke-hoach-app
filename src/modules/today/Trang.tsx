import { useEffect, useState } from 'preact/hooks'
import { TEN_LOAI } from '../../core/capture/chu.ts'
import { useSua } from '../../core/capture/GhiNhanh.tsx'
import { type Muc, sua, useMuc } from '../../core/data/muc.ts'
import { cachNgay, chuNgay, ngayCua } from '../../core/data/ngay.ts'
import type { TrangProps } from '../../core/tien-ich.ts'
import { BuoiToi } from './BuoiToi.tsx'
import { chia } from './chia.ts'
import './today.css'

/** Để app mở qua đêm thì màn này tự sang ngày mới. */
function useHomNay() {
  const [nay, dat] = useState(() => ngayCua(Date.now()))
  useEffect(() => {
    const xem = () => dat(ngayCua(Date.now())), h = setInterval(xem, 60_000)
    document.addEventListener('visibilitychange', xem)
    return () => { clearInterval(h); document.removeEventListener('visibilitychange', xem) }
  }, [])
  return nay
}
const conLai = (n: number) => (n < 0 ? `Quá ${-n} ngày` : n === 0 ? 'Hôm nay' : n === 1 ? 'Ngày mai' : `Còn ${n} ngày`)

export default function Trang(props: TrangProps) {
  return location.hash === '#/toi' ? <BuoiToi /> : <HomNay {...props} />
}
function HomNay({ thamSo }: TrangProps) {
  const nay = useHomNay(), { mo, khung } = useSua(), { lich, can, han, toi } = chia(useMuc(), nay)
  useEffect(() => { if (thamSo.id) mo(thamSo.id, location.hash.endsWith('/ket')) }, [thamSo.id, location.hash])
  const Gio = ({ m }: { m: Muc }) => <span class="t-gio">{m.gio}{m.den && <span class="t-mo">{m.den}</span>}</span>
  return (
    <div class="trang t-trang">
      <header class="t-dau"><h1>Hôm nay</h1><span class="t-mo">{chuNgay(nay)}</span></header>
      <section><h2>Lịch</h2>
        {lich.map((m) => <button key={m.id} type="button" class="dong t-hang" onClick={() => mo(m.id)}><Gio m={m} /><span class="t-gian">{m.ten}</span></button>)}
        {!lich.length && <p class="t-mo t-trong">Không có buổi nào</p>}
      </section>
      <section><h2>Cần làm</h2>
        {can.map((m) => {
          const tre = !m.xong && m.ngay && m.ngay < nay
          return <div key={m.id} class="dong t-hang">
            <label class="t-tick"><input type="checkbox" aria-label={`Xong ${m.ten}`} checked={m.xong} onChange={() => sua(m.id, { xong: !m.xong })} /></label>
            <button type="button" class={`t-gian t-nut ${m.xong ? 't-xong' : ''}`} onClick={() => mo(m.id)}><span>{m.ten}</span>{(tre || m.gio) && <span class={tre ? 't-tre' : 't-mo'}>{[tre && conLai(cachNgay(nay, m.ngay!)), m.gio].filter(Boolean).join(', ')}</span>}</button>
          </div>
        })}
        {!can.length && <p class="t-mo t-trong">Hết việc</p>}
      </section>
      {han.length > 0 && <section><h2>Sắp đến hạn</h2>
        {han.map((m) => { const n = cachNgay(nay, m.ngay!); return <button key={m.id} type="button" class="dong t-hang" onClick={() => mo(m.id)}><span class="t-gian">{m.ten}<span class="t-mo">{[chuNgay(m.ngay!), m.gio].filter(Boolean).join(', ')}</span></span><strong class={n < 0 ? 't-tre' : ''}>{conLai(n)}</strong></button> })}
      </section>}
      {toi.length > 0 && <section><h2>Sắp tới</h2>
        {toi.map((m) => <button key={m.id} type="button" class="dong t-hang" onClick={() => mo(m.id)}><span class="t-gian">{m.ten}<span class="t-mo">{[chuNgay(m.ngay!), m.gio && (m.den ? `${m.gio} đến ${m.den}` : m.gio)].filter(Boolean).join(', ')}</span></span><span class="t-mo">{TEN_LOAI[m.loai]}</span></button>)}
      </section>}
      <a class="dong" href="#/toi">Mai có gì</a>
      {khung}
    </div>
  )
}
