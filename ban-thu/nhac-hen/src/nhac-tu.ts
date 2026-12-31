// Đưa từ của Học tiếng Anh ra thông báo. App tắt thì Android giữ giờ, không có gì chạy nền.
import { LocalNotifications } from '@capacitor/local-notifications'
import { khoa, type Bo, type Kho } from '../../../src/modules/vocab/kho/kieu.ts'
import { duong } from '../../../src/modules/vocab/hoc/duong.ts'
import { chinh, chuanBi } from '../../../src/modules/vocab/hoc/viec.ts'
import { type NhacTu, xepNhac } from '../../../src/modules/vocab/hoc/xep-nhac.ts'
import { doi, lay, theoDoi } from '../../../src/modules/vocab/luu.ts'
import { tinhBac } from '../../../src/modules/vocab/on/lich-on.ts'

const DAU = 1_000_000_000 // số của nhắc từ bắt đầu từ đây, tách hẳn nhắc ở màn đo
const soCua = (luc: number) => DAU + Math.floor(luc / 60_000)
const KHOA_BAM = 'nhac-tu-bam'
const bam: number[] = JSON.parse(localStorage.getItem(KHOA_BAM) ?? '[]')

/** Bao nhiêu nhắc từ đã tới giờ, bao nhiêu lần được bấm: con số quyết định có làm widget không. */
export const demTu = () => { const toi = lay().daGui.filter((g) => g.luc <= Date.now()).length; return `Nhắc từ: ${toi} lần tới giờ, bấm ${bam.length}` }

let kho: Partial<Record<Bo, Kho>> = {}, cuoi: Promise<unknown> = Promise.resolve()
async function xepLai() {
  const { caiDat, keHoach, nhatKy, daBiet, daGui } = lay(), bayGio = Date.now()
  const can = xepNhac({ kho, caiDat, keHoach, bac: tinhBac(nhatKy), daBiet: new Set(daBiet), daGui, bayGio })
  const cho = (await LocalNotifications.getPending()).notifications.filter((n) => n.id >= DAU)
  if (cho.length) await LocalNotifications.cancel({ notifications: cho.map((n) => ({ id: n.id })) })
  if (can.length) await LocalNotifications.schedule({ notifications: can.map((n: NhacTu) => ({
    id: soCua(n.luc), title: n.ten, body: n.than.replace('\n', '. '), largeBody: n.than, channelId: 'tu-vung', autoCancel: true,
    extra: { duong: duong.tu(n.bo, n.w) }, schedule: { at: new Date(n.luc), allowWhileIdle: true },
  })) })
  // Giữ 60 ngày đã qua để đếm, thay phần sắp tới bằng danh sách vừa đặt.
  doi({ daGui: [...daGui.filter((g) => g.luc <= bayGio && g.luc > bayGio - 60 * 86_400_000), ...can.map((n) => ({ luc: n.luc, k: khoa(n.bo, n.w) }))] })
}
/** Lần lượt từng lượt một, để hai lượt không hủy nhầm nhắc của nhau. */
const xep = () => (cuoi = cuoi.then(xepLai).catch((loi) => console.error('Không đặt được nhắc từ:', loi)))

/** Mở app hoặc quay lại app: qua ngày thì chọn từ mới, rồi đặt lại nhắc. */
export async function lamMoiTu() {
  try { kho = await chuanBi() } catch (loi) { return console.error('Chưa mở được kho từ:', loi) }
  await xep()
}

// Cho bài thử tự động: đổi giờ nhắc, xem nhắc đã đặt.
export const thuTu = { datGio: async (gio: string[]) => { await chinh({ ...lay().caiDat, gio }); await lamMoiTu(); return thuTu.daDat() }, daDat: () => lay().daGui.filter((g) => g.luc > Date.now()).map((g) => ({ id: soCua(g.luc), ...g })) }

export async function batDauNhacTu() {
  await LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
    const toi = notification?.extra?.duong
    if (!toi) return
    bam.push(Date.now())
    localStorage.setItem(KHOA_BAM, JSON.stringify(bam))
    location.hash = toi
  })
  let hen: ReturnType<typeof setTimeout> | undefined, truoc = lay()
  theoDoi(() => {
    const nay = lay(), doiKhac = (['caiDat', 'keHoach', 'nhatKy', 'daBiet'] as const).some((k) => nay[k] !== truoc[k])
    truoc = nay
    if (!doiKhac) return
    clearTimeout(hen)
    hen = setTimeout(lamMoiTu, 400) // đang bấm liên tiếp thì đợi xong mới đặt lại một lần
  })
  await lamMoiTu()
}
