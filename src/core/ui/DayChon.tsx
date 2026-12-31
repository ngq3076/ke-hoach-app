// Dãy chọn một trong danh sách người dùng tự đặt (nhãn, mẫu): bấm lại để bỏ chọn, có nút thêm ngay tại chỗ.
import { useState } from 'preact/hooks'
import { MAU_NHAN, nhan, themNhan } from '../data/lich-hoc.ts'
import { Hinh } from './Hinh.tsx'

interface Muc { id: string; ten: string; mau?: number }
export const DayChon = ({ ten, ds, chon, doi, them }: { ten: string; ds: Muc[]; chon: string | null; doi: (id: string | null) => void; them?: (ten: string) => string | void }) => {
  const [mo, datMo] = useState(false), [chu, datChu] = useState('')
  const luu = () => { const id = chu.trim() && them?.(chu.trim()); datMo(false); datChu(''); if (id) doi(id) }
  return (
    <div class="u-day" role="group" aria-label={ten}>
      {ds.map((m) => <button key={m.id} type="button" class="u-chip" aria-pressed={m.id === chon} onClick={() => doi(m.id === chon ? null : m.id)}>{m.mau !== undefined && <span class="u-cham" style={{ background: MAU_NHAN[m.mau] }} />}{m.ten}</button>)}
      {them && (mo
        ? <input class="u-chip" type="text" autocomplete="off" maxLength={24} aria-label={`Thêm ${ten.toLowerCase()}`} value={chu} ref={(o) => o?.focus()} onInput={(e) => datChu(e.currentTarget.value)} onBlur={luu}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); luu() } else if (e.key === 'Escape') { e.stopPropagation(); datChu(''); datMo(false) } }} />
        : <button type="button" class="u-chip" aria-label={`Thêm ${ten.toLowerCase()}`} onClick={() => datMo(true)}><Hinh ten="them" /></button>)}
    </div>
  )
}
export const ChonNhan = ({ chon, doi }: { chon: string | null; doi: (id: string | null) => void }) => <DayChon ten="Nhãn" ds={nhan.dung()} chon={chon} doi={doi} them={(t) => themNhan(t).id} />
export const Cham = ({ id }: { id: string | null }) => { const n = nhan.dung().find((x) => x.id === id); return n ? <span class="u-cham" role="img" aria-label={n.ten} style={{ background: MAU_NHAN[n.mau] }} /> : null }
