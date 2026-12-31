// Cài đặt nhắc hẹn, cất trên máy. Có đồng bộ thì chuyển vào bảng `profiles`.
import { useEffect, useState } from 'preact/hooks'

export interface CaiDatNhac { toi: boolean; gioToi: string }
const KHOA = 'data_nhac_cai_dat', MAC_DINH: CaiDatNhac = { toi: true, gioToi: '21:00' }
const nghe = new Set<() => void>()
export const layCaiDatNhac = (): CaiDatNhac => { try { return { ...MAC_DINH, ...JSON.parse(localStorage.getItem(KHOA) ?? '{}') } } catch { return MAC_DINH } }
export const datCaiDatNhac = (d: Partial<CaiDatNhac>) => { localStorage.setItem(KHOA, JSON.stringify({ ...layCaiDatNhac(), ...d })); nghe.forEach((h) => h()) }
export const theoDoiCaiDatNhac = (h: () => void) => (nghe.add(h), () => { nghe.delete(h) })
export function useCaiDatNhac() {
  const [c, dat] = useState(layCaiDatNhac)
  useEffect(() => theoDoiCaiDatNhac(() => dat(layCaiDatNhac())), [])
  return c
}
