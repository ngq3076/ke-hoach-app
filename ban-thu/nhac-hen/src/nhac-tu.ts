// Đưa từ của Học tiếng Anh ra thông báo và widget. App tắt thì Android tự chọn từ và ghi lần bấm, không có gì chạy nền.
import { registerPlugin } from '@capacitor/core'
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import { LocalNotifications } from '@capacitor/local-notifications'
import { goiNgoai } from '../../../src/modules/vocab/hoc/goi-ngoai.ts'
import { ngoai } from '../../../src/modules/vocab/hoc/ngoai.ts'
import { chinh, chuanBi, gopNgoai } from '../../../src/modules/vocab/hoc/viec.ts'
import { doi, lay, theoDoi } from '../../../src/modules/vocab/luu.ts'
import { ngayCua, tinhBac } from '../../../src/modules/vocab/on/lich-on.ts'

interface Tra { k: string; luc: number; nho: boolean; nguon: 'nhac' | 'widget' }
interface TuVung {
  lay(): Promise<{ tra: Tra[]; gui: { k: string; luc: number }[]; hen: number; widget: number }>
  dat(vao: { goi: unknown; daGop: number }): Promise<void>
  themWidget(): Promise<void>
  addListener(ten: 'mo', ham: (e: { duong: string; tu: string }) => void): Promise<unknown>
  addListener(ten: 'tra', ham: () => void): Promise<unknown>
}
const TuVung = registerPlugin<TuVung>('TuVung')

const KHOA_BAM = 'nhac-tu-bam', KHOA_DEM = 'nhac-tu-dem'
const bam: number[] = JSON.parse(localStorage.getItem(KHOA_BAM) ?? '[]')
const dem: Record<Tra['nguon'], number> = { nhac: 0, widget: 0, ...JSON.parse(localStorage.getItem(KHOA_DEM) ?? '{}') }

export const demTu = () => `Nhắc từ: ${lay().daGui.length} lần tới giờ, mở app ${bam.length}, bấm nút ${dem.nhac}; widget ${dem.widget}`

let cuoi: Promise<unknown> = Promise.resolve()
async function gopVaDat() {
  const { tra, gui } = await TuVung.lay(), daCo = new Set(lay().nhatKy.map((l) => `${l.bo}:${l.w}@${l.luc}`)), guiCu = new Set(lay().daGui.map((g) => g.luc))
  for (const t of tra) if (!daCo.has(`${t.k}@${t.luc}`)) dem[t.nguon]++
  localStorage.setItem(KHOA_DEM, JSON.stringify(dem))
  gopNgoai(tra)
  const nay = Date.now(), guiMoi = gui.filter((g) => !guiCu.has(g.luc)), tuongLai = lay().daGui.some((g) => g.luc > nay)
  // Bản trước ghi cả nhắc chưa tới giờ, bỏ đi cho khỏi đếm sai. Giữ 60 ngày.
  if (guiMoi.length || tuongLai) doi({ daGui: [...lay().daGui.filter((g) => g.luc <= nay && g.luc > nay - 60 * 86_400_000), ...guiMoi] })
  const kho = await chuanBi(), { caiDat, keHoach, nhatKy, daBiet } = lay()
  await TuVung.dat({ goi: goiNgoai({ kho, caiDat, keHoach, bac: tinhBac(nhatKy), daBiet: new Set(daBiet), homNay: ngayCua(nay) }), daGop: Math.max(0, ...tra.map((t) => t.luc), ...gui.map((g) => g.luc)) })
}
/** Mở app, quay lại app, hoặc vừa trả lời: gộp lần bấm ngoài app rồi gửi gói từ mới. Lần lượt từng lượt một. */
export const lamMoiTu = () => (cuoi = cuoi.then(gopVaDat).catch((loi) => console.error('Chưa gửi được từ ra ngoài app:', loi)))

// Cho bài thử tự động.
export const thuTu = { datGio: async (gio: string[]) => { await chinh({ ...lay().caiDat, gio }); await lamMoiTu(); return TuVung.lay() }, lay: () => TuVung.lay(), nhatKy: () => lay().nhatKy, themWidget: () => TuVung.themWidget() }

/** Bản 0.1.6 trở về trước đặt nhắc từ bằng plugin chung, gỡ đi cho khỏi nhắc hai lần. */
async function goNhacCu() {
  const cu = (await LocalNotifications.getPending()).notifications.filter((n) => n.id >= 1_000_000_000)
  if (cu.length) await LocalNotifications.cancel({ notifications: cu.map((n) => ({ id: n.id })) })
}

export async function batDauNhacTu() {
  ngoai.themWidget = () => TuVung.themWidget()
  ngoai.doc = async (w) => {
    for (const lang of ['en-GB', 'en-US']) if ((await TextToSpeech.isLanguageSupported({ lang })).supported) return TextToSpeech.speak({ text: w, lang, category: 'playback' })
    throw new Error('Máy chưa có giọng tiếng Anh')
  }
  ngoai.caiGiong = () => TextToSpeech.openInstall()
  await TuVung.addListener('mo', ({ duong, tu }) => {
    if (tu === 'nhac') localStorage.setItem(KHOA_BAM, JSON.stringify((bam.push(Date.now()), bam)))
    location.hash = duong
  })
  await TuVung.addListener('tra', lamMoiTu)
  let hen: ReturnType<typeof setTimeout> | undefined, truoc = lay()
  theoDoi(() => {
    const nay = lay(), doiKhac = (['caiDat', 'keHoach', 'nhatKy', 'daBiet'] as const).some((k) => nay[k] !== truoc[k])
    truoc = nay
    if (!doiKhac) return
    clearTimeout(hen)
    hen = setTimeout(lamMoiTu, 400) // đang bấm liên tiếp thì đợi xong mới gửi một lần
  })
  await goNhacCu()
  await lamMoiTu()
}
