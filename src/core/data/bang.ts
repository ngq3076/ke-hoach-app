// Một bảng cất trên máy, đủ trường để đồng bộ: id, lúc sửa, dấu xóa, còn chờ đẩy lên. Nhãn, học kỳ, môn, mẫu, ý tưởng dùng chung cách này.
import { useEffect, useState } from 'preact/hooks'

export interface Dong { id: string; edited_at: string; deleted_at: string | null; cho: boolean }
export const GIU_XOA = 30 * 86_400_000 // thùng rác giữ 30 ngày
const DAU_TIEN = '2000-01-01T00:00:00.000Z' // dữ liệu có sẵn luôn thua bản người dùng đã sửa
export const conGiu = (m: { deleted_at: string | null }) => !m.deleted_at || Date.now() - Date.parse(m.deleted_at) < GIU_XOA
export const dau = () => ({ edited_at: new Date().toISOString(), cho: true })

/** Đọc một bảng. Hỏng thì giữ một bản `_hong` để cứu, không ghi đè mất. */
export function docBang<T>(khoa: string, macDinh: T[] = []): T[] {
  const chuoi = localStorage.getItem(khoa)
  if (chuoi === null) return macDinh
  try {
    const co = JSON.parse(chuoi)
    if (Array.isArray(co)) return co
    throw new Error('không phải danh sách')
  } catch (loi) {
    localStorage.setItem(`${khoa}_hong`, chuoi)
    console.error(`Bảng ${khoa} hỏng:`, loi)
    return macDinh
  }
}

export interface Bang<T> {
  themSan(ds: (T & { id: string })[]): void
  khoa: string
  tatCa(): (T & Dong)[]
  lay(): (T & Dong)[]
  tim(id: string | null | undefined): (T & Dong) | undefined
  them(d: T): T & Dong
  sua(id: string, d: Partial<T>): void
  /** Đánh dấu xóa, trả về hàm hoàn tác. */
  xoa(id: string): () => void
  khoiPhuc(id: string): void
  ghiThang(ds: (T & Dong)[]): void
  theoDoi(h: () => void): () => void
  dung(): (T & Dong)[]
}
/** Mọi bảng đã mở, để đồng bộ, xuất dữ liệu và thùng rác đi qua hết mà không cần biết tên từng tiện ích. */
export const cacBang = new Map<string, Bang<any>>()

export function bang<T extends object>(khoa: string, coSan: (T & { id: string })[] = [], xep?: (a: T, b: T) => number): Bang<T> {
  type D = T & Dong
  const co = cacBang.get(khoa)
  // Đồng bộ hay thùng rác có thể mở bảng trước tiện ích: lúc đó mới biết dòng có sẵn.
  if (co) { co.themSan(coSan); return co }
  let nay: D[] | null = null
  const nghe = new Set<() => void>()
  const san = (ds: typeof coSan) => ds.map((d) => ({ ...d, edited_at: DAU_TIEN, deleted_at: null, cho: false }) as D)
  const idSan = new Set(coSan.map((d) => d.id))
  const du = (ds: D[]) => { const c = new Set(ds.map((d) => d.id)); return [...san(coSan).filter((d) => !c.has(d.id)), ...ds] }
  const tatCa = () => (nay ??= du(docBang<D>(khoa)))
  // Dòng có sẵn đã xóa thì giữ dấu xóa mãi, không thì nó tự mọc lại.
  const ghiThang = (ds: D[]) => { nay = ds.filter((d) => conGiu(d) || idSan.has(d.id)); localStorage.setItem(khoa, JSON.stringify(nay)); nghe.forEach((h) => h()) }
  const doi = (id: string, d: object) => ghiThang(tatCa().map((m) => (m.id === id ? { ...m, ...d, ...dau() } : m)))
  const lay = () => { const ds = tatCa().filter((m) => !m.deleted_at); return xep ? ds.sort(xep) : ds }
  const theoDoi = (h: () => void) => (nghe.add(h), () => { nghe.delete(h) })
  const b: Bang<T> = {
    themSan: (ds) => { const moi = ds.filter((d) => !idSan.has(d.id)); if (!moi.length) return; coSan = [...coSan, ...moi]; moi.forEach((d) => idSan.add(d.id)); nay = nay && du(nay) },
    khoa, tatCa, lay, ghiThang, theoDoi,
    tim: (id) => (id ? lay().find((m) => m.id === id) : undefined),
    them: (d) => { const m = { ...d, id: crypto.randomUUID(), deleted_at: null, ...dau() } as D; ghiThang([...tatCa(), m]); return m },
    sua: doi,
    xoa: (id) => { doi(id, { deleted_at: new Date().toISOString() }); return () => b.khoiPhuc(id) },
    khoiPhuc: (id) => doi(id, { deleted_at: null }),
    dung: () => { const [ds, dat] = useState(lay); useEffect(() => { dat(lay()); return theoDoi(() => dat(lay())) }, []); return ds },
  }
  cacBang.set(khoa, b)
  return b
}
