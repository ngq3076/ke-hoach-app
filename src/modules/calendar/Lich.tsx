// Bảng lịch gọn ở trên, chi tiết đủ thông tin ở dưới. Bấm một ngày thì chỉ hiện ngày đó.
import { useRef, useState } from 'preact/hooks'
import { useSua } from '../../core/capture/GhiNhanh.tsx'
import { type Buoi, cacBuoi, laHoc, tuanHoc } from '../../core/data/buoi.ts'
import { hocKy, mon, nhan, tiet } from '../../core/data/lich-hoc.ts'
import { type Muc, useMuc } from '../../core/data/muc.ts'
import { chuNgay, congNgay, ngayCua, thuCua } from '../../core/data/ngay.ts'
import { Cham } from '../../core/ui/DayChon.tsx'
import { Hinh } from '../../core/ui/Hinh.tsx'

export type Loc = 'hoc' | 'rieng' | 'ca'
export type Cai = Muc & { ngay: string; goc?: string; hinh?: string }
const THU = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], VAI = { chinh: 'đứng chính', tro: 'trợ giảng' }
const LOC: [Loc, string][] = [['ca', 'Cả hai'], ['hoc', 'Lịch học'], ['rieng', 'Cá nhân']], KHOA_LOC = 'lich-loc', THANG_TOI_DA = 3
export const phuBuoi = (b: Muc) => [b.phong, b.vai && VAI[b.vai]].filter(Boolean).join(', ')
export const chuTiet = (b: Muc) => b.tiet && (b.tiet[0] === b.tiet[1] ? `Tiết ${b.tiet[0]}` : `Tiết ${b.tiet[0]} đến ${b.tiet[1]}`)

/** Buổi, việc và mốc có ngày trong khoảng, theo bộ lọc, xếp theo giờ. */
export function locLich(ds: Muc[], tu: string, den: string, loc: Loc): Cai[] {
  const buoi = cacBuoi(ds, tu, den).filter((b) => loc === 'ca' || laHoc(b) === (loc === 'hoc'))
  const viec = loc === 'hoc' ? [] : ds.filter((m): m is Cai => (m.loai === 'task' || m.loai === 'milestone') && !!m.ngay && m.ngay >= tu && m.ngay <= den)
  return [...buoi, ...viec].sort((a, b) => `${a.ngay} ${a.gio ?? ''}`.localeCompare(`${b.ngay} ${b.gio ?? ''}`))
}
/** Chữ trên bảng: lịch học là tiết và phòng, còn lại là tên. */
export const chuThe = (c: Cai): string[] => (laHoc(c) ? [c.tiet ? `T${c.tiet[0]}-${c.tiet[1]}` : (c.gio ?? c.ten), c.phong || c.hinh || ''].filter(Boolean) : [c.ten])

const docLoc = (): Loc => { const l = localStorage.getItem(KHOA_LOC); return LOC.find(([k]) => k === l)?.[0] ?? 'ca' }
const dauThang = (n: string) => `${n.slice(0, 7)}-01`
const doiThang = (n: string, so: number) => { const [y, m] = n.split('-').map(Number); return ngayCua(new Date(y, m - 1 + so, 1)) }
const gon = (n: string) => n.slice(5).split('-').map(Number).reverse().join('/')
let nho = { che: 'tuan' as 'tuan' | 'thang', ngay: '', chon: '' } // quay lại từ một buổi thì vẫn đúng chỗ đang xem

export const Lich = () => {
  const nay = ngayCua(Date.now()), [xem, datXem] = useState(() => ({ ...nho, ngay: nho.ngay || nay })), [loc, datLoc] = useState(docLoc), ds = useMuc(), ky = hocKy.dung(), { mo, khung } = useSua(), duoi = useRef<HTMLDivElement>(null)
  mon.dung(); tiet.dung()
  const mau = new Map(nhan.dung().map((n) => [n.id, n.mau]))
  const dat = (d: Partial<typeof nho>) => { nho = { ...xem, ...d }; datXem(nho) }
  const thang = xem.che === 'thang', dau1 = thang ? dauThang(xem.ngay) : xem.ngay, cuoi1 = thang ? congNgay(doiThang(xem.ngay, 1), -1) : xem.ngay
  const dau = congNgay(dau1, 1 - thuCua(dau1)), cuoi = congNgay(cuoi1, 7 - thuCua(cuoi1)), o: string[] = []
  for (let n = dau; n <= cuoi; n = congNgay(n, 1)) o.push(n)
  const cai = locLich(ds, dau, cuoi, loc), hoc = thang ? undefined : (tuanHoc(dau, ky) ?? tuanHoc(cuoi, ky)), trong = (n: string) => !thang || n.slice(0, 7) === xem.ngay.slice(0, 7)
  const hien = xem.chon ? [xem.chon] : o.filter((n) => trong(n) && cai.some((c) => c.ngay === n))
  const di = (so: number) => dat({ ngay: thang ? doiThang(xem.ngay, so) : congNgay(xem.ngay, so * 7), chon: '' })
  const chon = (n: string) => { dat({ chon: n === xem.chon ? '' : n }); if (n !== xem.chon) requestAnimationFrame(() => duoi.current?.scrollIntoView({ block: 'nearest' })) }
  const Dong = ({ c }: { c: Cai }) => {
    const ruot = <><span class="l-gio">{c.gio ?? 'Cả ngày'}<span class="phu">{c.den}</span></span><Cham id={c.nhan} />
      <span class="gian"><span class={c.xong ? 'xong' : ''}>{c.ten}</span>{[[chuTiet(c), phuBuoi(c)].filter(Boolean).join(', '), c.than].map((t, i) => t && <span key={i} class="phu l-than">{t}</span>)}</span>{c.hinh && <span class="l-hinh">{c.hinh}</span>}</>
    if (c.loai === 'task') return <button type="button" class="dong l-hang" onClick={() => mo(c.id)}>{ruot}</button>
    return <a class="dong l-hang" href={c.loai === 'milestone' ? `#/plan/${c.id}` : `#/calendar/buoi/${c.id}/${(c as Buoi).goc}`}>{ruot}</a>
  }
  return (
    <div class="trang l-trang">
      <header class="doi l-dau"><h1>Lịch</h1><a class="nut-chu" href="#/calendar/class/new">Thêm lịch học</a><a class="nut-chu" href={`#/calendar/new${xem.chon && `/${xem.chon}`}`}>Thêm sự kiện</a></header>
      <div class="u-nhom" role="group" aria-label="Loại lịch">{LOC.map(([k, chu]) => <button key={k} type="button" aria-pressed={loc === k} onClick={() => { localStorage.setItem(KHOA_LOC, k); datLoc(k) }}>{chu}</button>)}</div>
      <div class="doi l-tuan">
        <button type="button" class="u-icon" aria-label={thang ? 'Tháng trước' : 'Tuần trước'} onClick={() => di(-1)}><Hinh ten="trai" /></button>
        <button type="button" class="nut-chu l-ten" aria-label="Về hôm nay" onClick={() => dat({ ngay: nay, chon: '' })}>{thang ? `Tháng ${Number(xem.ngay.slice(5, 7))}/${xem.ngay.slice(0, 4)}` : `${gon(dau)} đến ${gon(cuoi)}`}{hoc && <span class="phu">{hoc.nghi ? `Tuần ${hoc.tuan}, nghỉ` : `Tuần ${hoc.tuan}`}</span>}</button>
        <button type="button" class="u-icon" aria-label={thang ? 'Tháng sau' : 'Tuần sau'} onClick={() => di(1)}><Hinh ten="phai" /></button>
        <div class="u-nhom l-che" role="group" aria-label="Kiểu xem">{([['tuan', 'Tuần'], ['thang', 'Tháng']] as const).map(([k, chu]) => <button key={k} type="button" aria-pressed={xem.che === k} onClick={() => dat({ che: k, ngay: xem.chon || xem.ngay })}>{chu}</button>)}</div>
      </div>
      <div class={`l-bang ${thang ? 'l-thang' : ''}`}>
        {THU.map((t) => <span key={t} class="l-thu">{t}</span>)}
        {o.map((n) => { const co = cai.filter((c) => c.ngay === n), vua = thang && co.length > THANG_TOI_DA ? co.slice(0, THANG_TOI_DA - 1) : co
          return <button key={n} type="button" class={`l-o-ngay ${trong(n) ? '' : 'l-ngoai'}`} aria-label={`${chuNgay(n)}${co.length ? `, ${co.length} mục` : ''}`} aria-current={n === nay ? 'date' : undefined} aria-pressed={n === xem.chon} onClick={() => chon(n)}>
            <span class="l-so">{Number(n.slice(8))}</span>
            {vua.map((c, i) => <span key={i} class={`l-the l-m${c.nhan ? (mau.get(c.nhan) ?? '') : ''} ${c.xong ? 'xong' : ''} ${laHoc(c) ? '' : 'l-viec'}`}>{chuThe(c).map((t, j) => <span key={j}>{t}</span>)}</span>)}
            {co.length > vua.length && <span class="l-con">+{co.length - vua.length}</span>}
          </button> })}
      </div>
      <div class="muc l-ds" ref={duoi}>
        {hien.map((n) => <section key={n} class="muc"><h2>{chuNgay(n)}</h2>
          {cai.filter((c) => c.ngay === n).map((c) => <Dong key={c.id + (c.goc ?? '')} c={c} />)}
          {!cai.some((c) => c.ngay === n) && <p class="trong">Trống</p>}</section>)}
        {!hien.length && <p class="trong">{thang ? 'Tháng này trống' : 'Tuần này trống'}</p>}
      </div>
      <a class="dong" href="#/calendar/terms">Học kỳ và môn</a>
      {khung}
    </div>
  )
}
