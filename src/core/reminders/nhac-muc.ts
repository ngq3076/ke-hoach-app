// Từ các mục ra gói nhắc gửi cho Android: từng lần nhắc, và nhắc tối. Hàm thuần.
import { type BoiCanh, type Buoi, cacBuoi } from '../data/buoi.ts'
import type { Muc } from '../data/muc.ts'
import { chuNgay, congNgay, lucCua, ngayCua } from '../data/ngay.ts'
import { chonNhac, GIOI_HAN, type Nhac } from './chon-nhac.ts'

export interface NhacMuc extends Nhac { muc: string; la: Muc['loai']; ten: string; than: string; gio: string; buoc: string; hoan: number }
/** Số ổn định cho một lần nhắc, để hai lần trùng giờ của một mục chỉ nổ một. */
export const soNhac = (muc: string, luc: number) => { let h = 2166136261; for (const c of `${muc}:${luc}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return 1_000_000 + ((h >>> 0) % 999_000_000) }
const XA = GIOI_HAN.ngayQuanTrong + 2 // ngày trải lịch lặp
const truoc = (p: number) => (p % 1440 === 0 ? `${p / 1440} ngày` : p % 60 === 0 ? `${p / 60} giờ` : `${p} phút`)
const gioCua = (m: Muc) => (m.gio ? `${m.gio}${m.den ? ` đến ${m.den}` : ''}` : '')
export const conNhac = (m: Muc) => !m.xong && !m.deleted_at && m.loai !== 'note'

export function nhacCanDat(ds: Muc[], bayGio: number, bc?: BoiCanh): NhacMuc[] {
  const ra = new Map<number, NhacMuc>()
  const them = (m: Muc, luc: number, than: string) => { const id = soNhac(m.id, luc); ra.set(id, { id, luc, loai: 'quan-trong', muc: m.id, la: m.loai, ten: m.ten, than, gio: kem(m, gioCua(m)), buoc: m.buoc, hoan: m.hoan }) }
  const tenMoc = new Map(ds.filter((m) => m.loai === 'milestone').map((m) => [m.id, m.ten]))
  const kem = (m: Muc, chu: string) => [chu, m.loai === 'event' ? [m.phong, (m as Buoi).hinh].filter(Boolean).join(', ') : m.moc && tenMoc.get(m.moc)].filter(Boolean).join(', ')
  // Bước cuối trùng giờ mốc ("Nộp") thì chỉ nhắc bước đó.
  const trungBuoc = (m: Muc) => m.loai === 'milestone' && ds.some((b) => b.moc === m.id && conNhac(b) && b.ngay === m.ngay && b.gio === m.gio)
  // Nhắc trước nhiều ngày thì phải nhìn xa thêm chừng đó.
  const xa = XA + Math.ceil(Math.max(0, ...ds.map((m) => (m.loai === 'event' ? Math.max(0, ...m.nhac) : 0))) / 1440), nay = ngayCua(bayGio)
  for (const m of [...ds.filter((m) => conNhac(m) && m.loai !== 'event'), ...cacBuoi(ds, nay, congNgay(nay, xa), bc).filter(conNhac)])
    if (m.ngay && m.gio) for (const p of m.nhac) if (p || !trungBuoc(m)) them(m, lucCua(m.ngay, m.gio) - p * 60_000, kem(m, p ? `Còn ${truoc(p)}: ${m.gio}, ${chuNgay(m.ngay)}` : gioCua(m)))
  for (const m of ds) if (conNhac(m) && m.nhac_lai) them(m, m.nhac_lai, m.hoan < 0 ? 'Hết 10 phút' : kem(m, gioCua(m)))
  return chonNhac([...ra.values()], bayGio)
}

const theoGio = (a: Muc, b: Muc) => `${a.ngay} ${a.gio ?? '99'}`.localeCompare(`${b.ngay} ${b.gio ?? '99'}`)
/** Ba khối của buổi tối: ngày mai, còn dở, và tối đa 3 việc chưa có ngày. */
export function buoiToi(ds: Muc[], ngay: string, bc?: BoiCanh) {
  const con = ds.filter(conNhac), mai = congNgay(ngay, 1)
  return {
    mai: [...con.filter((m) => m.loai !== 'event' && m.ngay === mai), ...cacBuoi(con, mai, mai, bc)].sort(theoGio),
    do: con.filter((m) => m.loai !== 'event' && m.ngay && m.ngay <= ngay).sort(theoGio),
    chua: con.filter((m) => !m.ngay && !m.moc && (!m.hoi_lai || m.hoi_lai <= ngay)).slice(0, 3),
  }
}
export interface NhacToi { luc: number; dong: { muc: string; mai: boolean; chu: string }[] }
const SO_TOI = 14
export function nhacToi(ds: Muc[], bayGio: number, gio: string, bc?: BoiCanh): NhacToi[] {
  return Array.from({ length: SO_TOI }, (_, i) => congNgay(ngayCua(bayGio), i)).flatMap((ngay) => {
    const luc = lucCua(ngay, gio), b = buoiToi(ds, ngay, bc)
    const dong = [...b.mai.map((m) => ({ muc: m.id, mai: true, chu: m.gio ? `${m.gio} ${m.ten}` : m.ten })), ...b.do.map((m) => ({ muc: m.id, mai: false, chu: `Chưa xong: ${m.ten}` })), ...b.chua.map((m) => ({ muc: m.id, mai: false, chu: `Chưa có ngày: ${m.ten}` }))]
    return luc > bayGio && dong.length ? [{ luc, dong }] : []
  })
}

export interface TraViec { muc: string; viec: 'xong' | 'hoan' | 'batdau'; luc: number; den?: number }
/** Một lần bấm trên thông báo đổi mục thế nào. hoan = -1 nghĩa là đang làm 10 phút đầu. */
export const apTra = (m: Muc, t: TraViec) => (t.viec === 'xong' ? { xong: true } : t.viec === 'hoan' ? { hoan: m.hoan + 1, nhac_lai: t.den ?? null } : { hoan: -1, nhac_lai: t.den ?? null })
