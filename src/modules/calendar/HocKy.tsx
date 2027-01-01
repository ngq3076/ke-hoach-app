// Học kỳ, môn và bảng giờ tiết. Mỗi buổi học của môn là một dòng lịch, giờ lấy theo tiết, ngày theo học kỳ.
import { useState } from 'preact/hooks'
import { ONhac } from '../../core/capture/ONhac.tsx'
import { Bao } from '../../core/capture/Tam.tsx'
import { type HocKy, hocKy, mon, tiet } from '../../core/data/lich-hoc.ts'
import { khoiPhuc, layMuc, type Muc, sua, them, useMuc, xoa } from '../../core/data/muc.ts'
import { chuNgay, congNgay, thuCua } from '../../core/data/ngay.ts'
import { ChonNhan } from '../../core/ui/DayChon.tsx'
import { Hinh } from '../../core/ui/Hinh.tsx'
import { luiVe, TrangCon } from '../../core/ui/TrangCon.tsx'

export const THU = ['', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật']
const buoiCua = (idMon: string) => layMuc().filter((m) => m.mon === idMon && m.tiet)
const chuBuoi = (m: Muc) => `${THU[thuCua(m.ngay!)]}, tiết ${m.tiet![0]} đến ${m.tiet![1]}`

export const DanhSach = () => {
  const ds = hocKy.dung(), dsMon = mon.dung(), lop = useMuc().filter((m) => m.lop)
  return (
    <TrangCon ten="Học kỳ và môn" cha="#/calendar" phai={<a class="nut-chu" href="#/calendar/term/new">Thêm học kỳ</a>}>
      {lop.length > 0 && <section class="muc"><h2>Lịch học</h2>{lop.sort((a, b) => a.lop!.thu - b.lop!.thu || (a.gio ?? '').localeCompare(b.gio ?? '')).map((m) => <a key={m.id} class="dong" href={`#/calendar/edit/${m.id}`}><span class="gian">{m.ten}<span class="phu">{[THU[m.lop!.thu], m.tiet ? `tiết ${m.tiet[0]} đến ${m.tiet[1]}` : m.gio, m.phong].filter(Boolean).join(', ')}</span></span></a>)}</section>}
      {[...ds].sort((a, b) => b.dau.localeCompare(a.dau)).map((k) => <section key={k.id} class="muc">
        <a class="dong" href={`#/calendar/term/${k.id}`}><span class="gian"><strong>{k.ten}</strong><span class="phu">{`${chuNgay(k.dau)}, ${k.tuan} tuần`}</span></span></a>
        {dsMon.filter((m) => m.ky === k.id).map((m) => <a key={m.id} class="dong" href={`#/calendar/course/${m.id}`}><span class="gian">{m.ten}<span class="phu">{buoiCua(m.id).map(chuBuoi).join('; ') || 'Chưa có buổi'}</span></span></a>)}
        <a class="nut-chu" href={`#/calendar/course/new-${k.id}`}>Thêm môn</a></section>)}
      {!ds.length && !lop.length && <p class="trong">Chưa có học kỳ</p>}
      <a class="dong" href="#/calendar/periods">Giờ từng tiết</a>
    </TrangCon>
  )
}

export const SuaKy = ({ id }: { id: string }) => {
  const cu = hocKy.tim(id), [f, dat] = useState<HocKy>(() => cu ?? { ten: '', dau: '', tuan: 15, nghi: [] }), [loi, datLoi] = useState(''), [xoaRoi, datXoa] = useState<(() => void) | null>(null)
  const doi = (d: Partial<HocKy>) => { datLoi(''); dat({ ...f, ...d }) }, doiNghi = (i: number, d: Partial<HocKy['nghi'][number]>) => doi({ nghi: f.nghi.map((n, j) => (j === i ? { ...n, ...d } : n)) })
  const luu = () => {
    if (!f.ten.trim()) return datLoi('Chưa có tên')
    if (!f.dau) return datLoi('Chưa có ngày đầu tuần 1')
    if (f.nghi.some((n) => !n.tu || !n.den || n.den < n.tu)) return datLoi('Khoảng nghỉ chưa đúng ngày')
    const moi = { ten: f.ten.trim(), dau: congNgay(f.dau, 1 - thuCua(f.dau)), tuan: f.tuan, nghi: f.nghi }
    if (cu) hocKy.sua(id, moi); else hocKy.them(moi)
    luiVe('#/calendar/terms')
  }
  if (xoaRoi) return <TrangCon ten="Học kỳ" cha="#/calendar/terms"><p class="trong">Đã xóa học kỳ</p><Bao chu="Đã xóa học kỳ" hoanTac={() => { xoaRoi(); datXoa(null) }} het={() => luiVe('#/calendar/terms')} /></TrangCon>
  return (
    <TrangCon ten={cu ? 'Sửa học kỳ' : 'Thêm học kỳ'} cha="#/calendar/terms">
      <label class="o">Tên<input type="text" autocomplete="off" placeholder="Học kỳ 2" value={f.ten} onInput={(e) => doi({ ten: e.currentTarget.value })} /></label>
      <div class="hang-o"><label class="o">Thứ Hai của tuần 1<input type="date" value={f.dau} onInput={(e) => doi({ dau: e.currentTarget.value })} /></label>
        <label class="o">Số tuần<input type="number" min="1" max="60" inputMode="numeric" value={f.tuan} onChange={(e) => doi({ tuan: Math.min(60, Math.max(1, Math.round(Number(e.currentTarget.value) || 1))) })} /></label></div>
      <section class="muc"><h2>Tuần nghỉ</h2>
        {f.nghi.map((n, i) => <div key={i} class="l-buoi"><input class="u-o" type="date" aria-label={`Nghỉ từ ngày, khoảng ${i + 1}`} value={n.tu} onInput={(e) => doiNghi(i, { tu: e.currentTarget.value })} /><input class="u-o" type="date" aria-label={`Nghỉ đến ngày, khoảng ${i + 1}`} value={n.den} onInput={(e) => doiNghi(i, { den: e.currentTarget.value })} /><button type="button" class="u-icon" aria-label={`Bỏ khoảng nghỉ ${i + 1}`} onClick={() => doi({ nghi: f.nghi.filter((_, j) => j !== i) })}><Hinh ten="bo" /></button></div>)}
        <button type="button" class="nut-chu" onClick={() => doi({ nghi: [...f.nghi, { tu: '', den: '' }] })}>Thêm khoảng nghỉ</button></section>
      {loi && <p role="alert" class="loi">{loi}</p>}
      <button type="button" class="nut" onClick={luu}>Lưu</button>
      {cu && <button type="button" class="nut-xoa" onClick={() => { const lui = hocKy.xoa(id); datXoa(() => lui) }}>Xóa học kỳ</button>}
    </TrangCon>
  )
}

interface OBuoi { id?: string; thu: number; tiet: [number, number]; phong: string }
export const SuaMon = ({ id }: { id: string }) => {
  const cu = mon.tim(id), idKy = cu?.ky ?? id.replace(/^new-/, ''), ky = hocKy.tim(idKy), soTiet = tiet.dung(), co = cu ? buoiCua(id) : []
  const [f, dat] = useState(() => ({ ten: cu?.ten ?? '', nhan: cu ? cu.nhan : 'hoc', phong: cu?.phong ?? '', gv: cu?.gv ?? '', nhac: co[0]?.nhac ?? [30] })), [loi, datLoi] = useState(''), [xoaRoi, datXoa] = useState<(() => void) | null>(null)
  const [buoi, datBuoi] = useState<OBuoi[]>(() => (cu ? co.map((m) => ({ id: m.id, thu: thuCua(m.ngay!), tiet: m.tiet!, phong: m.phong })) : [{ thu: 1, tiet: [1, 3], phong: '' }]))
  if (!ky) return <TrangCon ten="Môn" cha="#/calendar/terms"><p class="trong">Học kỳ không còn</p></TrangCon>
  if (xoaRoi) return <TrangCon ten="Môn" cha="#/calendar/terms"><p class="trong">Đã xóa môn</p><Bao chu="Đã xóa môn" hoanTac={() => { xoaRoi(); datXoa(null) }} het={() => luiVe('#/calendar/terms')} /></TrangCon>
  const doi = (d: Partial<typeof f>) => { datLoi(''); dat({ ...f, ...d }) }, doiBuoi = (i: number, d: Partial<OBuoi>) => { datLoi(''); datBuoi(buoi.map((b, j) => (j === i ? { ...b, ...d } : b))) }
  const luu = () => {
    if (!f.ten.trim()) return datLoi('Chưa có tên')
    if (buoi.some((b) => b.tiet[1] < b.tiet[0])) return datLoi('Tiết cuối phải sau tiết đầu')
    const { nhac, ...con } = f, noi = { ...con, ten: f.ten.trim(), ky: idKy }, chinh = cu ? (mon.sua(id, noi), id) : mon.them(noi).id
    const bo = co.filter((m) => !buoi.some((b) => b.id === m.id)).map((m) => m.id)
    if (bo.length) xoa(bo)
    const dong = (b: OBuoi) => ({ ten: noi.ten, nhan: f.nhan, phong: b.phong.trim(), nhac, tiet: b.tiet, mon: chinh, ngay: congNgay(ky.dau, b.thu - 1), gio: soTiet[b.tiet[0] - 1]?.tu ?? null, den: soTiet[b.tiet[1] - 1]?.den ?? null })
    for (const b of buoi) if (b.id) { const m = co.find((x) => x.id === b.id)!; sua(b.id, { ...dong(b), ...(thuCua(m.ngay!) !== b.thu && { ngoai: {} }) }) }
    them(buoi.filter((b) => !b.id).map((b) => ({ ...dong(b), loai: 'event', xong: false, buoc: '' })))
    luiVe('#/calendar/terms')
  }
  const xoaMon = () => { const lui = mon.xoa(id), ids = layMuc().filter((m) => m.mon === id && m.loai === 'event').map((m) => m.id); if (ids.length) xoa(ids); datXoa(() => () => { lui(); if (ids.length) khoiPhuc(ids[0]) }) }
  const oTiet = (b: OBuoi, i: number, dau: 0 | 1) => <select class="u-o" aria-label={dau ? 'Đến tiết' : 'Từ tiết'} value={b.tiet[dau]} onChange={(e) => { const n = Number(e.currentTarget.value); doiBuoi(i, { tiet: dau ? [b.tiet[0], n] : [n, Math.max(n, b.tiet[1])] }) }}>{soTiet.map((_, k) => <option key={k} value={k + 1}>{`Tiết ${k + 1}`}</option>)}</select>
  return (
    <TrangCon ten={cu ? 'Sửa môn' : 'Thêm môn'} cha="#/calendar/terms">
      <label class="o">Tên<input type="text" autocomplete="off" value={f.ten} onInput={(e) => doi({ ten: e.currentTarget.value })} /></label>
      <ChonNhan chon={f.nhan} doi={(nhan) => doi({ nhan })} />
      <div class="hang-o"><label class="o">Phòng<input type="text" autocomplete="off" value={f.phong} onInput={(e) => doi({ phong: e.currentTarget.value })} /></label><label class="o">Giảng viên<input type="text" autocomplete="off" value={f.gv} onInput={(e) => doi({ gv: e.currentTarget.value })} /></label></div>
      <section class="muc"><h2>Buổi trong tuần</h2>
        {buoi.map((b, i) => <div key={b.id ?? `m${i}`} class="l-buoi"><select class="u-o l-thu" aria-label="Thứ" value={b.thu} onChange={(e) => doiBuoi(i, { thu: Number(e.currentTarget.value) })}>{THU.slice(1).map((t, k) => <option key={t} value={k + 1}>{t}</option>)}</select>{oTiet(b, i, 0)}{oTiet(b, i, 1)}<button type="button" class="u-icon" aria-label={`Bỏ buổi ${i + 1}`} onClick={() => datBuoi(buoi.filter((_, j) => j !== i))}><Hinh ten="bo" /></button></div>)}
        <button type="button" class="nut-chu" onClick={() => datBuoi([...buoi, { thu: 1, tiet: [1, 3], phong: '' }])}>Thêm buổi</button></section>
      <ONhac nhac={f.nhac} doi={(nhac) => doi({ nhac })} />
      {loi && <p role="alert" class="loi">{loi}</p>}
      <button type="button" class="nut" onClick={luu}>Lưu</button>
      {cu && <button type="button" class="nut-xoa" onClick={xoaMon}>Xóa môn</button>}
    </TrangCon>
  )
}

export const GioTiet = () => {
  const ds = tiet.dung()
  return (
    <TrangCon ten="Giờ từng tiết" cha="#/calendar/terms">
      <div class="muc">{ds.map((t, i) => <div key={t.id} class="l-buoi"><span class="l-gio">{`Tiết ${i + 1}`}</span>
        <input class="u-o" type="time" aria-label={`Tiết ${i + 1} bắt đầu`} value={t.tu} onChange={(e) => e.currentTarget.value && tiet.sua(t.id, { tu: e.currentTarget.value })} /><input class="u-o" type="time" aria-label={`Tiết ${i + 1} kết thúc`} value={t.den} onChange={(e) => e.currentTarget.value && tiet.sua(t.id, { den: e.currentTarget.value })} /></div>)}</div>
      <div class="doi"><button type="button" class="nut-chu" onClick={() => tiet.them({ thuTu: (ds.at(-1)?.thuTu ?? 0) + 1, tu: ds.at(-1)?.den ?? '07:00', den: ds.at(-1)?.den ?? '07:50' })}>Thêm tiết</button>{ds.length > 1 && <button type="button" class="nut-xoa" onClick={() => tiet.xoa(ds.at(-1)!.id)}>Bỏ tiết cuối</button>}</div>
    </TrangCon>
  )
}
