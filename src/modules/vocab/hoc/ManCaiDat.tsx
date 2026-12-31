import { useState } from 'preact/hooks'
import { type Bo, CAC_BO } from '../kho/kieu.ts'
import { useLuu } from '../luu.ts'
import { Cong, Dong, Tru } from './bieu-tuong.tsx'
import type { ChonBo } from './chon-tu.ts'
import { Chon, Dau, useKho } from './chung.tsx'
import { MUC, TU_MOI } from './duong.ts'
import { ngoai } from './ngoai.ts'
import { chinh } from './viec.ts'

export const TOI_DA_GIO = 12
/** Giờ trống thì giữ như cũ; trùng thì còn một; xếp từ sớm tới muộn. */
export const xepGio = (gio: string[], cu: string[]) => (gio.every(Boolean) ? [...new Set(gio)].sort() : cu)
/** Giờ thêm mới: hai tiếng sau giờ cuối, hết ngày hoặc trùng thì tìm giờ còn trống. */
export const gioMoi = (gio: string[]) => {
  const cuoi = gio.at(-1) ?? '06:00'
  return [Number(cuoi.slice(0, 2)) + 2, ...Array.from({ length: 16 }, (_, i) => i + 7)].filter((h) => h < 23).map((h) => `${String(h).padStart(2, '0')}:${cuoi.slice(3)}`).find((g) => !gio.includes(g))!
}

const MotBo = ({ bo, chon, doi }: { bo: Bo; chon: ChonBo; doi: (c: Partial<ChonBo>) => void }) => {
  const [mo, dat] = useState(false), kho = useKho(bo), chuDe = kho && kho !== 'hong' ? kho.chuDe : []
  return (
    <section class="v-muc v-khoi">
      <div class="v-dau"><h2 lang="en">{TU_MOI[bo]}</h2><span class="v-so">
        <button type="button" class="v-icon" aria-label={`Bớt một từ ${TU_MOI[bo]}`} disabled={chon.so < 1} onClick={() => doi({ so: chon.so - 1 })}><Tru /></button>
        <output aria-label={TU_MOI[bo]}>{chon.so}</output>
        <button type="button" class="v-icon" aria-label={`Thêm một từ ${TU_MOI[bo]}`} disabled={chon.so >= 30} onClick={() => doi({ so: chon.so + 1 })}><Cong /></button></span></div>
      <Chon ten={`Mức của ${TU_MOI[bo]}`} muc={MUC[bo]} dang={chon.muc} chon={(muc) => doi({ muc })} />
      <button type="button" class="v-hang" aria-expanded={mo} onClick={() => dat(!mo)}><span>Chủ đề</span><span class="v-gian v-mo v-cat">{chon.chuDe.length ? chuDe.filter((c) => chon.chuDe.includes(c.id)).map((c) => c.ten).join(', ') : 'Ngẫu nhiên'}</span></button>
      {mo && <div class="v-muc">{chuDe.map((c) => { const co = chon.chuDe.includes(c.id); return <label key={c.id} class="v-hang"><input type="checkbox" checked={co} onChange={() => doi({ chuDe: co ? chon.chuDe.filter((x) => x !== c.id) : [...chon.chuDe, c.id] })} />{c.ten}</label> })}</div>}
    </section>
  )
}

export const ManCaiDat = () => {
  const { caiDat } = useLuu(), { gio } = caiDat, [loi, datLoi] = useState('')
  const luu = (them: Partial<typeof caiDat>) => { chinh({ ...caiDat, ...them }).catch(() => {}) }
  const datGio = (moi: string[]) => luu({ gio: xepGio(moi, gio) })
  return (
    <div class="v-trang">
      <Dau ten="Từ mới mỗi ngày" ve="#/vocab" />
      {CAC_BO.map((b) => <MotBo key={b} bo={b} chon={caiDat[b]} doi={(c) => luu({ [b]: { ...caiDat[b], ...c } })} />)}
      <section class="v-muc">
        <div class="v-dau"><h2>Giờ nhắc</h2>{gio.length < TOI_DA_GIO && <button type="button" class="v-icon" aria-label="Thêm giờ nhắc" onClick={() => datGio([...gio, gioMoi(gio)])}><Cong /></button>}</div>
        {!gio.length && <p class="v-mo">Đang tắt</p>}
        {gio.map((g, i) => <div key={g} class="v-hang"><input class="v-o" type="time" aria-label={`Giờ nhắc ${i + 1}`} value={g} onChange={(e) => datGio(gio.map((x, j) => (j === i ? e.currentTarget.value : x)))} /><span class="v-gian" /><button type="button" class="v-icon" aria-label={`Bỏ giờ ${g}`} onClick={() => datGio(gio.filter((_, j) => j !== i))}><Dong /></button></div>)}
        <label class="v-hang"><span class="v-gian">Ẩn nghĩa trên thông báo</span><input type="checkbox" checked={caiDat.anNghia} onChange={() => luu({ anNghia: !caiDat.anNghia })} /></label>
        {ngoai.themWidget && <div class="v-hang"><span class="v-gian">Widget</span><button type="button" class="v-chu" onClick={() => { datLoi(''); ngoai.themWidget!().catch((e) => datLoi(e?.message ?? String(e))) }}>Thêm</button></div>}
        {loi && <p role="alert">{loi}</p>}
      </section>
    </div>
  )
}
