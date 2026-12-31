import { useEffect, useState } from 'preact/hooks'
import { TEN_LOAI } from '../../core/capture/chu.ts'
import { useSua } from '../../core/capture/GhiNhanh.tsx'
import { useMuc } from '../../core/data/muc.ts'
import { chuNgay } from '../../core/data/ngay.ts'
import { tim } from '../../core/search/tim.ts'
import { TrangCon } from '../../core/ui/TrangCon.tsx'
import { duongMuc } from './duong.ts'

let nho = '' // mở một kết quả rồi quay lại thì còn câu đang tìm
export const Tim = () => {
  const [q, datQ] = useState(nho), { mo, khung } = useSua(), ra = tim(useMuc(), q), go = (c: string) => { nho = c; datQ(c) }
  useEffect(() => document.querySelector<HTMLElement>('input[type=search]')?.focus(), [])
  return (
    <TrangCon ten="Tìm kiếm" cha="#/">
      <input class="u-o" type="search" aria-label="Tìm trong lịch, việc, mốc, ghi chú" placeholder="Tìm" value={q} onInput={(e) => go(e.currentTarget.value)} />
      <div class="muc">{ra.map((m) => { const d = duongMuc(m), trong = <span class="gian">{m.ten}<span class="phu">{[TEN_LOAI[m.loai], m.ngay && chuNgay(m.ngay), m.gio].filter(Boolean).join(', ')}</span></span>; return d ? <a key={m.id} class="dong" href={d}>{trong}</a> : <button key={m.id} type="button" class="dong" onClick={() => mo(m.id)}>{trong}</button> })}</div>
      {q.trim() && !ra.length && <p class="trong">Không thấy</p>}
      {khung}
    </TrangCon>
  )
}
