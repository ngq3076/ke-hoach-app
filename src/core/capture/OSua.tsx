import type { Loai, NoiDung } from '../data/muc.ts'
import { DON_VI, type DonVi, tachPhut, TEN_LOAI } from './chu.ts'

const LOAI: Loai[] = ['task', 'event', 'milestone', 'note']
const Hinh = ({ d }: { d: string }) => <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d={d} /></svg>

/** Các ô sửa một mục, dùng chung cho ghi nhanh và sửa mục đã lưu. */
export const OSua = ({ muc, doi }: { muc: NoiDung; doi: (d: Partial<NoiDung>) => void }) => {
  const datNhac = (i: number, so: number, dv: DonVi) => doi({ nhac: muc.nhac.map((x, j) => (j === i ? Math.max(0, Math.round(so || 0)) * DON_VI[dv] : x)) })
  return (
    <div class="g-sua">
      <div class="g-loai" role="group" aria-label="Loại">{LOAI.map((l) => <button key={l} type="button" aria-pressed={l === muc.loai} onClick={() => doi({ loai: l })}>{TEN_LOAI[l]}</button>)}</div>
      <label>Tên<input type="text" autocomplete="off" value={muc.ten} onInput={(e) => doi({ ten: e.currentTarget.value })} /></label>
      {muc.loai !== 'note' && <>
        <div class="g-doi">
          <label>Ngày<input type="date" value={muc.ngay ?? ''} onInput={(e) => doi({ ngay: e.currentTarget.value || null })} /></label>
          <label>Giờ<input type="time" value={muc.gio ?? ''} onInput={(e) => { const gio = e.currentTarget.value || null; doi({ gio, ...(gio && !muc.gio && !muc.nhac.length && { nhac: [0] }) }) }} /></label>
          {muc.loai === 'event' && <label>Đến<input type="time" value={muc.den ?? ''} onInput={(e) => doi({ den: e.currentTarget.value || null })} /></label>}
        </div>
        {muc.gio && <div role="group" aria-label="Nhắc trước">
          <div class="g-nhac"><span>Nhắc trước</span><button type="button" class="g-icon" aria-label="Thêm lần nhắc" onClick={() => doi({ nhac: [...muc.nhac, muc.nhac.includes(0) ? 30 : 0] })}><Hinh d="M12 5v14M5 12h14" /></button></div>
          {muc.nhac.map((p, i) => { const [so, dv] = tachPhut(p); return (
            <div key={i} class="g-nhac">
              <input type="number" min="0" inputMode="numeric" aria-label={`Lần nhắc ${i + 1}`} value={so} onChange={(e) => datNhac(i, Number(e.currentTarget.value), dv)} />
              <select aria-label={`Đơn vị lần nhắc ${i + 1}`} value={dv} onChange={(e) => datNhac(i, so, e.currentTarget.value as DonVi)}>{Object.keys(DON_VI).map((d) => <option key={d}>{d}</option>)}</select>
              <button type="button" class="g-icon" aria-label={`Bỏ lần nhắc ${i + 1}`} onClick={() => doi({ nhac: muc.nhac.filter((_, j) => j !== i) })}><Hinh d="M6 6l12 12M18 6L6 18" /></button>
            </div>) })}
        </div>}
        {muc.loai === 'task' && <label>10 phút đầu làm gì<input type="text" autocomplete="off" value={muc.buoc} onInput={(e) => doi({ buoc: e.currentTarget.value })} /></label>}
      </>}
    </div>
  )
}
