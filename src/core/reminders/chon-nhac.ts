// Chọn những lời nhắc cần đặt sẵn trên máy. Android chặn ở 500 báo thức cho mỗi app, nên không đặt hết.
// - Quan trọng (lịch, việc, mốc): đặt càng xa càng tốt, để lâu không mở app vẫn được nhắc.
// - Từ vựng: chỉ đặt trước 7 ngày, và chỉ dùng phần chỗ còn lại.
export type LoaiNhac = 'quan-trong' | 'tu-vung'
export interface Nhac {
  id: number
  luc: number // mili giây
  loai: LoaiNhac
}

export const NGAY = 24 * 60 * 60 * 1000
export const GIOI_HAN = { toiDa: 400, ngayQuanTrong: 60, ngayTuVung: 7 }

export function chonNhac<T extends Nhac>(tatCa: T[], bayGio: number, gioiHan = GIOI_HAN): T[] {
  const trong = (loai: LoaiNhac, ngay: number) =>
    tatCa.filter((n) => n.loai === loai && n.luc > bayGio && n.luc <= bayGio + ngay * NGAY).sort((a, b) => a.luc - b.luc || a.id - b.id)
  const quanTrong = trong('quan-trong', gioiHan.ngayQuanTrong).slice(0, gioiHan.toiDa)
  const tuVung = trong('tu-vung', gioiHan.ngayTuVung).slice(0, gioiHan.toiDa - quanTrong.length)
  return [...quanTrong, ...tuVung].sort((a, b) => a.luc - b.luc || a.id - b.id)
}

/** So cái đang đặt trên máy với cái cần đặt, để chỉ hủy và đặt phần khác nhau. */
export function doiChieu<T extends Nhac>(dangDat: Pick<Nhac, 'id' | 'luc'>[], canDat: T[]): { huy: number[]; dat: T[] } {
  const cu = new Map(dangDat.map((n) => [n.id, n.luc]))
  const moi = new Map(canDat.map((n) => [n.id, n.luc]))
  return {
    huy: [...cu.keys()].filter((id) => !moi.has(id)),
    dat: canDat.filter((n) => cu.get(n.id) !== n.luc),
  }
}
