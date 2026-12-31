import './dong-bo.ts'
import { useMemo, useState } from 'preact/hooks'
import type { TrangProps } from '../../core/tien-ich.ts'
import { Chinh } from './hoc/Chinh.tsx'
import { ChuDe, chuaHoc, LUOT } from './hoc/ChuDe.tsx'
import { Dau, Hong, useKho } from './hoc/chung.tsx'
import { DoTu } from './hoc/DoTu.tsx'
import { duong, TU_MOI } from './hoc/duong.ts'
import { Hoc, XemTu } from './hoc/Hoc.tsx'
import { ManCaiDat } from './hoc/ManCaiDat.tsx'
import { NgheGo } from './hoc/NgheGo.tsx'
import { hangHomNay } from './hoc/viec.ts'
import { type Bo, type Kho, khoa } from './kho/kieu.ts'
import { lay } from './luu.ts'
import './vocab.css'

const HocHang = ({ bo, kho, id, muc }: { bo: Bo; kho: Kho; id?: string; muc?: string }) => {
  const hang = useMemo(() => {
    if (!id || !muc) return hangHomNay(bo)
    const { nhatKy, daBiet } = lay(), bo2 = new Set([...nhatKy.map((l) => khoa(l.bo, l.w)), ...daBiet])
    return chuaHoc(kho, id, muc, (k) => bo2.has(k)).slice(0, LUOT).map((t) => ({ w: t.w, on: false }))
  }, [])
  return <Hoc bo={bo} kho={kho} hang={hang} ten={id ? kho.chuDe.find((c) => c.id === id)?.ten ?? '' : TU_MOI[bo]} ve={id ? duong.chuDe(bo, id) : duong.chinh(bo)} />
}

/** Các trang cần kho mới vẽ được: một từ, một chủ đề, một lượt học. */
const CanKho = ({ bo, thamSo, phan }: { bo: Bo; thamSo: Record<string, string>; phan: string }) => {
  const [lan, dat] = useState(0), kho = useKho(bo, lan)
  if (!kho || kho === 'hong') return <div class="v-trang"><Dau ten="Học tiếng Anh" ve={duong.chinh(bo)} />{kho ? <Hong thuLai={() => dat(lan + 1)} /> : <p class="v-mo" role="status">Đang tải từ</p>}</div>
  if (thamSo.word) return <XemTu bo={bo} kho={kho} w={thamSo.word} />
  if (phan === 'quiz') return <DoTu key={bo} bo={bo} kho={kho} />
  if (phan === 'listen') return <NgheGo key={bo} bo={bo} kho={kho} />
  return phan === 'study' ? <HocHang key={`${bo}${thamSo.id}${thamSo.lv}`} bo={bo} kho={kho} id={thamSo.id} muc={thamSo.lv} /> : <ChuDe key={thamSo.id} bo={bo} kho={kho} id={thamSo.id} />
}

export default function Trang({ thamSo }: TrangProps) {
  const phan = location.hash.split('/')[2] ?? ''
  if (phan === 'settings') return <ManCaiDat />
  if (thamSo.bo) return <CanKho bo={thamSo.bo === 'it' ? 'it' : 'en'} thamSo={thamSo} phan={phan} />
  return <Chinh bo={phan === 'it' ? 'it' : 'en'} />
}
