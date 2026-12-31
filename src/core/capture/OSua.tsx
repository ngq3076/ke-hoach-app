import type { Loai, NoiDung } from '../data/muc.ts'
import { TEN_LOAI } from './chu.ts'
import { ONhac } from './ONhac.tsx'

const LOAI: Loai[] = ['task', 'event', 'milestone', 'note']

/** Các ô sửa một mục, dùng chung cho ghi nhanh và sửa mục đã lưu. */
export const OSua = ({ muc, doi }: { muc: NoiDung; doi: (d: Partial<NoiDung>) => void }) => {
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
        {muc.gio && <ONhac nhac={muc.nhac} doi={(nhac) => doi({ nhac })} />}
        {muc.loai === 'task' && <label>10 phút đầu làm gì<input type="text" autocomplete="off" value={muc.buoc} onInput={(e) => doi({ buoc: e.currentTarget.value })} /></label>}
      </>}
    </div>
  )
}
