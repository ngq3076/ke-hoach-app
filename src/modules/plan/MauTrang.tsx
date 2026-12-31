import { useState } from 'preact/hooks'
import type { Cach } from '../../core/data/moc.ts'
import { DayChon } from '../../core/ui/DayChon.tsx'
import { Hinh } from '../../core/ui/Hinh.tsx'
import { TrangCon } from '../../core/ui/TrangCon.tsx'
import { type BuocMau, chuCach, mau } from './mau.ts'

const DV: Cach['dv'][] = ['phút', 'giờ', 'ngày']
export const MauTrang = () => {
  const ds = mau.dung(), [chon, datChon] = useState(ds[0]?.id), [mo, datMo] = useState(-1), m = ds.find((x) => x.id === chon) ?? ds[0]
  if (!m) return null
  const luu = (buoc: BuocMau[]) => mau.sua(m.id, { buoc })
  const doi = (i: number, d: Partial<BuocMau>) => luu(m.buoc.map((b, j) => (j === i ? { ...b, ...d } : b)))
  return (
    <TrangCon ten="Mẫu checklist" cha="#/plan">
      <DayChon ten="Mẫu" ds={ds} chon={m.id} doi={(id) => { if (id) { datChon(id); datMo(-1) } }} them={(ten) => mau.them({ ten, buoc: [] }).id} />
      <label class="o">Tên mẫu<input type="text" autocomplete="off" maxLength={24} value={m.ten} onChange={(e) => (e.currentTarget.value.trim() ? mau.sua(m.id, { ten: e.currentTarget.value.trim() }) : (e.currentTarget.value = m.ten))} /></label>
      <div class="muc">
        {m.buoc.map((b, i) => (
          <div key={i} class="p-buoc">
            <div class="doi"><input class="o-tran" type="text" autocomplete="off" aria-label={`Bước ${i + 1}`} placeholder="Tên bước" value={b.ten} onChange={(e) => doi(i, { ten: e.currentTarget.value })} />
              <button type="button" class="nut-chu p-gio" aria-expanded={mo === i} onClick={() => datMo(mo === i ? -1 : i)}>{chuCach(b)}</button>
              <button type="button" class="u-icon" aria-label={`Bỏ bước ${b.ten}`} onClick={() => { luu(m.buoc.filter((_, j) => j !== i)); datMo(-1) }}><Hinh ten="bo" /></button></div>
            {mo === i && <div class="p-mo">
              <input class="u-o p-so" type="number" min="0" max="999" inputMode="numeric" aria-label="Cách mốc bao nhiêu" value={b.so} onChange={(e) => doi(i, { so: Math.min(999, Math.max(0, Math.round(Number(e.currentTarget.value) || 0))) })} />
              <select class="u-o" aria-label="Đơn vị" value={`${b.dv} ${b.sau ? 'sau' : 'trước'}`} onChange={(e) => { const [dv, s] = e.currentTarget.value.split(' '); doi(i, { dv: dv as Cach['dv'], sau: s === 'sau', luc: dv === 'ngày' ? b.luc : null }) }}>{['trước', 'sau'].flatMap((s) => DV.map((d) => <option key={d + s}>{`${d} ${s}`}</option>))}</select>
              {b.dv === 'ngày' && <input class="u-o" type="time" aria-label="Lúc" value={b.luc ?? ''} onChange={(e) => doi(i, { luc: e.currentTarget.value || null })} />}
            </div>}
          </div>))}
      </div>
      <button type="button" class="nut-phu" onClick={() => { luu([...m.buoc, { ten: '', so: 1, dv: 'ngày', sau: false, luc: '20:00' }]); datMo(m.buoc.length) }}>Thêm bước</button>
      {ds.length > 1 && <button type="button" class="nut-xoa" onClick={() => { mau.xoa(m.id); datChon('') }}>Xóa mẫu</button>}
    </TrangCon>
  )
}
