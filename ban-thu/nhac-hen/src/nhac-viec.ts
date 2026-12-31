// Nhắc cho lịch, việc, mốc: gửi sẵn vào báo thức của Android. Nút Xong, Hoãn làm ở chặng 4.
import { LocalNotifications } from '@capacitor/local-notifications'
import { layMuc, theoDoiMuc } from '../../../src/core/data/muc.ts'
import { nhacCanDat } from '../../../src/core/reminders/nhac-muc.ts'

const TU = 1_000_000, DEN = 1_000_000_000
let cuoi: Promise<unknown> = Promise.resolve()
async function dat() {
  const can = nhacCanDat(layMuc(), Date.now())
  const cho = (await LocalNotifications.getPending()).notifications.filter((n) => n.id >= TU && n.id < DEN)
  if (cho.length) await LocalNotifications.cancel({ notifications: cho.map((n) => ({ id: n.id })) })
  if (can.length) await LocalNotifications.schedule({ notifications: can.map((n) => ({
    id: n.id, title: n.ten, body: n.than, channelId: 'quan-trong', autoCancel: true, extra: { duong: `#/muc/${n.muc}` }, schedule: { at: new Date(n.luc), allowWhileIdle: true },
  })) })
}
/** Lần lượt từng lượt một, để hai lượt không hủy nhầm nhắc của nhau. */
export const lamMoiViec = () => (cuoi = cuoi.then(dat).catch((loi) => console.error('Không đặt được nhắc:', loi)))

export async function batDauNhacViec() {
  await LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => { if (notification?.extra?.duong) location.hash = notification.extra.duong })
  theoDoiMuc(lamMoiViec)
  await lamMoiViec()
}
