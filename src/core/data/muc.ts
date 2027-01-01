// Sự kiện, việc, mốc, ghi chú cất trên máy. Mỗi loại một bảng, đủ trường để đồng bộ ở chặng 5.
import { useEffect, useState } from 'preact/hooks'
import { conGiu, dau, docBang } from './bang.ts'
import type { Lap, Lop, NgoaiLe } from './buoi.ts'
import { type Cach, doiBuoc } from './moc.ts'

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
/** Phần thêm của từng loại; thiếu thì theo `PHU`. */
export interface Phu {
  nhan: string | null
  mon: string | null
  phong: string
  /** Buổi dạy: đứng chính hay trợ giảng. */
  vai: 'chinh' | 'tro' | null
  lap: Lap | null
  /** Ngoại lệ của từng buổi trong chuỗi, theo ngày gốc. */
  ngoai: Record<string, NgoaiLe>
  /** Buổi của môn: tiết đầu, tiết cuối. Giờ lấy từ bảng tiết, ngày theo học kỳ. */
  tiet: [number, number] | null
  lop: Lop | null
  /** Việc là một bước của mốc này; ghi chú gắn với mốc này. */
  moc: string | null
  cach: Cach | null
  /** Nội dung ghi chú, hoặc ghi chú kèm sự kiện. */
  than: string
}
export interface Muc extends NoiDung, Phu {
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
export const PHU: Phu = { nhan: null, mon: null, phong: '', vai: null, lap: null, ngoai: {}, tiet: null, lop: null, moc: null, cach: null, than: '' }
const THEM = { ...PHU, buoc: '', hoan: 0, nhac_lai: null, hoi_lai: null }

const doc = (): Muc[] => LOAI.flatMap((loai) => docBang<Muc>(`data_${BANG[loai]}`).map((m) => ({ ...THEM, ...m, loai })))
let nay: Muc[] | null = null
const nghe = new Set<() => void>()
const tatCa = () => (nay ??= doc())
const ghi = (moi: Muc[]) => {
  const giu = moi.filter(conGiu)
  for (const loai of LOAI) localStorage.setItem(`data_${BANG[loai]}`, JSON.stringify(giu.filter((m) => m.loai === loai)))
  nay = giu
  nghe.forEach((h) => h())
}

export const layMuc = () => tatCa().filter((m) => !m.deleted_at)
export const timMuc = (id: string) => tatCa().find((m) => m.id === id)
export function them(ds: (NoiDung & Partial<Phu>)[]): Muc[] {
  const moi = ds.map((d): Muc => ({ ...THEM, ...d, id: crypto.randomUUID(), mui: Intl.DateTimeFormat().resolvedOptions().timeZone, deleted_at: null, ...dau() }))
  ghi([...tatCa(), ...moi])
  return moi
}
export type Doi = Partial<NoiDung & Phu & Pick<Muc, 'hoan' | 'nhac_lai' | 'hoi_lai'>>
/** Đổi ngày giờ hoặc đánh dấu xong thì bỏ lần hoãn cũ. Dời mốc thì bước chưa xong dời theo; mốc xong thì các bước xong theo. */
export const sua = (id: string, doi: Doi) => {
  const cu = timMuc(id), bayGio = Date.now()
  if (!cu) return
  const thay = (m: Muc, d: Doi): Muc => {
    const moi = { ...m, ...d, ...dau() }, datLai = moi.ngay !== m.ngay || moi.gio !== m.gio || moi.xong !== m.xong
    return datLai ? { ...moi, hoan: d.hoan ?? 0, nhac_lai: d.nhac_lai ?? null } : moi
  }
  const moi = thay(cu, doi), doiGio = moi.ngay !== cu.ngay || moi.gio !== cu.gio, vuaXong = moi.xong && !cu.xong
  ghi(tatCa().map((m) => {
    if (m.id === id) return moi
    if (cu.loai !== 'milestone' || m.loai !== 'task' || m.moc !== id || m.xong || m.deleted_at) return m
    if (vuaXong) return thay(m, { xong: true })
    return doiGio ? thay(m, coNhac(doiBuoc(cu, moi, m, bayGio))) : m
  }))
}
/** Bước có giờ thì nhắc đúng giờ, chưa có giờ thì chưa nhắc. */
export const coNhac = (l: { ngay: string | null; gio: string | null }) => ({ ...l, nhac: l.gio ? [0] : [] })
let xoaLuc = 0
/** Xóa là đánh dấu, khôi phục được trong 30 ngày. Xóa mốc thì các bước đi theo. */
export function xoa(id: string | string[]) {
  const ids = new Set([id].flat())
  xoaLuc = Math.max(Date.now(), xoaLuc + 1) // mỗi lượt xóa một mốc riêng, để khôi phục đúng lượt
  const luc = new Date(xoaLuc).toISOString()
  ghi(tatCa().map((m) => (!m.deleted_at && (ids.has(m.id) || (m.loai === 'task' && m.moc && ids.has(m.moc))) ? { ...m, deleted_at: luc, ...dau() } : m)))
}
/** Khôi phục cả những mục bị xóa cùng một lượt. */
export function khoiPhuc(id: string) {
  const luc = timMuc(id)?.deleted_at
  if (luc) ghi(tatCa().map((m) => (m.deleted_at === luc ? { ...m, deleted_at: null, ...dau() } : m)))
}
export const tatCaMuc = () => tatCa()
/** Đồng bộ và nhập lại dữ liệu: ghi cả danh sách, giữ nguyên lúc sửa. */
export const ghiThangMuc = (ds: Muc[]) => ghi(ds.map((m) => ({ ...THEM, ...m })))
export const theoDoiMuc = (ham: () => void) => (nghe.add(ham), () => { nghe.delete(ham) })
export function useMuc() {
  const [ds, dat] = useState(layMuc)
  useEffect(() => { dat(layMuc()); return theoDoiMuc(() => dat(layMuc())) }, [])
  return ds
}
