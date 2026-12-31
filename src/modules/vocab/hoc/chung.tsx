import type { ComponentChildren } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import { moKho } from '../kho/kho.ts'
import type { Bo, Kho } from '../kho/kieu.ts'
import { Trai } from './bieu-tuong.tsx'

/** Kho của một bộ. null là đang mở; 'hong' là không mở được. */
export function useKho(bo: Bo, lan = 0) {
  const [ra, dat] = useState<{ bo: Bo; kho: Kho | 'hong' } | null>(null)
  useEffect(() => {
    let con = true
    dat(null)
    moKho(bo).then((kho) => con && dat({ bo, kho }), (loi) => { console.error('Không mở được kho từ:', loi); if (con) dat({ bo, kho: 'hong' }) })
    return () => { con = false }
  }, [bo, lan])
  return ra?.bo === bo ? ra.kho : null
}
export const Dau = ({ ten, ve, phai }: { ten: string; ve: string; phai?: ComponentChildren }) => (
  <header class="v-dau"><a class="v-icon" href={ve} aria-label="Quay lại"><Trai /></a><h1 class="v-con">{ten}</h1>{phai}</header>
)
export const Hong = ({ thuLai }: { thuLai: () => void }) => (
  <div class="v-muc" role="alert"><p>Chưa tải được từ, kiểm tra mạng</p><button type="button" class="v-phu" onClick={thuLai}>Thử lại</button></div>
)
export const Chon = ({ ten, muc, dang, chon }: { ten: string; muc: [string, string][]; dang: string; chon: (id: string) => void }) => (
  <div class="v-nhom" role="group" aria-label={ten}>{muc.map(([id, chu]) => <button key={id} type="button" aria-pressed={id === dang} onClick={() => chon(id)}>{chu}</button>)}</div>
)
