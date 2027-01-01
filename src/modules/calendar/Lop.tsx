// Thêm, sửa lịch học nhập tay: theo tiết hoặc giờ, từ ngày đến ngày, nhãn tự ghi, không cần học kỳ.
import { useEffect, useState } from 'preact/hooks'
import { ONhac } from '../../core/capture/ONhac.tsx'
import { type Dot, type Lop, ngayDung } from '../../core/data/buoi.ts'
import { tiet } from '../../core/data/lich-hoc.ts'
import { layMuc, sua, them, timMuc } from '../../core/data/muc.ts'
import { ngayCua } from '../../core/data/ngay.ts'
import { ChonNhan, DayChon } from '../../core/ui/DayChon.tsx'
import { Hinh } from '../../core/ui/Hinh.tsx'
import { luiVe, TrangCon } from '../../core/ui/TrangCon.tsx'
import { THU } from './HocKy.tsx'

const ChonHinh = ({ ten, chon, doi }: { ten: string; chon: string; doi: (h: string) => void }) => {
  const ds = [...new Set(['Trực tiếp', 'Trực tuyến', ...layMuc().flatMap((m) => (m.lop ? [m.lop.hinh, ...m.lop.dot.map((d) => d.hinh)] : [])), chon])].filter(Boolean)
  return <DayChon ten={ten} ds={ds.map((h) => ({ id: h, ten: h }))} chon={chon || null} doi={(h) => doi(h ?? '')} them={(h) => h} />
}
export const SoanLop = ({ id }: { id?: string }) => {
  const cu = id ? timMuc(id) : undefined, soTiet = tiet.dung(), [loi, datLoi] = useState('')
  const [f, dat] = useState(() => ({ ten: cu?.ten ?? '', phong: cu?.phong ?? '', than: cu?.than ?? '', nhan: cu ? cu.nhan : 'hoc', nhac: cu?.nhac ?? [30], theoTiet: cu ? !!cu.tiet : true, tiet: cu?.tiet ?? ([1, 3] as [number, number]), gio: cu?.gio ?? '', den: cu?.den ?? '', lop: cu?.lop ?? ({ thu: 1, tu: null, den: null, hinh: 'Trực tiếp', dot: [] } as Lop) }))
  useEffect(() => datLoi(''), [f])
  const doi = (d: Partial<typeof f>) => dat({ ...f, ...d }), doiLop = (d: Partial<Lop>) => doi({ lop: { ...f.lop, ...d } }), doiDot = (i: number, d: Partial<Dot>) => doiLop({ dot: f.lop.dot.map((x, j) => (j === i ? { ...x, ...d } : x)) })
  const luu = () => {
    const { lop } = f
    if (!f.ten.trim()) return datLoi('Chưa có tên môn')
    if (f.theoTiet ? f.tiet[1] < f.tiet[0] : f.den && f.den <= f.gio) return datLoi(f.theoTiet ? 'Tiết cuối phải sau tiết đầu' : 'Giờ kết thúc phải sau giờ bắt đầu')
    if (!f.theoTiet && !f.gio) return datLoi('Chưa có giờ bắt đầu')
    if (lop.tu && lop.den && lop.den < lop.tu) return datLoi('Đến ngày phải sau từ ngày')
    const dau = ngayDung(lop.tu ?? ngayCua(Date.now()), lop.thu)
    if (lop.tu && lop.den && dau > lop.den) return datLoi(`Không có ${THU[lop.thu]} trong khoảng ngày này`)
    if (lop.dot.some((d) => !d.tu || !d.den || d.den < d.tu)) return datLoi('Giai đoạn chưa đúng ngày')
    const moi = { ten: f.ten.trim(), phong: f.phong.trim(), than: f.than.trim(), nhan: f.nhan, nhac: f.nhac, ngay: dau, tiet: f.theoTiet ? f.tiet : null,
      gio: f.theoTiet ? (soTiet[f.tiet[0] - 1]?.tu ?? null) : f.gio, den: f.theoTiet ? (soTiet[f.tiet[1] - 1]?.den ?? null) : f.den || null, lop: { ...lop, dot: lop.dot.map((d) => ({ ...d, phong: d.phong.trim() })) } }
    if (cu) sua(cu.id, { ...moi, ...(cu.lop?.thu !== lop.thu && { ngoai: {} }) }) // đổi thứ thì ngoại lệ cũ không còn nghĩa
    else them([{ ...moi, loai: 'event', xong: false, buoc: '' }])
    if (cu && cu.lop?.thu !== lop.thu) location.hash = '#/calendar'; else luiVe('#/calendar')
  }
  const oTiet = (i: 0 | 1) => <label class="o">{i ? 'Đến tiết' : 'Từ tiết'}<select value={f.tiet[i]} onChange={(e) => { const n = Number(e.currentTarget.value); doi({ tiet: i ? [f.tiet[0], n] : [n, Math.max(n, f.tiet[1])] }) }}>{soTiet.map((_, k) => <option key={k} value={k + 1}>{`Tiết ${k + 1}`}</option>)}</select></label>
  return (
    <TrangCon ten={cu ? 'Sửa lịch học' : 'Thêm lịch học'} cha="#/calendar">
      <label class="o">Tên môn<input type="text" autocomplete="off" value={f.ten} onInput={(e) => doi({ ten: e.currentTarget.value })} /></label>
      <div class="u-nhom" role="group" aria-label="Xếp theo">{([[true, 'Theo tiết'], [false, 'Theo giờ']] as const).map(([k, chu]) => <button key={chu} type="button" aria-pressed={f.theoTiet === k} onClick={() => doi({ theoTiet: k })}>{chu}</button>)}</div>
      <div class="hang-o"><label class="o">Thứ<select value={f.lop.thu} onChange={(e) => doiLop({ thu: Number(e.currentTarget.value) })}>{THU.slice(1).map((t, k) => <option key={t} value={k + 1}>{t}</option>)}</select></label>
        {f.theoTiet ? <>{oTiet(0)}{oTiet(1)}</> : <><label class="o">Bắt đầu<input type="time" value={f.gio} onInput={(e) => doi({ gio: e.currentTarget.value })} /></label><label class="o">Kết thúc<input type="time" value={f.den} onInput={(e) => doi({ den: e.currentTarget.value })} /></label></>}</div>
      <div class="hang-o"><label class="o">Từ ngày<input type="date" value={f.lop.tu ?? ''} onInput={(e) => doiLop({ tu: e.currentTarget.value || null })} /></label><label class="o">Đến ngày<input type="date" value={f.lop.den ?? ''} onInput={(e) => doiLop({ den: e.currentTarget.value || null })} /></label></div>
      <label class="o">Phòng<input type="text" autocomplete="off" value={f.phong} onInput={(e) => doi({ phong: e.currentTarget.value })} /></label>
      <ChonHinh ten="Hình thức" chon={f.lop.hinh} doi={(hinh) => doiLop({ hinh })} />
      <section class="muc l-dot"><h2>Giai đoạn khác</h2>
        {f.lop.dot.map((d, i) => <div key={i} class="l-giai">
          <div class="l-buoi"><input class="u-o" type="date" aria-label={`Giai đoạn ${i + 1} từ ngày`} value={d.tu} onInput={(e) => doiDot(i, { tu: e.currentTarget.value })} /><input class="u-o" type="date" aria-label={`Giai đoạn ${i + 1} đến ngày`} value={d.den} onInput={(e) => doiDot(i, { den: e.currentTarget.value })} /><button type="button" class="u-icon" aria-label={`Bỏ giai đoạn ${i + 1}`} onClick={() => doiLop({ dot: f.lop.dot.filter((_, j) => j !== i) })}><Hinh ten="bo" /></button></div>
          <ChonHinh ten={`Hình thức giai đoạn ${i + 1}`} chon={d.hinh} doi={(hinh) => doiDot(i, { hinh })} />
          <label class="o">Phòng<input type="text" autocomplete="off" value={d.phong} onInput={(e) => doiDot(i, { phong: e.currentTarget.value })} /></label></div>)}
        <button type="button" class="nut-chu" onClick={() => doiLop({ dot: [...f.lop.dot, { tu: '', den: '', hinh: 'Trực tuyến', phong: '' }] })}>Thêm giai đoạn</button></section>
      <ChonNhan chon={f.nhan} doi={(nhan) => doi({ nhan })} />
      <label class="o">Ghi chú<textarea class="l-o" rows={3} value={f.than} onInput={(e) => doi({ than: e.currentTarget.value })} /></label>
      <ONhac nhac={f.nhac} doi={(nhac) => doi({ nhac })} />
      {loi && <p role="alert" class="loi">{loi}</p>}
      <button type="button" class="nut" onClick={luu}>Lưu</button>
    </TrangCon>
  )
}
