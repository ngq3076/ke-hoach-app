// Xếp từ vào các giờ nhắc: mỗi giờ một từ, từ ôn và từ mới xen kẽ, từ ôn đi trước.
import { type Bo, CAC_BO, cauDau, type Kho, khoa, nghiaDau, tachKhoa } from '../kho/kieu.ts'
import { type Bac, cong, denHan, lucCua, ngayCua } from '../on/lich-on.ts'
import { type CaiDat, type KeHoach, SO_NGAY } from './chon-tu.ts'

export interface NhacTu { luc: number; bo: Bo; w: string; on: boolean; ten: string; than: string }
export interface VaoNhac { kho: Partial<Record<Bo, Kho>>; caiDat: CaiDat; keHoach: KeHoach; bac: Map<string, Bac>; daBiet: Set<string>; daGui: { luc: number; k: string }[]; bayGio: number }

export function xepNhac({ kho, caiDat, keHoach, bac, daBiet, daGui, bayGio }: VaoNhac): NhacTu[] {
  const ra: NhacTu[] = [], homNay = ngayCua(bayGio), daOn = new Set<string>()
  const gui = new Set(daGui.filter((g) => ngayCua(g.luc) === homNay && g.luc <= bayGio).map((g) => g.k))
  const co = (k: string) => { const { bo, w } = tachKhoa(k); return !!kho[bo]?.theoTen.has(w) && caiDat[bo].so > 0 }
  for (let i = 0; i < SO_NGAY; i++) {
    const ngay = cong(homNay, i), gio = caiDat.gio.map((g) => lucCua(ngay, g)).filter((l) => l > bayGio)
    const moi = CAC_BO.flatMap((b) => (keHoach[ngay]?.[b] ?? []).map((w) => khoa(b, w))).filter((k) => co(k) && bac.get(k)?.ngay !== homNay && !daBiet.has(k))
    // Từ ôn đã xếp ngày trước thì nhường chỗ cho từ chưa xếp.
    const on = denHan(bac, ngay).filter((k) => co(k) && !daBiet.has(k) && !moi.includes(k)).sort((a, b) => Number(daOn.has(a)) - Number(daOn.has(b)))
    const tron: { k: string; on: boolean }[] = []
    for (let j = 0; j < Math.max(on.length, moi.length); j++) {
      if (on[j]) tron.push({ k: on[j], on: true })
      if (moi[j]) tron.push({ k: moi[j], on: false })
    }
    const hang = i ? tron : [...tron.filter((t) => !gui.has(t.k)), ...tron.filter((t) => gui.has(t.k))]
    if (hang.length) gio.forEach((luc, j) => {
      const { k, on: laOn } = hang[j % hang.length], { bo, w } = tachKhoa(k), tu = kho[bo]!.theoTen.get(w)!
      if (laOn) daOn.add(k)
      const cau = cauDau(tu)
      // Từ ôn luôn che nghĩa: thấy sẵn nghĩa thì bấm Nhớ hay Quên đều vô nghĩa.
      ra.push({ luc, bo, w, on: laOn, ten: tu.ipa ? `${w}  /${tu.ipa}/` : w, than: laOn || caiDat.anNghia ? cau : `${nghiaDau(tu)}\n${cau}` })
    })
  }
  return ra
}
