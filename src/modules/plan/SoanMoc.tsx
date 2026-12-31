// Tạo, sửa một mốc cùng các bước. Mốc mới thì bước lấy từ mẫu; chọn thẳng ngày giờ cho một bước thì bước đó thôi đi theo mẫu.
import { useState } from 'preact/hooks'
import { cachNgay, chuNgay } from '../../core/data/ngay.ts'
import { type Cach, doiBuoc, lucBuoc } from '../../core/data/moc.ts'
import { coNhac, layMuc, sua, them, timMuc, xoa } from '../../core/data/muc.ts'
import { DayChon } from '../../core/ui/DayChon.tsx'
import { Hinh } from '../../core/ui/Hinh.tsx'
import { luiVe, TrangCon } from '../../core/ui/TrangCon.tsx'
import { type BuocMau, mau } from './mau.ts'
import { ChonMon } from '../../core/ui/ChonMon.tsx'

interface Buoc { id?: string; ten: string; ngay: string | null; gio: string | null; cach: Cach | null; xong: boolean }
const chuLuc = (b: Buoc) => (b.ngay ? [chuNgay(b.ngay).replace(/^(\S+ \S+), (\d+\/\d+)\/\d+$/, '$1, $2'), b.gio].filter(Boolean).join(', ') : 'Chưa có giờ')

export const SoanMoc = ({ id }: { id?: string }) => {
  const cu = id ? timMuc(id) : undefined, dsMau = mau.dung()
  const [m, dat] = useState({ ten: cu?.ten ?? '', ngay: cu?.ngay ?? null, gio: cu?.gio ?? null, mon: cu?.mon ?? null })
  const [chon, datChon] = useState<string | null>(null), [mo, datMo] = useState(-1), [loi, datLoi] = useState('')
  const [buoc, datBuoc] = useState<Buoc[]>(() => (cu ? layMuc().filter((x) => x.moc === cu.id && x.loai === 'task').map(({ id, ten, ngay, gio, cach, xong }) => ({ id, ten, ngay, gio, cach, xong })) : []))
  const doiMoc = (d: Partial<typeof m>) => {
    const moi = { ...m, ...d }
    datLoi(''); dat(moi)
    if ('ngay' in d || 'gio' in d) datBuoc(buoc.map((b) => (b.xong ? b : { ...b, ...doiBuoc(m, moi, b, Date.now()) })))
  }
  const doi = (i: number, d: Partial<Buoc>) => datBuoc(buoc.map((b, j) => (j === i ? { ...b, ...d } : b)))
  const tuMau = (idMau: string | null) => {
    datChon(idMau)
    // Bước đã xong hoặc đã lưu thì giữ, chỉ thay các bước vừa thêm từ mẫu trước.
    datBuoc([...buoc.filter((b) => b.id), ...(mau.tim(idMau)?.buoc ?? []).map(({ ten, ...cach }) => ({ ten, cach, xong: false, ...lucBuoc(m, cach, Date.now()) }))])
    datMo(-1)
  }
  /** Lưu các bước đang soạn thành mẫu mới; bước chọn thẳng ngày thì tính ra số ngày trước mốc. */
  const thanhMau = (ten: string) => mau.them({ ten, buoc: buoc.filter((b) => b.ten.trim()).map((b): BuocMau => {
    const so = b.ngay && m.ngay ? cachNgay(b.ngay, m.ngay) : 0
    return { ten: b.ten.trim(), ...(b.cach ?? { so: Math.abs(so), dv: 'ngày', sau: so < 0, luc: b.gio }) }
  }) }).id
  const luu = () => {
    if (!m.ten.trim()) return datLoi('Chưa có tên')
    if (!m.ngay) return datLoi('Chưa có ngày')
    if (buoc.some((b) => !b.ten.trim())) return datLoi('Có bước chưa đặt tên')
    const noi = { ten: m.ten.trim(), ngay: m.ngay, gio: m.gio, mon: m.mon }
    const chinh = cu?.id ?? them([{ ...noi, loai: 'milestone', den: null, nhac: m.gio ? [0] : [], xong: false, buoc: '' }])[0].id
    if (cu) sua(cu.id, { ...noi, nhac: !m.gio ? [] : cu.gio ? cu.nhac : [0] })
    const bo = cu ? layMuc().filter((x) => x.moc === cu.id && x.loai === 'task' && !buoc.some((b) => b.id === x.id)).map((x) => x.id) : []
    if (bo.length) xoa(bo)
    for (const b of buoc) if (b.id) { const { ngay, gio, cach } = b, x = timMuc(b.id)!; if (x.ten !== b.ten.trim() || x.ngay !== ngay || x.gio !== gio || x.cach !== cach) sua(b.id, { ten: b.ten.trim(), cach, ...(b.xong ? { ngay, gio } : coNhac({ ngay, gio })) }) }
    them(buoc.filter((b) => !b.id).map((b) => ({ loai: 'task', ten: b.ten.trim(), den: null, xong: false, buoc: '', moc: chinh, cach: b.cach, ...coNhac({ ngay: b.ngay, gio: b.gio }) })))
    if (cu) luiVe(`#/plan/${chinh}`); else location.replace(`#/plan/${chinh}`)
  }
  return (
    <TrangCon ten={cu ? 'Sửa mốc' : 'Tạo mốc'} cha="#/plan">
      <label class="o">Tên<input type="text" autocomplete="off" value={m.ten} onInput={(e) => doiMoc({ ten: e.currentTarget.value })} /></label>
      <div class="hang-o">
        <label class="o">Ngày<input type="date" value={m.ngay ?? ''} onInput={(e) => doiMoc({ ngay: e.currentTarget.value || null })} /></label>
        <label class="o">Giờ<input type="time" value={m.gio ?? ''} onInput={(e) => doiMoc({ gio: e.currentTarget.value || null })} /></label>
      </div>
      <ChonMon chon={m.mon} doi={(mon) => doiMoc({ mon })} />
      <DayChon ten="Mẫu" ds={dsMau} chon={chon} doi={tuMau} them={(ten) => { const co = buoc.some((b) => b.ten.trim()), moi = thanhMau(ten); if (!co) return moi; datChon(moi) }} />
      <section class="muc"><h2>Các bước</h2>
        {buoc.map((b, i) => (
          <div key={b.id ?? `m${i}`} class="p-buoc">
            <div class="doi"><input class="o-tran" type="text" autocomplete="off" aria-label={`Bước ${i + 1}`} placeholder="Tên bước" value={b.ten} onInput={(e) => { datLoi(''); doi(i, { ten: e.currentTarget.value }) }} />
              <button type="button" class={`nut-chu p-gio ${b.ngay ? '' : 'phu'}`} aria-expanded={mo === i} onClick={() => datMo(mo === i ? -1 : i)}>{chuLuc(b)}</button>
              <button type="button" class="u-icon" aria-label={`Bỏ bước ${b.ten}`} onClick={() => { datBuoc(buoc.filter((_, j) => j !== i)); datMo(-1) }}><Hinh ten="bo" /></button></div>
            {mo === i && <div class="p-mo">
              <input class="u-o" type="date" aria-label="Ngày" value={b.ngay ?? ''} onInput={(e) => doi(i, { ngay: e.currentTarget.value || null, cach: null })} />
              <input class="u-o" type="time" aria-label="Lúc" value={b.gio ?? ''} onInput={(e) => doi(i, { gio: e.currentTarget.value || null, cach: null })} /></div>}
          </div>))}
        <button type="button" class="nut-chu" onClick={() => { datBuoc([...buoc, { ten: '', ngay: m.ngay, gio: null, cach: null, xong: false }]); datMo(buoc.length) }}>Thêm bước</button>
      </section>
      {loi && <p role="alert" class="loi">{loi}</p>}
      <button type="button" class="nut" onClick={luu}>Lưu mốc</button>
    </TrangCon>
  )
}
