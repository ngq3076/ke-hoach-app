import { useEffect, useState } from 'preact/hooks'
import { type Buoi, cacBuoi, tuanHoc } from '../../core/data/buoi.ts'
import { hocKy, mon, nhan, tiet } from '../../core/data/lich-hoc.ts'
import { useMuc } from '../../core/data/muc.ts'
import { chuNgay, congNgay, ngayCua, thuCua } from '../../core/data/ngay.ts'
import { Cham } from '../../core/ui/DayChon.tsx'
import { Hinh } from '../../core/ui/Hinh.tsx'

export const duongBuoi = (b: Buoi) => `#/calendar/buoi/${b.id}/${b.goc}`
const THU = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], CAO = 50 // px mỗi giờ
const phut = (g: string) => { const [h, p] = g.split(':').map(Number); return h * 60 + p }
const VAI = { chinh: 'đứng chính', tro: 'trợ giảng' }
export const phuBuoi = (b: Buoi) => [b.phong, b.vai && VAI[b.vai]].filter(Boolean).join(', ')

/** Buổi chồng giờ thì chia cột cạnh nhau. */
export function xepCot(ds: Buoi[]) {
  const ra: { b: Buoi; tu: number; den: number; cot: number; so: number }[] = []
  let nhom: typeof ra = [], het = -1
  const dongNhom = () => { const so = Math.max(0, ...nhom.map((x) => x.cot)) + 1; nhom.forEach((x) => (x.so = so)); nhom = [] }
  for (const b of ds) {
    const tu = phut(b.gio ?? '00:00'), den = Math.max(tu + 30, b.den ? phut(b.den) : tu + 60)
    if (tu >= het) dongNhom()
    let cot = 0
    while (nhom.some((x) => x.cot === cot && x.den > tu)) cot++
    const x = { b, tu, den, cot, so: 1 }
    nhom.push(x); ra.push(x); het = Math.max(tu >= het ? 0 : het, den)
  }
  dongNhom()
  return ra
}
const Luoi = ({ ngay, ds }: { ngay: string[]; ds: Buoi[] }) => {
  const mau = new Map(nhan.dung().map((n) => [n.id, n.mau]))
  const dau = Math.min(7, ...ds.map((b) => Math.floor(phut(b.gio ?? '07:00') / 60))), cuoi = Math.max(21, ...ds.map((b) => Math.ceil(phut(b.den ?? b.gio ?? '21:00') / 60)))
  return (
    <div class="l-luoi" style={{ height: `${(cuoi - dau) * CAO + 12}px`, gridTemplateColumns: `repeat(${ngay.length}, minmax(0, 1fr))` }}>
      {Array.from({ length: cuoi - dau + 1 }, (_, i) => <span key={i} class="l-vach" style={{ top: `${i * CAO}px` }}><span>{`${String(dau + i).padStart(2, '0')}:00`}</span></span>)}
      {ngay.map((n) => <div key={n}>{xepCot(ds.filter((b) => b.ngay === n)).map(({ b, tu, den, cot, so }) => (
        <a key={b.id + b.goc} href={duongBuoi(b)} class={`l-khoi l-m${b.nhan ? (mau.get(b.nhan) ?? '') : ''}`} style={{ top: `${(tu / 60 - dau) * CAO}px`, height: `${((den - tu) / 60) * CAO}px`, left: `${(cot / so) * 100}%`, width: `${100 / so}%` }}>
          <strong>{b.ten}</strong>{[b.gio && b.den ? `${b.gio} đến ${b.den}` : b.gio, phuBuoi(b)].filter(Boolean).join(', ')}</a>))}</div>)}
    </div>
  )
}
const RONG = '(min-width: 800px)'
const useRong = () => {
  const [r, dat] = useState(() => matchMedia(RONG).matches)
  useEffect(() => { const q = matchMedia(RONG), h = () => dat(q.matches); q.addEventListener('change', h); return () => q.removeEventListener('change', h) }, [])
  return r
}
let nho = { che: 'tuan' as 'tuan' | 'ngay', ngay: '' } // quay lại từ một buổi thì vẫn đúng tuần đang xem

export const Lich = () => {
  const nay = ngayCua(Date.now()), [xem, datXem] = useState(() => ({ ...nho, ngay: nho.ngay || nay })), ds = useMuc(), rong = useRong(), ky = hocKy.dung()
  mon.dung(); tiet.dung()
  const dat = (d: Partial<typeof nho>) => { nho = { ...xem, ...d }; datXem(nho) }
  const dau = congNgay(xem.ngay, 1 - thuCua(xem.ngay)), tuan = Array.from({ length: 7 }, (_, i) => congNgay(dau, i)), buoi = cacBuoi(ds, dau, tuan[6])
  const hoc = tuanHoc(tuan[0], ky) ?? tuanHoc(tuan[6], ky), gon = (n: string) => n.slice(5).split('-').map(Number).reverse().join('/')
  return (
    <div class="trang l-trang">
      <header class="doi"><h1>Lịch</h1><a class="nut-chu" href="#/calendar/new">Thêm buổi</a></header>
      <div class="u-nhom" role="group" aria-label="Kiểu xem">{([['tuan', 'Tuần'], ['ngay', 'Ngày']] as const).map(([k, chu]) => <button key={k} type="button" aria-pressed={xem.che === k} onClick={() => dat({ che: k })}>{chu}</button>)}</div>
      <div class="doi l-tuan">
        <button type="button" class="u-icon" aria-label="Tuần trước" onClick={() => dat({ ngay: congNgay(xem.ngay, -7) })}><Hinh ten="trai" /></button>
        <button type="button" class="nut-chu" aria-label="Về hôm nay" onClick={() => dat({ ngay: nay })}>{[`${gon(dau)} đến ${gon(tuan[6])}`, hoc && (hoc.nghi ? `Tuần ${hoc.tuan}, nghỉ` : `Tuần ${hoc.tuan}`)].filter(Boolean).join(', ')}</button>
        <button type="button" class="u-icon" aria-label="Tuần sau" onClick={() => dat({ ngay: congNgay(xem.ngay, 7) })}><Hinh ten="phai" /></button>
      </div>
      <div class="l-ngay">{tuan.map((n, i) => <button key={n} type="button" aria-label={chuNgay(n)} aria-current={n === nay ? 'date' : undefined} aria-pressed={xem.che === 'ngay' && n === xem.ngay} onClick={() => dat({ che: 'ngay', ngay: n })}>{THU[i]}<span>{Number(n.slice(8))}</span></button>)}</div>
      {xem.che === 'ngay' ? <Luoi ngay={[xem.ngay]} ds={buoi.filter((b) => b.ngay === xem.ngay)} />
        : rong ? <Luoi ngay={tuan} ds={buoi} />
        : <div class="muc l-ds">
          {tuan.filter((n) => buoi.some((b) => b.ngay === n)).map((n) => <section key={n} class="muc"><h2>{chuNgay(n)}</h2>
            {buoi.filter((b) => b.ngay === n).map((b) => <a key={b.id + b.goc} class="dong l-hang" href={duongBuoi(b)}><span class="l-gio">{b.gio}<span class="phu">{b.den}</span></span><Cham id={b.nhan} /><span class="gian">{b.ten}{phuBuoi(b) && <span class="phu">{phuBuoi(b)}</span>}</span></a>)}</section>)}
          {!buoi.length && <p class="trong">Tuần này trống</p>}
        </div>}
      <a class="dong" href="#/calendar/terms">Học kỳ và môn</a>
    </div>
  )
}
