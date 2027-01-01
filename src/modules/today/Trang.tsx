import { useEffect, useState } from 'preact/hooks'
import { TEN_LOAI } from '../../core/capture/chu.ts'
import { useSua } from '../../core/capture/GhiNhanh.tsx'
import { type Muc, sua, timMuc, useMuc } from '../../core/data/muc.ts'
import { cachNgay, chuNgay, ngayCua } from '../../core/data/ngay.ts'
import { laChuoi } from '../../core/data/buoi.ts'
import type { TrangProps } from '../../core/tien-ich.ts'
import { BuoiToi } from './BuoiToi.tsx'
import { Hinh } from '../../core/ui/Hinh.tsx'
import { duongMuc } from './duong.ts'
import { Tim } from './Tim.tsx'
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
  return location.hash === '#/toi' ? <BuoiToi /> : location.hash === '#/search' ? <Tim /> : <HomNay {...props} />
}
function HomNay({ thamSo, tienIch }: TrangProps) {
  const nay = useHomNay(), { mo, khung } = useSua(), ds = useMuc(), { lich, can, han, toi } = chia(ds, nay)
  const tenMoc = (m: Muc) => ds.find((x) => x.id === m.moc)?.ten
  useEffect(() => {
    const m = thamSo.id && timMuc(thamSo.id)
    // Buổi trong chuỗi: mở lịch, vì tấm sửa sẽ đổi cả chuỗi.
    if (m && laChuoi(m)) { const b = lich.find((x) => x.id === m.id); location.replace(b ? duongMuc(b)! : '#/calendar'); return }
    if (m) mo(thamSo.id, location.hash.endsWith('/ket'))
  }, [thamSo.id, location.hash])
  const Gio = ({ m }: { m: Muc }) => <span class="t-gio">{m.gio}{m.den && <span class="t-mo">{m.den}</span>}</span>
  return (
    <div class="trang t-trang">
      <header class="t-dau"><h1>Hôm nay</h1><a class="u-icon" href="#/search" aria-label="Tìm kiếm"><Hinh ten="tim" /></a></header>
      <p class="t-mo t-nay">{chuNgay(nay)}</p>
      <section><h2>Lịch</h2>
        {lich.map((m) => <a key={m.id + m.goc} class="dong t-hang" href={duongMuc(m)!}><Gio m={m} /><span class="t-gian">{m.ten}{(m.phong || m.hinh) && <span class="t-mo">{[m.phong, m.hinh].filter(Boolean).join(', ')}</span>}</span></a>)}
        {!lich.length && <p class="t-mo t-trong">Không có buổi nào</p>}
      </section>
      <section><h2>Cần làm</h2>
        {can.map((m) => {
          const tre = !m.xong && m.ngay && m.ngay < nay
          return <div key={m.id} class="dong t-hang">
            <label class="t-tick"><input type="checkbox" aria-label={`Xong ${m.ten}`} checked={m.xong} onChange={() => sua(m.id, { xong: !m.xong })} /></label>
            <button type="button" class={`t-gian t-nut ${m.xong ? 't-xong' : ''}`} onClick={() => mo(m.id)}><span>{m.ten}</span>{(tre || m.gio || m.moc) && <span class={tre ? 't-tre' : 't-mo'}>{[tre && conLai(cachNgay(nay, m.ngay!)), m.gio, tenMoc(m)].filter(Boolean).join(', ')}</span>}</button>
          </div>
        })}
        {!can.length && <p class="t-mo t-trong">Hết việc</p>}
      </section>
      {han.length > 0 && <section><h2>Sắp đến hạn</h2>
        {han.map((m) => { const n = cachNgay(nay, m.ngay!); return <a key={m.id} class="dong t-hang" href={duongMuc(m)!}><span class="t-gian">{m.ten}<span class="t-mo">{[chuNgay(m.ngay!), m.gio].filter(Boolean).join(', ')}</span></span><strong class={n < 0 ? 't-tre' : ''}>{conLai(n)}</strong></a> })}
      </section>}
      {toi.length > 0 && <section><h2>Sắp tới</h2>
        {toi.map((m) => <button key={m.id} type="button" class="dong t-hang" onClick={() => { if (m.loai === 'event') location.hash = duongMuc(m)!; else mo(m.id) }}><span class="t-gian">{m.ten}<span class="t-mo">{[chuNgay(m.ngay!), m.gio && (m.den ? `${m.gio} đến ${m.den}` : m.gio)].filter(Boolean).join(', ')}</span></span><span class="t-mo">{TEN_LOAI[m.loai]}</span></button>)}
      </section>}
      <section>{tienIch.filter((t) => t.homNay).map((t) => <a key={t.id} class="dong" href={t.duong}>{t.ten}</a>)}
        <a class="dong" href="#/toi">Mai có gì</a></section>
      {khung}
    </div>
  )
}
