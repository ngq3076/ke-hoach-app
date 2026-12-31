// Bản cài trên điện thoại: những phần đã làm xong của app, cộng màn đo nhắc.
import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/latin-600.css'
import '@fontsource/be-vietnam-pro/vietnamese-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-600.css'
import '../../../src/core/ui/nen.css'
import '../../../src/app/khung.css'
import { App } from '@capacitor/app'
import { LocalNotifications } from '@capacitor/local-notifications'
import { render } from 'preact'
import { Khung } from '../../../src/app/Khung.tsx'
import notes from '../../../src/modules/notes/module.json'
import GhiChu from '../../../src/modules/notes/Trang.tsx'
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
  { ...notes, tai: async () => ({ default: GhiChu }) },
  { ...vocab, name: 'Học từ', nav: 'main', icon: 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z', tai: async () => ({ default: Hoc }) },
  { ...tools, tai: async () => ({ default: TienIch }) },
  { id: 'do', name: 'Đo nhắc', status: 'building', nav: 'tools', routes: ['/do'], icon: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18', tai: async () => ({ default: Do }) },
]
render(<Khung muc={muc} />, document.getElementById('app')!)
App.addListener('backButton', ({ canGoBack }) => (canGoBack ? history.back() : App.exitApp()))

const chay = async () => {
  await batDauDo()
  await batDauNhacViec()
  await batDauNhacTu()
  // Hỏi quyền một lần, sau khi người dùng đã thấy từ hôm nay. Từ chối thì bật lại ở màn Đo nhắc.
  const { display } = await LocalNotifications.checkPermissions()
  if (display === 'prompt' || display === 'prompt-with-rationale') await LocalNotifications.requestPermissions()
  await App.addListener('resume', () => { lamMoiTu(); lamMoiViec() })
}
chay().catch((loi) => console.error(loi))
