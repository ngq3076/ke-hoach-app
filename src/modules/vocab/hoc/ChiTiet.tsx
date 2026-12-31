import { useState } from 'preact/hooks'
import type { Bo, Kho, Tu } from '../kho/kieu.ts'
import { duong } from './duong.ts'

const LOAI: Record<string, string> = { v: 'động từ', n: 'danh từ', a: 'tính từ', r: 'trạng từ', p: 'từ nối, giới từ' }
const Cum = ({ ten, muc }: { ten: string; muc: { en: string; vi: string; cau?: string }[] }) => {
  const [het, dat] = useState(false)
  if (!muc.length) return null
  return (
    <section class="v-muc"><h2>{ten}</h2>
      {(het ? muc : muc.slice(0, 5)).map((m) => <div key={m.en} class="v-hang"><span><b lang="en">{m.en}</b><span class="v-mo">{m.vi}</span>{m.cau && <span lang="en" class="v-cau">{m.cau}</span>}</span></div>)}
      {muc.length > 5 && !het && <button type="button" class="v-chu" onClick={() => dat(true)}>Xem cả {muc.length}</button>}
    </section>
  )
}

/** Câu ví dụ của từng nghĩa, khóa là loại từ kèm thứ tự nghĩa: v0, n1. */
export const cauTheoNghia = (tu: Tu): Record<string, string> => {
  const dau = tu.m[0][0] + 0, ra: Record<string, string> = {}
  if (typeof tu.x[0] === 'string') {
    for (const [nghia, cau] of tu.y ?? []) ra[nghia] = cau
    ra[tu.i ?? dau] = tu.x[0]
  } else for (const [cau, nghia] of tu.x as [string, string?][]) ra[nghia || dau] = cau
  return ra
}

export const ChiTiet = ({ bo, tu, kho }: { bo: Bo; tu: Tu; kho: Kho }) => {
  const cau = cauTheoNghia(tu)
  const nham = bo === 'it'
    ? tu.c || tu.ct ? [{ meo: tu.ct ?? '', tu: (tu.c ?? []) as [string, string][] }] : []
    : ((tu.c ?? []) as [string, [string, string][]][]).map(([meo, ds]) => ({ meo, tu: ds }))
  const luat: { ten?: string; chu: string; them?: string }[] = [
    ...(typeof tu.g === 'string' ? [{ chu: tu.g }] : []),
    ...(tu.v ? [{ ten: 'Quá khứ, phân từ', chu: tu.v.join(', ') }] : []),
    ...(tu.s ? [{ ten: 'Số nhiều', chu: tu.s }] : []),
    ...(tu.u ? [{ ten: 'Danh từ', chu: 'Không đếm được' }] : []),
    ...(Array.isArray(tu.g) ? tu.g.map(([chu, them]) => ({ ten: 'Mẫu câu', chu, them })) : []),
    ...(tu.o ? [{ ten: 'Trái nghĩa', chu: tu.o.join(', ') }] : []),
    ...(tu.n ? [{ ten: 'Lưu ý', chu: tu.n }] : []),
  ]
  return (
    <>
      {tu.m.map(([loai, nghia]) => (
        <section key={loai} class="v-muc v-nghia"><span class="v-mo">{LOAI[loai] ?? ''}</span>
          {nghia.map((vi, i) => <div key={vi}><strong>{vi}</strong>{cau[loai + i] && <span lang="en">{cau[loai + i]}</span>}</div>)}
        </section>
      ))}
      {nham.length > 0 && <section class="v-muc"><h2>Dễ nhầm</h2>
        {nham.map((g) => <div key={g.meo}>
          {g.tu.map(([w, vi]) => kho.theoTen.has(w)
            ? <a key={w} class="v-hang" href={duong.tu(bo, w)}><b class="v-tu" lang="en">{w}</b><span class="v-gian">{vi}</span></a>
            : <div key={w} class="v-hang"><b class="v-tu" lang="en">{w}</b><span class="v-gian">{vi}</span></div>)}
          {g.meo && <p class="v-mo v-meo">{g.meo}</p>}
        </div>)}
      </section>}
      {(luat.length > 0 || tu.e) && <section class="v-muc v-luat"><h2>Ngữ pháp</h2>
        {luat.map((l) => <div key={l.ten + l.chu}>{l.ten && <span class="v-mo">{l.ten}</span>}<span>{l.chu}</span>{l.them && <span class="v-mo">{l.them}</span>}</div>)}
        {tu.e?.map(([sai, dung]) => <div key={sai}><span class="v-mo">Lỗi hay mắc</span><span class="v-sai">Sai: <s>{sai}</s></span><span>Đúng: {dung}</span></div>)}
      </section>}
      {tu.f && <section class="v-muc"><h2>Họ từ</h2>{tu.f.map(([w, loai, vi]) => <div key={w + loai} class="v-hang"><span class="v-tu"><b lang="en">{w}</b><span class="v-mo">{LOAI[loai] ?? ''}</span></span><span class="v-gian">{vi}</span></div>)}</section>}
      <Cum ten="Phrasal verb" muc={(tu.p ?? []).map(([en, vi, anh]) => ({ en, vi: vi || anh || '' }))} />
      <Cum ten="Cụm từ" muc={(tu.k ?? []).map(([en, vi, c]) => ({ en, vi, cau: c || tu.kx?.[en] }))} />
    </>
  )
}
