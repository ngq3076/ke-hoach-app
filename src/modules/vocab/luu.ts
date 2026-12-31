// Chỗ cất tạm trên máy, một khóa cho mỗi bảng ở MODULE.md. Có dịch vụ `data` thì chỉ đổi tệp này.
import { useEffect, useState } from 'preact/hooks'
import type { LanOn } from './on/lich-on.ts'
import { type CaiDat, type KeHoach, MAC_DINH } from './hoc/chon-tu.ts'

export interface TrangThai {
  caiDat: CaiDat
  keHoach: KeHoach
  nhatKy: LanOn[]
  daBiet: string[]
  /** Những thông báo đã đặt, để biết hôm nay từ nào đã hiện. */
  daGui: { luc: number; k: string }[]
}
const KHOA: Record<keyof TrangThai, string> = { caiDat: 'vocab_settings', keHoach: 'vocab_days', nhatKy: 'vocab_reviews', daBiet: 'vocab_words', daGui: 'vocab_sent' }
const TRONG: TrangThai = { caiDat: MAC_DINH, keHoach: {}, nhatKy: [], daBiet: [], daGui: [] }

const doc = (): TrangThai => {
  const ra: Record<string, unknown> = {}
  for (const [ten, khoa] of Object.entries(KHOA)) {
    const san = TRONG[ten as keyof TrangThai]
    try {
      const co = JSON.parse(localStorage.getItem(khoa) ?? 'null')
      ra[ten] = Array.isArray(san) ? (Array.isArray(co) ? co : san) : { ...san, ...co }
    } catch { ra[ten] = san }
  }
  return ra as unknown as TrangThai
}
let nay: TrangThai | null = null
const nghe = new Set<() => void>()
export const lay = () => (nay ??= doc())
export function doi(moi: Partial<TrangThai>) {
  nay = { ...lay(), ...moi }
  for (const ten of Object.keys(moi) as (keyof TrangThai)[]) localStorage.setItem(KHOA[ten], JSON.stringify(nay[ten]))
  nghe.forEach((h) => h())
}
export const theoDoi = (ham: () => void) => (nghe.add(ham), () => { nghe.delete(ham) })
export const docLai = () => { nay = null; nghe.forEach((h) => h()) }
export function useLuu() {
  const [t, dat] = useState(lay)
  useEffect(() => { dat(lay()); return theoDoi(() => dat(lay())) }, [])
  return t
}
