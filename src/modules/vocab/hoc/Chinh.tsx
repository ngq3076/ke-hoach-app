import { useEffect, useMemo, useState } from 'preact/hooks'
import { moKho } from '../kho/kho.ts'
import { type Bo, CAC_BO, type Kho, khoa, nghiaDau } from '../kho/kieu.ts'
import { useLuu } from '../luu.ts'
import { coTheDo } from '../on/cau-do.ts'
import { ngayCua, tinhBac } from '../on/lich-on.ts'
import { Chinh as BtChinh, Vao } from './bieu-tuong.tsx'
import { Hong, useKho } from './chung.tsx'
import { coGiong } from './giong.ts'
import { duong, TEN, TU_MOI } from './duong.ts'
import { chuanBi, datBiet, hangHomNay } from './viec.ts'

const boDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()
/** Tìm trong cả hai bộ, theo từ hoặc nghĩa, gõ không dấu vẫn ra. */
export function tim(kho: Kho[], cau: string) {
  const q = boDau(cau.trim())
  if (!q) return []
  const ra: { bo: Bo; w: string; vi: string; hang: number }[] = []
  for (const k of kho) for (const t of k.tu) {
    const w = t.w.toLowerCase(), hang = w === q ? 0 : w.startsWith(q) ? 1 : w.includes(q) ? 2 : t.m.some(([, n]) => n.some((x) => boDau(x).includes(q))) ? 3 : -1
    if (hang >= 0) ra.push({ bo: k.bo, w: t.w, vi: nghiaDau(t), hang })
  }
  return ra.sort((a, b) => a.hang - b.hang || a.w.length - b.w.length).slice(0, 30)
}

const Tim = ({ cau }: { cau: string }) => {
  const [kho, dat] = useState<Kho[] | null>(null)
  useEffect(() => { Promise.allSettled(CAC_BO.map(moKho)).then((ds) => dat(ds.flatMap((d) => (d.status === 'fulfilled' ? [d.value] : [])))) }, [])
  const thay = useMemo(() => tim(kho ?? [], cau), [kho, cau])
  return (
    <section class="v-muc" aria-busy={!kho}>
      {thay.map((t) => <a key={t.bo + t.w} class="v-hang" href={duong.tu(t.bo, t.w)}><span class="v-gian"><b lang="en">{t.w}</b><span class="v-mo">{t.vi}</span></span><span class="v-mo">{TEN[t.bo]}</span></a>)}
      {kho && !thay.length && <p class="v-mo">Không thấy</p>}
    </section>
  )
}

export const Chinh = ({ bo }: { bo: Bo }) => {
  const { caiDat, keHoach, nhatKy, daBiet } = useLuu(), [cau, datCau] = useState(''), [lan, datLan] = useState(0)
  const kho = useKho(bo, lan)
  useEffect(() => { if (caiDat[bo].so) chuanBi().catch(() => {}) }, [bo, lan])
  const homNay = ngayCua(Date.now()), bac = useMemo(() => tinhBac(nhatKy), [nhatKy])
  const moi = keHoach[homNay]?.[bo] ?? []
  const hang = useMemo(() => hangHomNay(bo), [bo, nhatKy, keHoach, daBiet])
  const soOn = hang.filter((h) => h.on).length
  return (
    <div class="v-trang">
      <header class="v-dau"><h1>Học tiếng Anh</h1><a class="v-icon" href={duong.caiDat} aria-label="Cài đặt"><BtChinh /></a></header>
      <div class="v-nhom" role="group" aria-label="Chọn mục">{CAC_BO.map((b) => <a key={b} href={duong.chinh(b)} aria-current={b === bo ? 'page' : undefined}>{TEN[b]}</a>)}</div>
      <input class="v-o" type="search" aria-label="Tìm từ trong cả hai mục" placeholder="Tìm từ" value={cau} onInput={(e) => datCau(e.currentTarget.value)} />
      {cau.trim() ? <Tim cau={cau} /> : kho === 'hong' ? <Hong thuLai={() => datLan(lan + 1)} /> : !kho ? <p class="v-mo" role="status">Đang tải từ</p> : <>
        <section class="v-muc"><h2 lang="en">{TU_MOI[bo]}</h2>
          {!caiDat[bo].so ? <div class="v-hang"><span class="v-gian v-mo">Đang tắt</span><a class="v-chu" href={duong.caiDat}>Bật</a></div> : !moi.length && <p class="v-mo">Hết từ mới ở mức này</p>}
          {moi.map((w) => {
            const tu = kho.theoTen.get(w), da = bac.get(khoa(bo, w))
            return tu && <div key={w} class="v-hang"><a class="v-gian" href={duong.tu(bo, w)}><b lang="en">{w}</b><span class="v-mo">{nghiaDau(tu)}</span></a>
              {da ? <span class="v-mo">{da.nho ? 'Nhớ' : 'Quên'}</span> : <button type="button" class="v-chu v-nho" aria-label={`Đã biết ${w}`} onClick={() => datBiet(bo, w)}>Đã biết</button>}</div>
          })}
          {soOn > 0 && <div class="v-hang"><span class="v-gian">Cần ôn</span><b>{soOn}</b></div>}
          {hang.length > 0 && <a class="nut v-hocnut" href={duong.hoc(bo)}>Học {hang.length} từ</a>}
          {coTheDo(kho, nhatKy) && <a class="v-phu v-hocnut" href={duong.doTu(bo)}>Đố từ</a>}
          {coGiong() && coTheDo(kho, nhatKy) && <a class="v-phu v-hocnut" href={duong.nghe(bo)}>Nghe rồi gõ</a>}
        </section>
        {kho.nhom.map(([id, ten]) => <section key={id} class="v-muc"><h2>{ten}</h2>
          {kho.chuDe.filter((c) => c.nhom === id).map((c) => <a key={c.id} class="v-hang" href={duong.chuDe(bo, c.id)}><span class="v-gian">{c.ten}</span><Vao /></a>)}</section>)}
      </>}
    </div>
  )
}
