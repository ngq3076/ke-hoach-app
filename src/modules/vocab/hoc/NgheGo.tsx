// Nghe rồi gõ lại từ. Có nghĩa kèm theo, vì nhiều từ đọc giống nhau. Trả lời ở đây cũng là một lần ôn.
import { useEffect, useRef, useState } from 'preact/hooks'
import { amCua, type Bo, type Kho } from '../kho/kieu.ts'
import { lay } from '../luu.ts'
import { raDe } from '../on/cau-do.ts'
import { ngayCua } from '../on/lich-on.ts'
import { Dau } from './chung.tsx'
import { duong, TEN } from './duong.ts'
import { goDung, nghe } from './giong.ts'
import { NutNghe } from './NutNghe.tsx'
import { tra } from './viec.ts'

export const NgheGo = ({ bo, kho }: { bo: Bo; kho: Kho }) => {
  const [de] = useState(() => { const { nhatKy, daBiet } = lay(); return raDe(kho, nhatKy, ngayCua(Date.now()), new Set(daBiet)) })
  const [thu, datThu] = useState(0), [go, datGo] = useState(''), [kq, datKq] = useState<boolean | null>(null), [dung, datDung] = useState(0)
  const cau = de[thu], ve = duong.chinh(bo), o = useRef<HTMLInputElement>(null)
  useEffect(() => { if (cau) { nghe(cau.w); o.current?.focus() } }, [thu])
  const tiep = () => { datThu(thu + 1); datGo(''); datKq(null) }
  const nop = () => { if (kq !== null) return tiep(); if (!go.trim()) return; const d = goDung(go, cau.w); tra(bo, cau.w, d); datKq(d); if (d) datDung(dung + 1) }
  return (
    <div class="v-trang v-hoc">
      <Dau ten="Nghe rồi gõ" ve={ve} phai={cau && <span class="v-mo">{thu + 1} / {de.length}</span>} />
      {cau ? <form class="v-form" onSubmit={(e) => { e.preventDefault(); nop() }}>
        <div class="v-bai">
          <div class="v-tieu"><strong class="v-gian">{cau.nghia}</strong><NutNghe key={cau.w} w={cau.w} /></div>
          <input ref={o} class="v-o" lang="en" aria-label="Từ nghe được" autocomplete="off" autocapitalize="none" spellcheck={false} readOnly={kq !== null} value={go} onInput={(e) => datGo(e.currentTarget.value)} />
          {kq !== null && <div role="status"><p class={kq ? 'v-dung' : 'v-sai'}>{kq ? 'Đúng' : 'Sai'}</p><p><b lang="en">{cau.w}</b> <span class="v-mo">{amCua(kho.theoTen.get(cau.w)!)}</span></p></div>}
        </div>
        <div class="v-day"><button type="submit" class="nut">{kq === null ? 'Kiểm tra' : 'Tiếp'}</button></div>
      </form> : <div class="v-bai"><p role="status">{de.length ? `Đúng ${dung} / ${de.length}` : 'Chưa có từ để đố'}</p><a class="v-chu" href={ve}>Về {TEN[bo]}</a></div>}
    </div>
  )
}
