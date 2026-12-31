// Học một hàng từ: từ mới hiện đủ nghĩa, ngữ pháp; từ ôn che nghĩa cho tới khi bấm xem.
import { useEffect, useRef, useState } from 'preact/hooks'
import { amCua, type Bo, cauDau, type Kho, khoa } from '../kho/kieu.ts'
import { lay } from '../luu.ts'
import { denHan, ngayCua, tinhBac } from '../on/lich-on.ts'
import { Loa } from './bieu-tuong.tsx'
import { ChiTiet } from './ChiTiet.tsx'
import { Dau } from './chung.tsx'
import { TEN } from './duong.ts'
import { tra } from './viec.ts'

export interface The { w: string; on: boolean }
const coGiong = typeof window !== 'undefined' && 'speechSynthesis' in window
const doc = (w: string) => { const v = new SpeechSynthesisUtterance(w); v.lang = 'en-GB'; speechSynthesis.cancel(); speechSynthesis.speak(v) }

const MotTu = ({ bo, kho, the, traLoi }: { bo: Bo; kho: Kho; the: The; traLoi: (nho: boolean) => void }) => {
  const [mo, dat] = useState(!the.on), tu = kho.theoTen.get(the.w)!, khac = useRef<HTMLDivElement>(null)
  useEffect(() => { dat(!the.on); khac.current?.scrollIntoView?.({ block: 'start' }) }, [the])
  return (
    <>
      <div class="v-bai" ref={khac}>
        <div class="v-tieu"><h2 lang="en">{tu.w}</h2>{coGiong && <button type="button" class="v-icon v-nhan" aria-label="Nghe" onClick={() => doc(tu.w)}><Loa /></button>}</div>
        <span class="v-mo">{amCua(tu)}</span>
        {mo ? <ChiTiet bo={bo} tu={tu} kho={kho} /> : <p lang="en" class="v-goi">{cauDau(tu)}</p>}
      </div>
      <div class="v-day">{mo
        ? <><button type="button" class="v-phu" onClick={() => traLoi(false)}>Quên</button><button type="button" class="nut" onClick={() => traLoi(true)}>Nhớ</button></>
        : <button type="button" class="nut" onClick={() => dat(true)}>Hiện nghĩa</button>}</div>
    </>
  )
}

export const Hoc = ({ bo, kho, hang: dau, ten, ve }: { bo: Bo; kho: Kho; hang: The[]; ten: string; ve: string }) => {
  // Chốt hàng lúc mở, để trả lời một từ không làm danh sách nhảy.
  const [hang, dat] = useState(() => dau.filter((t) => kho.theoTen.has(t.w))), [xong, datXong] = useState(0)
  const the = hang[0]
  const traLoi = (nho: boolean) => {
    tra(bo, the.w, nho)
    // Quên thì gặp lại ở cuối hàng, lần này che nghĩa.
    dat(nho ? hang.slice(1) : [...hang.slice(1), { w: the.w, on: true }])
    if (nho) datXong(xong + 1)
  }
  return (
    <div class="v-trang v-hoc">
      <Dau ten={ten} ve={ve} phai={the && hang.length + xong > 1 ? <span class="v-mo">{xong + 1} / {hang.length + xong}</span> : undefined} />
      {the ? <MotTu bo={bo} kho={kho} the={the} traLoi={traLoi} /> : <div class="v-bai"><p>{xong ? `Xong ${xong} từ` : 'Hết từ'}</p><a class="v-chu" href={ve}>Về {TEN[bo]}</a></div>}
    </div>
  )
}

/** Mở thẳng một từ, từ danh sách hoặc từ thông báo. Đang tới hẹn ôn thì che nghĩa trước. */
export const XemTu = ({ bo, kho, w }: { bo: Bo; kho: Kho; w: string }) => {
  const [the, dat] = useState<The | null>(null), [bam, datBam] = useState('')
  useEffect(() => {
    dat({ w, on: denHan(tinhBac(lay().nhatKy), ngayCua(Date.now()), bo).includes(khoa(bo, w)) })
    datBam('')
  }, [w])
  if (!kho.theoTen.has(w)) return <div class="v-trang"><Dau ten={w} ve="#/vocab" /><p>Không thấy từ này</p></div>
  return (
    <div class="v-trang v-hoc">
      <Dau ten={TEN[bo]} ve={bo === 'it' ? '#/vocab/it' : '#/vocab'} />
      {the && !bam && <MotTu bo={bo} kho={kho} the={the} traLoi={(nho) => { tra(bo, w, nho); datBam(nho ? 'Nhớ' : 'Quên') }} />}
      {bam && <><div class="v-bai"><div class="v-tieu"><h2 lang="en">{w}</h2></div><span class="v-mo">{amCua(kho.theoTen.get(w)!)}</span><ChiTiet bo={bo} tu={kho.theoTen.get(w)!} kho={kho} /></div><div class="v-day"><p role="status">Đã ghi: {bam}</p></div></>}
    </div>
  )
}
