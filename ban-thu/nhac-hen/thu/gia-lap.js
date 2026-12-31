// Giả lập plugin Android để thử giao diện và logic trong trình duyệt. Không chứng minh được nhắc nổ trên máy thật.
export const may = { quyen: 'prompt', chinhXac: 'granted', pin: false, nen: false, dat: new Map(), hien: new Map(), nghe: {}, kenh: [], tra: [], gui: [], goi: null, viec: null, traViec: [], soLanDat: 0 }
window.may = may
const nn = (o) => ({ notifications: [...o].map((id) => ({ id })) })
export const LocalNotifications = {
  schedule: async ({ notifications: n }) => (n.forEach((x) => may.dat.set(x.id, x)), nn(n.map((x) => x.id))),
  cancel: async ({ notifications: n }) => n.forEach((x) => may.dat.delete(x.id)),
  getPending: async () => nn(may.dat.keys()),
  checkPermissions: async () => ({ display: may.quyen }),
  requestPermissions: async () => ({ display: (may.quyen = 'granted') }),
  checkExactNotificationSetting: async () => ({ exact_alarm: may.chinhXac }),
  changeExactNotificationSetting: async () => ({ exact_alarm: (may.chinhXac = 'granted') }),
  registerActionTypes: async () => {}, createChannel: async (k) => may.kenh.push(k),
  removeDeliveredNotificationsById: async ({ ids }) => ids.forEach((i) => may.hien.delete(i)),
  addListener: async (ten, ham) => ((may.nghe[ten] ??= []).push(ham)),
}
export const Directory = { Cache: 'CACHE' }, Encoding = { UTF8: 'utf8' }
export const Filesystem = { writeFile: async (t) => ((may[t.path.startsWith('KeHoach/') ? 'tuLuu' : 'tep'] = t), { uri: `file://${t.path}` }), deleteFile: async () => {} }
export const Share = { share: async (s) => { may.chiaSe = s } }
export const App = { exitApp: async () => {}, addListener: async (ten, ham) => (may.nghe[ten] = ham) }
// Phần từ vựng ngoài app: chỉ giữ gói và hàng chờ, việc chọn từ do HangTuTest.java kiểm.
const TuVung = {
  lay: async () => ({ tra: [...may.tra], gui: [...may.gui], hen: 0, widget: 1 }),
  dat: async ({ goi, daGop }) => { may.goi = JSON.parse(JSON.stringify(goi)); may.tra = may.tra.filter((t) => t.luc > daGop); may.soLanDat++ },
  themWidget: async () => { may.widget = true },
  addListener: async (ten, ham) => ((may.nghe[ten] ??= []).push(ham)),
}
// Nhắc lịch, việc, mốc: giữ gói và hàng chờ. Luật nổ, hoãn do HangViecTest.java kiểm.
const NhacViec = {
  lay: async () => ({ tra: [...may.traViec] }),
  dat: async ({ goi, daGop }) => { may.viec = JSON.parse(JSON.stringify(goi)); may.traViec = may.traViec.filter((t) => t.luc > daGop) },
  addListener: async (ten, ham) => ((may.nghe[`${ten}Viec`] ??= []).push(ham)),
}
export const registerPlugin = (ten) => ten === 'TuVung' ? TuVung : ten === 'NhacViec' ? NhacViec : ({
  dangHien: async () => ({ nhac: [...may.hien].map(([id, luc]) => ({ id, luc, kenh: 'quan-trong' })) }),
  may: async () => ({ hang: 'Xiaomi', ten: 'Redmi thử', android: '15', khongGioiHanPin: may.pin, chanChayNen: may.nen, moMay: Date.now() - 36e5 }),
  xinKhongGioiHanPin: async () => { may.pin = true }, moCaiDatApp: async () => {},
})
// Giọng đọc: nhớ lại các từ đã đọc; may.khongGiong là máy chưa cài giọng tiếng Anh.
export const TextToSpeech = { isLanguageSupported: async () => ({ supported: !may.khongGiong }), speak: async ({ text }) => { (may.doc ??= []).push(text) }, openInstall: async () => { may.caiGiong = true } }
