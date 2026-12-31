// Những việc người dùng làm được với từ. Màn hình và phần nhắc đều gọi qua đây.
import { type Bo, CAC_BO, type Kho, khoa, tachKhoa } from '../kho/kieu.ts'
import { capNhat, moKho } from '../kho/kho.ts'
import { doi, lay } from '../luu.ts'
import { denHan, ngayCua, tinhBac } from '../on/lich-on.ts'
import { type CaiDat, lapKeHoach } from './chon-tu.ts'

let daHoiMoi = false
/** Mở kho đang cần và chọn từ cho hôm nay cùng mấy ngày tới. */
export async function chuanBi(lamLai = false): Promise<Partial<Record<Bo, Kho>>> {
  const truoc = lay()
  const can = CAC_BO.filter((b) => truoc.caiDat[b].so > 0 || truoc.nhatKy.some((l) => l.bo === b))
  const kho = Object.fromEntries(await Promise.all(can.map(async (b) => [b, await moKho(b)]))) as Partial<Record<Bo, Kho>>
  const { caiDat, keHoach: cu, nhatKy, daBiet } = lay()
  const keHoach = lapKeHoach({ kho, caiDat, cu, daHoc: new Set(nhatKy.map((l) => khoa(l.bo, l.w))), daBiet: new Set(daBiet), homNay: ngayCua(Date.now()), lamLai })
  if (JSON.stringify(keHoach) !== JSON.stringify(cu)) doi({ keHoach })
  if (!daHoiMoi) { daHoiMoi = true; capNhat(can).catch(() => { daHoiMoi = false }) }
  return kho
}
export const tra = (bo: Bo, w: string, nho: boolean) => doi({ nhatKy: [...lay().nhatKy, { bo, w, luc: Date.now(), nho }] })
/** Gộp những lần bấm Nhớ, Quên trên thông báo và widget. Gộp lại lần nữa cũng không sinh dòng trùng. */
export function gopNgoai(tra: { k: string; luc: number; nho: boolean }[]) {
  const { nhatKy } = lay(), co = new Set(nhatKy.map((l) => `${khoa(l.bo, l.w)}@${l.luc}`))
  const moi = tra.filter((t) => !co.has(`${t.k}@${t.luc}`)).map(({ k, luc, nho }) => ({ ...tachKhoa(k), luc, nho }))
  if (moi.length) doi({ nhatKy: [...nhatKy, ...moi] })
}
export const datBiet = async (bo: Bo, w: string) => { doi({ daBiet: [...new Set([...lay().daBiet, khoa(bo, w)])] }); await chuanBi() }
export const chinh = async (caiDat: CaiDat) => { doi({ caiDat }); await chuanBi(true) }

/** Hàng chờ hôm nay của một bộ: từ tới hẹn ôn trước, rồi từ mới chưa đụng tới. */
export function hangHomNay(bo: Bo): { w: string; on: boolean }[] {
  const { nhatKy, daBiet, keHoach } = lay(), homNay = ngayCua(Date.now()), bac = tinhBac(nhatKy), biet = new Set(daBiet)
  const on = denHan(bac, homNay, bo).filter((k) => !biet.has(k)).map((k) => k.slice(3))
  return [...on.map((w) => ({ w, on: true })), ...(keHoach[homNay]?.[bo] ?? []).filter((w) => !bac.has(khoa(bo, w))).map((w) => ({ w, on: false }))]
}
