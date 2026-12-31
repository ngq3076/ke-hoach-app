// Sự kiện, việc, mốc, ghi chú cất trên máy. Mỗi loại một bảng, đủ trường để đồng bộ ở chặng 5.
import { useEffect, useState } from 'preact/hooks'

export type Loai = 'event' | 'task' | 'milestone' | 'note'
export interface NoiDung {
  loai: Loai
  ten: string
  ngay: string | null
  gio: string | null
  /** Giờ kết thúc, chỉ sự kiện có. */
  den: string | null
  /** Nhắc trước bao nhiêu phút, 0 là đúng giờ. */
  nhac: number[]
  xong: boolean
  /** Việc khó: làm gì trong 10 phút đầu. Trống là việc thường. */
  buoc: string
}
export interface Muc extends NoiDung {
  id: string
  mui: string
  /** Đã hoãn mấy lần kể từ lúc đặt giờ, và giờ nhắc lại nếu đang hoãn. */
  hoan: number
  nhac_lai: number | null
  /** Việc chưa có ngày: nhắc tối chỉ hỏi lại từ ngày này. */
  hoi_lai: string | null
  edited_at: string
  deleted_at: string | null
  /** Còn chờ đẩy lên máy chủ. */
  cho: boolean
}
const BANG: Record<Loai, string> = { event: 'events', task: 'tasks', milestone: 'milestones', note: 'notes' }
const LOAI = Object.keys(BANG) as Loai[]
const THEM = { buoc: '', hoan: 0, nhac_lai: null, hoi_lai: null }
const GIU_XOA = 30 * 86_400_000

const doc = (): Muc[] => LOAI.flatMap((loai) => {
  try {
    const co = JSON.parse(localStorage.getItem(`data_${BANG[loai]}`) ?? '[]')
    return Array.isArray(co) ? co.map((m) => ({ ...THEM, ...m, loai })) : []
  } catch (loi) {
    // Không ghi đè lên dữ liệu đọc không được: giữ một bản để cứu.
    localStorage.setItem(`data_${BANG[loai]}_hong`, localStorage.getItem(`data_${BANG[loai]}`) ?? '')
    console.error(`Bảng ${BANG[loai]} hỏng:`, loi)
    return []
  }
})
let nay: Muc[] | null = null
const nghe = new Set<() => void>()
const tatCa = () => (nay ??= doc())
const ghi = (moi: Muc[]) => {
  const giu = moi.filter((m) => !m.deleted_at || Date.now() - Date.parse(m.deleted_at) < GIU_XOA)
  for (const loai of LOAI) localStorage.setItem(`data_${BANG[loai]}`, JSON.stringify(giu.filter((m) => m.loai === loai)))
  nay = giu
  nghe.forEach((h) => h())
}
const dau = () => ({ edited_at: new Date().toISOString(), cho: true })

export const layMuc = () => tatCa().filter((m) => !m.deleted_at)
export const timMuc = (id: string) => tatCa().find((m) => m.id === id)
export function them(ds: NoiDung[]): Muc[] {
  const moi = ds.map((d): Muc => ({ ...THEM, ...d, id: crypto.randomUUID(), mui: Intl.DateTimeFormat().resolvedOptions().timeZone, deleted_at: null, ...dau() }))
  ghi([...tatCa(), ...moi])
  return moi
}
export type Doi = Partial<NoiDung & Pick<Muc, 'hoan' | 'nhac_lai' | 'hoi_lai'>>
/** Đổi ngày giờ hoặc đánh dấu xong thì bỏ lần hoãn cũ. */
export const sua = (id: string, doi: Doi) => ghi(tatCa().map((m) => {
  if (m.id !== id) return m
  const moi = { ...m, ...doi, ...dau() }, datLai = moi.ngay !== m.ngay || moi.gio !== m.gio || moi.xong !== m.xong
  return datLai ? { ...moi, hoan: doi.hoan ?? 0, nhac_lai: doi.nhac_lai ?? null } : moi
}))
/** Xóa là đánh dấu, khôi phục được trong 30 ngày. */
export const xoa = (id: string) => ghi(tatCa().map((m) => (m.id === id ? { ...m, deleted_at: new Date().toISOString(), ...dau() } : m)))
export const khoiPhuc = (id: string) => ghi(tatCa().map((m) => (m.id === id ? { ...m, deleted_at: null, ...dau() } : m)))
export const theoDoiMuc = (ham: () => void) => (nghe.add(ham), () => { nghe.delete(ham) })
export function useMuc() {
  const [ds, dat] = useState(layMuc)
  useEffect(() => { dat(layMuc()); return theoDoiMuc(() => dat(layMuc())) }, [])
  return ds
}
