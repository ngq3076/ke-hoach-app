// Chi tiết một buổi, và form thêm, sửa buổi.
import { useEffect, useState } from 'preact/hooks'
import { chuNhac } from '../../core/capture/chu.ts'
import { ONhac } from '../../core/capture/ONhac.tsx'
import { Bao } from '../../core/capture/Tam.tsx'
import { cacBuoi, laChuoi, type Lap, type NgoaiLe } from '../../core/data/buoi.ts'
import { mon } from '../../core/data/lich-hoc.ts'
import { khoiPhuc, type Muc, PHU, sua, them, timMuc, useMuc, xoa } from '../../core/data/muc.ts'
import { chuNgay, congNgay, ngayCua } from '../../core/data/ngay.ts'
import { ChonNhan } from '../../core/ui/DayChon.tsx'
import { luiVe, TrangCon } from '../../core/ui/TrangCon.tsx'
import { phuBuoi } from './Lich.tsx'

const LAP = { tuan: 'Hằng tuần', thang: 'Hằng tháng', nam: 'Hằng năm' }
/** Buổi có thể đã dời xa ngày gốc, nên tìm theo ngày đang có. */
const timBuoi = (m: Muc | undefined, goc: string) => { const n = m?.ngoai[goc]?.ngay ?? goc; return m && cacBuoi([m], n, n).find((b) => b.goc === goc) }
const boNgoai = (m: Muc, goc: string) => { const { [goc]: _, ...con } = m.ngoai; return con }

export const ChiTiet = ({ id, goc }: { id: string; goc: string }) => {
  useMuc()
  const [bao, datBao] = useState<{ chu: string; lui: () => void } | null>(null), m = timMuc(id), b = m && !m.deleted_at ? timBuoi(m, goc) : undefined, cuaMon = mon.dung().find((x) => x.id === m?.mon)
  const khungBao = bao && <Bao chu={bao.chu} hoanTac={bao.lui} het={() => datBao(null)} />
  if (!m || !b) return <TrangCon ten={m?.ten ?? 'Buổi'} cha="#/calendar"><p class="trong">{m && !m.deleted_at ? `Nghỉ ${chuNgay(goc)}` : 'Buổi đã xóa'}</p>{khungBao}</TrangCon>
  const chuoi = laChuoi(m), xoaHet = () => { xoa(id); datBao({ chu: chuoi ? 'Đã xóa cả chuỗi' : 'Đã xóa', lui: () => khoiPhuc(id) }) }
  return (
    <TrangCon ten={m.ten} cha="#/calendar">
      <dl class="l-tt"><dt>Ngày</dt><dd>{chuNgay(b.ngay)}</dd><dt>Giờ</dt><dd>{b.den ? `${b.gio} đến ${b.den}` : b.gio}</dd>
        {phuBuoi(b) && <><dt>Phòng</dt><dd>{phuBuoi(b)}</dd></>}{cuaMon?.gv && <><dt>Giảng viên</dt><dd>{cuaMon.gv}</dd></>}
        {m.lap && <><dt>Lặp</dt><dd>{LAP[m.lap.kieu]}{m.lap.den && `, đến ${chuNgay(m.lap.den)}`}</dd></>}
        <dt>Nhắc</dt><dd>{chuNhac(m.nhac) || 'Không'}</dd></dl>
      {chuoi && <section class="muc"><h2>Buổi này</h2>
        <a class="dong" href={`#/calendar/edit/${id}/${goc}`}>Đổi ngày, giờ, phòng</a>
        <button type="button" class="dong" onClick={() => { const cu = m.ngoai; sua(id, { ngoai: { ...cu, [goc]: { nghi: true } } }); datBao({ chu: 'Đã cho nghỉ buổi này', lui: () => sua(id, { ngoai: cu }) }) }}>Nghỉ buổi này</button>
        <a class="dong" href={`#/calendar/makeup/${id}/${goc}`}>Thêm buổi bù</a>
        {m.ngoai[goc] && <button type="button" class="dong" onClick={() => sua(id, { ngoai: boNgoai(m, goc) })}>Trả về như cả chuỗi</button>}</section>}
      <section class="muc">{chuoi && <h2>{m.tiet ? 'Cả môn' : 'Cả chuỗi'}</h2>}
        <div class="doi">{m.tiet ? <a class="nut-chu" href={`#/calendar/course/${m.mon}`}>Sửa môn</a> : <><a class="nut-chu" href={`#/calendar/edit/${id}`}>Sửa</a><button type="button" class="nut-xoa" onClick={xoaHet}>Xóa</button></>}</div></section>
      {khungBao}
    </TrangCon>
  )
}

const phut = (g: string) => { const [h, p] = g.split(':').map(Number); return h * 60 + p }
const gio = (p: number) => { const x = Math.min(1439, Math.max(0, p)); return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}` }
type Che = 'moi' | 'chuoi' | 'mot' | 'bu'
/** moi: thêm; chuoi: sửa cả; mot: đổi một buổi trong chuỗi; bu: thêm buổi bù từ một buổi. */
export const Soan = ({ che, id, goc = '' }: { che: Che; id?: string; goc?: string }) => {
  const cu = id ? timMuc(id) : undefined, b = che === 'mot' || che === 'bu' ? timBuoi(cu, goc) : undefined, n = b ?? cu
  const [f, dat] = useState(() => ({ ...PHU, ten: '', gio: '07:00' as string | null, den: '08:00' as string | null, nhac: [30], ...n, ngay: che === 'bu' ? '' : (n?.ngay ?? ngayCua(Date.now())) })), [loi, datLoi] = useState('')
  useEffect(() => datLoi(''), [f])
  if (id && !n) return <TrangCon ten="Buổi" cha="#/calendar"><p class="trong">Buổi không còn</p></TrangCon>
  const doi = (d: Partial<typeof f>) => dat({ ...f, ...d }), mot = che === 'mot'
  const luu = () => {
    if (!f.ten.trim()) return datLoi('Chưa có tên')
    if (!f.ngay) return datLoi('Chưa có ngày')
    if (!f.gio) return datLoi('Chưa có giờ')
    if (f.den && f.den <= f.gio) return datLoi('Giờ kết thúc phải sau giờ bắt đầu')
    if (f.lap?.den && f.lap.den < f.ngay) return datLoi('Ngày hết lặp phải sau ngày bắt đầu')
    if (mot) {
      const ngoai: NgoaiLe = { ngay: f.ngay, gio: f.gio, den: f.den, phong: f.phong.trim() }
      sua(id!, { ngoai: { ...cu!.ngoai, [goc]: ngoai } })
      return luiVe('#/calendar')
    }
    const { nhan, vai, lap, nhac } = f, noi = { ten: f.ten.trim(), ngay: f.ngay, gio: f.gio, den: f.den, nhac, nhan, vai: nhan === 'day' ? vai : null, phong: f.phong.trim() }
    if (che === 'chuoi') {
      const doiLich = cu!.ngay !== f.ngay || cu!.lap?.kieu !== lap?.kieu // ngày trong chuỗi đã khác thì ngoại lệ cũ không còn nghĩa
      sua(id!, { ...noi, lap, ...(doiLich && { ngoai: {} }) })
      return doiLich ? (location.hash = '#/calendar') : luiVe('#/calendar')
    }
    const moi = them([{ ...noi, loai: 'event', xong: false, buoc: '', lap: che === 'bu' ? null : lap, mon: che === 'bu' ? cu!.mon : null }])[0]
    location.replace(`#/calendar/buoi/${moi.id}/${moi.ngay}`)
  }
  return (
    <TrangCon ten={{ moi: 'Thêm buổi', chuoi: 'Sửa buổi', mot: `Đổi buổi ${goc && chuNgay(goc)}`, bu: 'Thêm buổi bù' }[che]} cha="#/calendar">
      {!mot && <label class="o">Tên<input type="text" autocomplete="off" value={f.ten} onInput={(e) => doi({ ten: e.currentTarget.value })} /></label>}
      {!mot && <ChonNhan chon={f.nhan} doi={(nhan) => doi({ nhan })} />}
      {!mot && f.nhan === 'day' && <div class="u-nhom" role="group" aria-label="Vai trong buổi dạy">{([['chinh', 'Đứng chính'], ['tro', 'Trợ giảng']] as const).map(([k, chu]) => <button key={k} type="button" aria-pressed={f.vai === k} onClick={() => doi({ vai: k })}>{chu}</button>)}</div>}
      <div class="hang-o"><label class="o">Ngày<input type="date" value={f.ngay ?? ''} onInput={(e) => doi({ ngay: e.currentTarget.value })} /></label>
        <label class="o">Bắt đầu<input type="time" value={f.gio ?? ''} onInput={(e) => { const g = e.currentTarget.value || null; doi({ gio: g, ...(g && f.gio && f.den && { den: gio(phut(g) + phut(f.den) - phut(f.gio)) }) }) }} /></label>
        <label class="o">Kết thúc<input type="time" value={f.den ?? ''} onInput={(e) => doi({ den: e.currentTarget.value || null })} /></label></div>
      <label class="o">Phòng<input type="text" autocomplete="off" value={f.phong} onInput={(e) => doi({ phong: e.currentTarget.value })} /></label>
      {(che === 'moi' || che === 'chuoi') && <div class="hang-o">
        <label class="o">Lặp lại<select value={f.lap?.kieu ?? ''} onChange={(e) => { const kieu = e.currentTarget.value as Lap['kieu'] | ''; doi({ lap: kieu ? { kieu, den: f.lap?.den ?? null } : null }) }}><option value="">Không lặp</option>{Object.entries(LAP).map(([k, chu]) => <option key={k} value={k}>{chu}</option>)}</select></label>
        {f.lap && <label class="o">Đến ngày<input type="date" min={f.ngay ?? congNgay(ngayCua(Date.now()), 1)} value={f.lap.den ?? ''} onInput={(e) => doi({ lap: { ...f.lap!, den: e.currentTarget.value || null } })} /></label>}</div>}
      {!mot && <ONhac nhac={f.nhac} doi={(nhac) => doi({ nhac })} />}
      {loi && <p role="alert" class="loi">{loi}</p>}
      <button type="button" class="nut" onClick={luu}>Lưu</button>
    </TrangCon>
  )
}
