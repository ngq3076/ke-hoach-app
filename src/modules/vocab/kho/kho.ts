// Tải, cất và đọc kho từ. Nơi duy nhất biết kho nằm ở đâu và có hình dạng gì.
// Lần đầu tải một lượt rồi cất trên máy; các lần sau đọc trên máy ngay, bản mới tải nền cho lần mở kế.
import { lay as layLuu } from '../luu.ts'
import type { Bo, ChuDe, Kho, Tu } from './kieu.ts'

const NOI = ['https://cdn.jsdelivr.net/gh/ngq3076/dictionary@main/kho/', 'https://raw.githubusercontent.com/ngq3076/dictionary/main/kho/']
const NGAN = 'vocab-kho', MUC_LUC = 'moi-nhat.json'
interface MucLuc {
  v: string
  topics: Record<string, string>
  packs: { file: string }[]
  it: { groups: Record<string, string>; topics: { id: string; name: string; group: string; file: string }[] }
}
const tepCua = (m: MucLuc, bo: Bo) => (bo === 'en' ? m.packs : m.it.topics).map((g) => g.file)

const moNgan = async () => { try { return await caches.open(NGAN) } catch { return null } }
const layMang = async (tep: string): Promise<Response> => {
  let loi: unknown
  for (const noi of NOI) {
    try {
      const tra = await fetch(noi + tep, { cache: 'no-cache', signal: AbortSignal.timeout(20_000) })
      if (tra.ok) return tra
      loi = new Error(`${tep}: ${tra.status}`)
    } catch (e) { loi = e }
  }
  throw loi
}
/** Đọc trên máy; chưa có thì tải rồi cất. Tên gói mang mã nội dung nên gói đã cất không bao giờ cũ. */
const lay = async (tep: string) => {
  const ngan = await moNgan(), co = await ngan?.match(NOI[0] + tep)
  if (co) return co.json()
  const tra = await layMang(tep)
  await ngan?.put(NOI[0] + tep, tra.clone())
  return tra.json()
}

/** Có bản kho mới thì tải đủ gói trước, đổi mục lục sau cùng: rớt mạng giữa chừng vẫn dùng được bản cũ. */
export async function capNhat(bo: Bo[]) {
  const ngan = await moNgan(), cu = await ngan?.match(NOI[0] + MUC_LUC)
  if (!ngan || !cu) return
  const tra = await layMang(MUC_LUC), moi: MucLuc = await tra.clone().json()
  if (moi.v === ((await cu.json()) as MucLuc).v) return
  const can = bo.flatMap((b) => tepCua(moi, b))
  await Promise.all(can.map(lay))
  await ngan.put(NOI[0] + MUC_LUC, tra)
  const giu = new Set([MUC_LUC, ...tepCua(moi, 'en'), ...tepCua(moi, 'it')].map((t) => NOI[0] + t))
  for (const r of await ngan.keys()) if (!giu.has(r.url)) await ngan.delete(r)
}

const dung = (bo: Bo, tu: Tu[], chuDe: ChuDe[], nhom: [string, string][]): Kho => ({ bo, tu, chuDe, nhom, theoTen: new Map(tu.map((t) => [t.w, t])) })
const daMo = new Map<Bo, Promise<Kho>>()
/** Chưa có mạng lần nào: dùng 120 từ mẫu. Đã học hay đã chọn từ ngoài bộ mẫu thì không dùng, kẻo mất kế hoạch và lịch ôn. */
async function moMau(bo: Bo): Promise<Kho | null> {
  if (bo !== 'en') return null
  const { default: m } = await import('./mau.json'), ra = dung(bo, m.tu as unknown as Tu[], Object.entries(m.chuDe).map(([id, ten]) => ({ id, ten, nhom: '' })), [['', 'Chủ đề']])
  const { nhatKy, keHoach } = layLuu(), can = [...nhatKy.filter((l) => l.bo === bo).map((l) => l.w), ...Object.values(keHoach).flatMap((k) => k[bo] ?? [])]
  return can.every((w) => ra.theoTen.has(w)) ? ra : null
}
/** Mở một bộ từ. Hỏng thì lần gọi sau thử lại từ đầu. */
export function moKho(bo: Bo): Promise<Kho> {
  const co = daMo.get(bo)
  if (co) return co
  const tai = async () => {
    const m: MucLuc = await lay(MUC_LUC)
    const tu = (await Promise.all(tepCua(m, bo).map(lay))).flat() as Tu[]
    return bo === 'en'
      ? dung(bo, tu, Object.entries(m.topics).map(([id, ten]) => ({ id, ten, nhom: '' })), [['', 'Chủ đề']])
      : dung(bo, tu, m.it.topics.map((t) => ({ id: t.id, ten: t.name, nhom: t.group })), Object.entries(m.it.groups))
  }
  const mo = tai().catch(async (loi) => {
    daMo.delete(bo)
    const mau = await moMau(bo)
    if (!mau) throw loi
    return mau
  })
  daMo.set(bo, mo)
  return mo
}
