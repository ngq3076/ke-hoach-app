import { Hinh } from '../ui/Hinh.tsx'
import { DON_VI, type DonVi, tachPhut } from './chu.ts'

/** Nhiều lần nhắc trước, tính tới phút. */
export const ONhac = ({ nhac, doi }: { nhac: number[]; doi: (n: number[]) => void }) => {
  const dat = (i: number, so: number, dv: DonVi) => doi(nhac.map((x, j) => (j === i ? Math.max(0, Math.round(so || 0)) * DON_VI[dv] : x)))
  return (
    <div role="group" aria-label="Nhắc trước">
      <div class="g-nhac"><span>Nhắc trước</span><button type="button" class="g-icon" aria-label="Thêm lần nhắc" onClick={() => doi([...nhac, nhac.includes(0) ? 30 : 0])}><Hinh ten="them" /></button></div>
      {nhac.map((p, i) => { const [so, dv] = tachPhut(p); return (
        <div key={i} class="g-nhac">
          <input class="u-o" type="number" min="0" inputMode="numeric" aria-label={`Lần nhắc ${i + 1}`} value={so} onChange={(e) => dat(i, Number(e.currentTarget.value), dv)} />
          <select class="u-o" aria-label={`Đơn vị lần nhắc ${i + 1}`} value={dv} onChange={(e) => dat(i, so, e.currentTarget.value as DonVi)}>{Object.keys(DON_VI).map((d) => <option key={d}>{d}</option>)}</select>
          <button type="button" class="g-icon" aria-label={`Bỏ lần nhắc ${i + 1}`} onClick={() => doi(nhac.filter((_, j) => j !== i))}><Hinh ten="bo" /></button>
        </div>) })}
    </div>
  )
}
