// Nhắc cho lịch, việc, mốc và nhắc tối. App tắt thì Android tự nhắc và ghi lần bấm Xong, Hoãn, Bắt đầu; mở app thì gộp vào.
import { registerPlugin } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { hocKy, mon, tiet } from '../../../src/core/data/lich-hoc.ts'
import { layMuc, sua, them, theoDoiMuc, timMuc } from '../../../src/core/data/muc.ts'
import { layCaiDatNhac, theoDoiCaiDatNhac } from '../../../src/core/reminders/cai-dat.ts'
import { apTra, conNhac, nhacCanDat, nhacToi, type TraViec } from '../../../src/core/reminders/nhac-muc.ts'

interface NhacViec {
  lay(): Promise<{ tra: TraViec[] }>
  dat(vao: { goi: unknown; daGop: number }): Promise<void>
  addListener(ten: 'tra', ham: () => void): Promise<unknown>
}
const NhacViec = registerPlugin<NhacViec>('NhacViec')
const KHOA = 'nhac-viec-gop' // lần bấm cuối đã vào dữ liệu, để không gộp hai lần

let cuoi: Promise<unknown> = Promise.resolve(), dangGop = false
async function gopVaDat() {
  const { tra } = await NhacViec.lay()
  let daGop = Number(localStorage.getItem(KHOA) ?? 0)
  dangGop = true
  try {
    for (const t of tra) if (t.luc > daGop) {
      const m = timMuc(t.muc)
      if (m && !m.deleted_at && !m.xong) sua(m.id, apTra(m, t))
      localStorage.setItem(KHOA, String((daGop = t.luc)))
    }
  } finally { dangGop = false }
  const ds = layMuc(), nay = Date.now(), { toi, gioToi } = layCaiDatNhac()
  await NhacViec.dat({ goi: { nhac: nhacCanDat(ds, nay), toi: toi ? nhacToi(ds, nay, gioToi) : [], con: ds.filter(conNhac).map((m) => m.id) }, daGop })
}
/** Lần lượt từng lượt một. */
export const lamMoiViec = () => (cuoi = cuoi.then(gopVaDat).catch((loi) => console.error('Không đặt được nhắc:', loi)))

// Cho bài thử tự động: thêm một việc nhắc sau `giay` giây.
export const thuViec = {
  them: async (ten: string, giay: number) => { const [m] = them([{ loai: 'task', ten, ngay: null, gio: null, den: null, nhac: [], xong: false, buoc: '' }]), luc = Date.now() + giay * 1000; sua(m.id, { nhac_lai: luc }); await lamMoiViec(); return { id: m.id, hen: luc } },
  tim: async (id: string) => (await lamMoiViec(), timMuc(id)),
}

/** Bản 0.1.10 trở về trước đặt bằng plugin chung, gỡ đi cho khỏi nhắc hai lần. */
async function goNhacCu() {
  const cu = (await LocalNotifications.getPending()).notifications.filter((n) => n.id >= 1_000_000 && n.id < 1_000_000_000)
  if (cu.length) await LocalNotifications.cancel({ notifications: cu.map((n) => ({ id: n.id })) })
}
export async function batDauNhacViec() {
  await NhacViec.addListener('tra', lamMoiViec)
  const khiDoi = () => { if (!dangGop) lamMoiViec() }
  theoDoiMuc(khiDoi)
  theoDoiCaiDatNhac(khiDoi)
  for (const b of [hocKy, mon, tiet]) b.theoDoi(khiDoi) // giờ buổi học theo học kỳ và bảng tiết
  await goNhacCu()
  await lamMoiViec()
}
