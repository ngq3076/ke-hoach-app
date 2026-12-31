import { useMemo, useState } from 'preact/hooks'
import { type Bo, type Kho, khoa, mucCua, nghiaDau } from '../kho/kieu.ts'
import { useLuu } from '../luu.ts'
import { tinhBac } from '../on/lich-on.ts'
import { Chon, Dau } from './chung.tsx'
import { duong, MUC } from './duong.ts'

export const LUOT = 20 // số từ mỗi lượt học một chủ đề
/** Từ chưa học của một chủ đề ở một mức. */
export const chuaHoc = (kho: Kho, id: string, muc: string, bo: (k: string) => boolean) => kho.tu.filter((t) => t.t === id && mucCua(kho.bo, t) === muc && !bo(khoa(kho.bo, t.w)))

export const ChuDe = ({ bo, kho, id }: { bo: Bo; kho: Kho; id: string }) => {
  const { caiDat, nhatKy, daBiet } = useLuu(), [muc, datMuc] = useState(caiDat[bo].muc), [so, datSo] = useState(60)
  const bac = useMemo(() => tinhBac(nhatKy), [nhatKy])
  const tu = useMemo(() => kho.tu.filter((t) => t.t === id && mucCua(bo, t) === muc), [kho, id, muc])
  const con = tu.filter((t) => !bac.has(khoa(bo, t.w)) && !daBiet.includes(khoa(bo, t.w))).length
  return (
    <div class="v-trang">
      <Dau ten={kho.chuDe.find((c) => c.id === id)?.ten ?? 'Chủ đề'} ve={duong.chinh(bo)} />
      <Chon ten="Mức" muc={MUC[bo]} dang={muc} chon={(m) => { datMuc(m); datSo(60) }} />
      {con > 0 && <a class="nut v-hocnut" href={duong.hocChuDe(bo, id, muc)}>Học {Math.min(con, LUOT)} từ</a>}
      <section class="v-muc">
        {!tu.length && <p class="v-mo">Chưa có từ ở mức này</p>}
        {tu.slice(0, so).map((t) => { const da = bac.get(khoa(bo, t.w)); return <a key={t.w} class="v-hang" href={duong.tu(bo, t.w)}><span class="v-gian"><b lang="en">{t.w}</b><span class="v-mo">{nghiaDau(t)}</span></span>{da && <span class="v-mo">{da.nho ? 'Nhớ' : 'Quên'}</span>}</a> })}
        {tu.length > so && <button type="button" class="v-chu" onClick={() => datSo(so + 60)}>Xem thêm</button>}
      </section>
    </div>
  )
}
