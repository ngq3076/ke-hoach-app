// Bản cài trên điện thoại: những phần đã làm xong của app, cộng màn đo nhắc.
import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/latin-600.css'
import '@fontsource/be-vietnam-pro/vietnamese-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-600.css'
import '../../../src/core/ui/nen.css'
import '../../../src/app/khung.css'
import { App } from '@capacitor/app'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { LocalNotifications } from '@capacitor/local-notifications'
import { render } from 'preact'
import { Khung } from '../../../src/app/Khung.tsx'
import { batDongBo } from '../../../src/core/auth/tai-khoan.ts'
import { ngoai, tuXuat } from '../../../src/core/data/sao-luu.ts'
import calendar from '../../../src/modules/calendar/module.json'
import Lich from '../../../src/modules/calendar/Trang.tsx'
import notes from '../../../src/modules/notes/module.json'
import GhiChu from '../../../src/modules/notes/Trang.tsx'
import plan from '../../../src/modules/plan/module.json'
import KeHoach from '../../../src/modules/plan/Trang.tsx'
import today from '../../../src/modules/today/module.json'
import HomNay from '../../../src/modules/today/Trang.tsx'
import tools from '../../../src/modules/tools/module.json'
import TienIch from '../../../src/modules/tools/Trang.tsx'
import vocab from '../../../src/modules/vocab/module.json'
import Hoc from '../../../src/modules/vocab/Trang.tsx'
import Do, { batDauDo } from './do-nhac.tsx'
import { batDauNhacTu, lamMoiTu } from './nhac-tu.ts'
import { batDauNhacViec, lamMoiViec } from './nhac-viec.ts'

if (!location.hash) location.hash = '#/'
const muc = [
  { ...today, tai: async () => ({ default: HomNay }) },
  { ...calendar, tai: async () => ({ default: Lich }) },
  { ...plan, tai: async () => ({ default: KeHoach }) },
  { ...notes, tai: async () => ({ default: GhiChu }) },
  { ...tools, tai: async () => ({ default: TienIch }) },
  { ...vocab, tai: async () => ({ default: Hoc }) },
  { id: 'do', name: 'Đo nhắc', status: 'building', nav: 'tools', routes: ['/do'], tai: async () => ({ default: Do }) },
]
// WebView không tự tải tệp về được: ghi vào bộ nhớ tạm rồi mở bảng chia sẻ của Android.
ngoai.luuTep = async (ten, noiDung) => {
  const { uri } = await Filesystem.writeFile({ path: ten, data: noiDung, directory: Directory.Cache, encoding: Encoding.UTF8 })
  await Share.share({ files: [uri] }).catch((loi) => { if (!/cancel/i.test(String(loi?.message))) throw loi })
}
render(<Khung muc={muc} />, document.getElementById('app')!)
App.addListener('backButton', ({ canGoBack }) => (canGoBack ? history.back() : App.exitApp()))

const chay = async () => {
  await batDauDo()
  await batDauNhacViec()
  await batDauNhacTu()
  // Hỏi quyền một lần, sau khi người dùng đã thấy từ hôm nay. Từ chối thì bật lại ở màn Đo nhắc.
  const { display } = await LocalNotifications.checkPermissions()
  if (display === 'prompt' || display === 'prompt-with-rationale') await LocalNotifications.requestPermissions()
  batDongBo()
  await tuXuat({
    ghi: (ten, noiDung) => Filesystem.writeFile({ path: `KeHoach/${ten}`, data: noiDung, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true }),
    xoa: (ten) => Filesystem.deleteFile({ path: `KeHoach/${ten}`, directory: Directory.Documents }),
  })
  await App.addListener('resume', () => { lamMoiTu(); lamMoiViec() })
}
chay().catch((loi) => console.error(loi))
