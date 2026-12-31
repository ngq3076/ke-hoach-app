// Đố từ: chọn từ điền vào câu. Trả lời ở đây cũng là một lần ôn.
import { useEffect, useRef, useState } from 'preact/hooks'
import { amCua, type Bo, type Kho, nghiaDau } from '../kho/kieu.ts'
import { lay } from '../luu.ts'
import { raDe } from '../on/cau-do.ts'
import { ngayCua } from '../on/lich-on.ts'
import { Dau } from './chung.tsx'
import { duong, TEN } from './duong.ts'
import { tra } from './viec.ts'

const moi = (kho: Kho) => { const { nhatKy, daBiet } = lay(); return raDe(kho, nhatKy, ngayCua(Date.now()), new Set(daBiet)) }

export const DoTu = ({ bo, kho }: { bo: Bo; kho: Kho }) => {
  const [de, datDe] = useState(() => moi(kho)), [thu, datThu] = useState(0)
  const [chon, datChon] = useState(''), [sai, datSai] = useState<string[]>([])
  const cau = de[thu], ve = duong.chinh(bo), tiep = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (chon) tiep.current?.focus() }, [chon])
  const tra1 = (w: string) => {
    if (chon) return
    datChon(w)
    tra(bo, cau.w, w === cau.w)
    if (w !== cau.w) datSai([...sai, cau.w])
  }
  const lai = () => { datDe(moi(kho)); datThu(0); datChon(''); datSai([]) }
  return (
    <div class="v-trang v-hoc">
      <Dau ten="Đố từ" ve={ve} phai={cau && <span class="v-mo">{thu + 1} / {de.length}</span>} />
      {cau ? <>
        <div class="v-bai">
          <div class="v-muc v-nghia">
            <strong>{cau.nghia}</strong>
            {(cau.truoc || cau.sau) && <p class="v-goi" lang="en">{cau.truoc}{chon ? <b>{cau.w}</b> : <span class="v-trong" role="img" aria-label="chỗ trống" />}{cau.sau}</p>}
          </div>
          <div class="v-chon4" role="group" aria-label="Chọn từ">{cau.chon.map((w) => {
            const dung = w === cau.w, kq = !chon ? '' : dung ? 'dung' : w === chon ? 'sai' : ''
            return <button key={w} type="button" class={`v-phu ${kq && `v-${kq}`}`} disabled={!!chon} onClick={() => tra1(w)}><span lang="en">{w}</span>{kq && <span class="v-mo">{kq === 'dung' ? 'Đúng' : 'Sai'}</span>}</button>
          })}</div>
          {chon && <p role="status" class="v-mo">{amCua(kho.theoTen.get(cau.w)!)}</p>}
        </div>
        <div class="v-day">{chon && <button ref={tiep} type="button" class="nut" onClick={() => { datThu(thu + 1); datChon('') }}>Tiếp</button>}</div>
      </> : <>
        <div class="v-bai">
          <p role="status">{de.length ? `Đúng ${de.length - sai.length} / ${de.length}` : 'Chưa có từ để đố'}</p>
          {sai.length > 0 && <section class="v-muc"><h2>Xem lại</h2>{sai.map((w) => <a key={w} class="v-hang" href={duong.tu(bo, w)}><b class="v-tu" lang="en">{w}</b><span class="v-gian">{nghiaDau(kho.theoTen.get(w)!)}</span></a>)}</section>}
          <a class="v-chu" href={ve}>Về {TEN[bo]}</a>
        </div>
        {de.length > 0 && <div class="v-day"><button type="button" class="nut" onClick={lai}>Đố tiếp</button></div>}
      </>}
    </div>
  )
}
