import { useEffect, useRef, useState } from 'preact/hooks'
import { Bao } from '../../core/capture/Tam.tsx'
import { mon } from '../../core/data/lich-hoc.ts'
import { khoiPhuc, type Muc, type NoiDung, sua, them, timMuc, useMuc, xoa } from '../../core/data/muc.ts'
import { chuNgay, ngayCua } from '../../core/data/ngay.ts'
import { tim } from '../../core/search/tim.ts'
import type { TrangProps } from '../../core/tien-ich.ts'
import { ChonMon } from '../../core/ui/ChonMon.tsx'
import { Cham, ChonNhan } from '../../core/ui/DayChon.tsx'
import { luiVe, TrangCon } from '../../core/ui/TrangCon.tsx'
import { yTuong } from './y-tuong.ts'
import './notes.css'

const MOI: NoiDung = { loai: 'note', ten: '', ngay: null, gio: null, den: null, nhac: [], xong: false, buoc: '' }
let loc = { q: '', nhan: null as string | null, mon: null as string | null } // giữ bộ lọc khi mở một ghi chú rồi quay lại
let vuaXoa: { ten: string; lui: () => void } | null = null

/** Ghi chú không đặt tiêu đề thì tiêu đề là dòng đầu, đừng hiện hai lần. */
const doanDau = (m: Muc) => (m.than.trim().startsWith(m.ten) ? m.than.trim().slice(m.ten.length) : m.than).trim()
const DanhSach = () => {
  const ds = useMuc(), [f, dat] = useState(loc), y = yTuong.dung(), [moi, datMoi] = useState(''), [bao, datBao] = useState(vuaXoa), dsMon = mon.dung()
  vuaXoa = null
  const doi = (d: Partial<typeof loc>) => { loc = { ...f, ...d }; dat(loc) }
  const ghi = ds.filter((m) => m.loai === 'note' && (!f.nhan || m.nhan === f.nhan) && (!f.mon || m.mon === f.mon))
  const ra = f.q.trim() ? tim(ghi, f.q) : ghi.sort((a, b) => b.edited_at.localeCompare(a.edited_at))
  const themY = () => { if (moi.trim()) yTuong.them({ ten: moi.trim() }); datMoi('') }
  return (
    <div class="trang n-trang">
      <section class="n-ds"><header class="doi"><h1>Ghi chú</h1><a class="nut-chu" href="#/notes/new">Viết</a></header>
        <input class="u-o" type="search" aria-label="Tìm trong ghi chú" placeholder="Tìm" value={f.q} onInput={(e) => doi({ q: e.currentTarget.value })} />
        <ChonNhan chon={f.nhan} doi={(nhan) => doi({ nhan })} />
        {dsMon.length > 0 && <ChonMon chon={f.mon} doi={(mon) => doi({ mon })} />}
        <div class="muc">
          {ra.map((m) => <a key={m.id} class="dong n-hang" href={`#/notes/${m.id}`}><Cham id={m.nhan} /><span class="gian">{m.ten}{doanDau(m) && <span class="n-dong">{doanDau(m)}</span>}<span class="phu">{[dsMon.find((x) => x.id === m.mon)?.ten, ds.find((x) => x.id === m.moc)?.ten, chuNgay(ngayCua(Date.parse(m.edited_at)))].filter(Boolean).join(', ')}</span></span></a>)}
          {!ra.length && <p class="trong">Không có ghi chú</p>}</div></section>
      <section class="muc"><h2>Ý tưởng</h2>
        {y.map((i) => <div key={i.id} class="dong n-hang"><span class="gian">{i.ten}</span>
          <button type="button" class="nut-chu" aria-label={`Thành việc: ${i.ten}`} onClick={() => { const [v] = them([{ ...MOI, loai: 'task', ten: i.ten }]), lui = yTuong.xoa(i.id); datBao({ ten: 'Đã thành việc', lui: () => { xoa(v.id); lui() } }) }}>Thành việc</button>
          <button type="button" class="nut-xoa" aria-label={`Xóa ý: ${i.ten}`} onClick={() => datBao({ ten: 'Đã xóa ý', lui: yTuong.xoa(i.id) })}>Xóa</button></div>)}
        <input class="o-tran" type="text" autocomplete="off" aria-label="Ý mới" placeholder="Thêm ý, nhấn Enter…" value={moi} onInput={(e) => datMoi(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === 'Enter') themY() }} onBlur={themY} /></section>
      {bao && <Bao key={bao.ten} chu={bao.ten} hoanTac={bao.lui} het={() => datBao(null)} />}
    </div>
  )
}

/** Tự lưu trong lúc gõ, nên thoát ngang không mất chữ. Trống cả tiêu đề lẫn nội dung thì không giữ. */
const Soan = ({ id: dau }: { id?: string }) => {
  const id = useRef(dau), cu = dau ? timMuc(dau) : undefined
  const [n, dat] = useState(() => ({ ten: cu?.ten ?? '', than: cu?.than ?? '', nhan: cu ? cu.nhan : loc.nhan, mon: cu ? cu.mon : loc.mon, moc: cu?.moc ?? null }))
  const nay = useRef(n), chua = useRef(false), ds = useMuc()
  const luu = () => {
    if (!chua.current) return
    chua.current = false
    const { ten, than, ...con } = nay.current, noi = { ...con, than, ten: ten.trim() || than.trim().split('\n')[0].slice(0, 60) }
    if (!noi.ten) return
    if (id.current) sua(id.current, noi); else id.current = them([{ ...MOI, ...noi }])[0].id
  }
  const doi = (d: Partial<typeof n>) => { nay.current = { ...nay.current, ...d }; chua.current = true; dat(nay.current) }
  useEffect(() => { const h = setTimeout(luu, 600); return () => clearTimeout(h) }, [n])
  useEffect(() => { document.addEventListener('visibilitychange', luu); return () => { document.removeEventListener('visibilitychange', luu); luu() } }, [])
  if (dau && (!cu || cu.deleted_at)) return <TrangCon ten="Ghi chú" cha="#/notes"><p class="trong">Ghi chú đã xóa</p></TrangCon>
  const moc = ds.filter((m) => m.loai === 'milestone')
  const bo = () => { const i = id.current; chua.current = false; if (i) { xoa(i); vuaXoa = { ten: 'Đã xóa ghi chú', lui: () => khoiPhuc(i) } } luiVe('#/notes') }
  return (
    <TrangCon ten={cu ? 'Ghi chú' : 'Viết'} cha="#/notes" phai={<button type="button" class="nut-xoa" onClick={bo}>Xóa</button>}>
      <input class="o-tran n-ten" type="text" autocomplete="off" aria-label="Tiêu đề" placeholder="Tiêu đề" value={n.ten} onInput={(e) => doi({ ten: e.currentTarget.value })} />
      <textarea class="n-than" aria-label="Nội dung" placeholder="Nội dung" value={n.than} onInput={(e) => doi({ than: e.currentTarget.value })} />
      <ChonNhan chon={n.nhan} doi={(nhan) => doi({ nhan })} />
      <div class="hang-o">{moc.length > 0 && <label class="o">Mốc<select value={n.moc ?? ''} onChange={(e) => doi({ moc: e.currentTarget.value || null })}><option value="">Không</option>{moc.map((m) => <option key={m.id} value={m.id}>{m.ten}</option>)}</select></label>}
        <ChonMon chon={n.mon} doi={(mon) => doi({ mon })} /></div>
    </TrangCon>
  )
}
export default function Trang({ thamSo: { id } }: TrangProps) {
  if (location.hash.startsWith('#/notes/new')) return <Soan />
  return id ? <Soan key={id} id={id} /> : <DanhSach />
}
