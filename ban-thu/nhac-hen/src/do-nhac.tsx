// Màn đo nhắc: đặt nhắc, đóng app, xem nổ lệch bao nhiêu. Chỉ có ở bản thử.
import { App } from '@capacitor/app'
import { registerPlugin } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { useEffect } from 'preact/hooks'
import { chonNhac, type LoaiNhac, type Nhac } from '../../../src/core/reminders/chon-nhac.ts'
import { demTu, thuTu } from './nhac-tu.ts'
import { thuViec } from './nhac-viec.ts'
import './do-nhac.css'

interface DoNhac {
  dangHien(): Promise<{ nhac: { id: number; luc: number; kenh: string }[] }>
  may(): Promise<{ hang: string; ten: string; android: string; khongGioiHanPin: boolean; chanChayNen: boolean; moMay: number }>
  xinKhongGioiHanPin(): Promise<void>
  moCaiDatApp(): Promise<void>
}
const DoNhac = registerPlugin<DoNhac>('DoNhac')

interface Lan extends Nhac {
  dat: number
  no?: number // lúc nổ, do hệ thống ghi
  thay?: boolean // không đo được giờ nổ thì hỏi người dùng
  bam?: string
}
const KHOA = 'thu-nhac'
let lan: Lan[] = JSON.parse(localStorage.getItem(KHOA) ?? '[]')
const luu = () => localStorage.setItem(KHOA, JSON.stringify(lan))
const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const gio = (ms: number, giay = false) => new Date(ms).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', ...(giay && { second: '2-digit' }) })
const dangMo = () => !!el('ket') // màn đo có đang hiện không
const bao = (chu: string) => { if (dangMo()) el('bao').textContent = chu }
const PHUT = 60_000, CHO = 2 * PHUT // quá 2 phút mà chưa thấy thì coi là chưa nổ

const KENH = [
  { id: 'quan-trong', name: 'Lịch, việc và mốc', description: 'Nhắc cần thấy ngay', importance: 4 as const, visibility: 1 as const, vibration: true },
  // Mức 4 mới hiện nổi. Muốn nổi mà không kêu thì phải gắn một tệp tiếng im lặng (res/raw/im_lang.wav).
  { id: 'tu-vung', name: 'Từ vựng', description: 'Hiện nổi, không kêu', importance: 4 as const, visibility: 1 as const, sound: 'im_lang.wav', vibration: false },
]
const TIEU_DE: Record<LoaiNhac, string> = { 'quan-trong': 'Nhắc thử', 'tu-vung': 'evolution: sự tiến hóa' }

async function dat(luc: number[], loai: LoaiNhac) {
  const dangCho = lan.filter((n) => n.luc > Date.now()).map((n) => n.id)
  const dau = Math.max(0, ...lan.map((n) => n.id)) + 1
  const moi: Lan[] = luc.map((l, i) => ({ id: dau + i, luc: l, loai, dat: Date.now() }))
  const nen = new Set(chonNhac([...lan.filter((n) => dangCho.includes(n.id)), ...moi], Date.now()).map((n) => n.id))
  const can = moi.filter((n) => nen.has(n.id))
  if (!can.length) return bao('Giờ này đã qua hoặc quá xa, chọn giờ khác.')
  const ket = await LocalNotifications.schedule({
    notifications: can.map((n) => ({
      id: n.id,
      title: TIEU_DE[n.loai],
      body: `Hẹn lúc ${gio(n.luc)}. Mở app để đo.`,
      channelId: n.loai,
      actionTypeId: n.loai === 'quan-trong' ? 'nhac' : undefined,
      autoCancel: false,
      schedule: { at: new Date(n.luc), allowWhileIdle: true },
    })),
  })
  lan.push(...can)
  luu()
  bao(ket.warning ? 'Đã đặt, nhưng máy chưa cho báo thức chính xác nên có thể trễ.' : `Đã đặt ${can.length} nhắc. Đóng hẳn app rồi chờ.`)
  await ve()
}

async function doGioNo() {
  const nhac = (await DoNhac.dangHien()).nhac.filter((n) => lan.some((l) => l.id === n.id)) // không đụng nhắc từ thật
  for (const n of nhac) {
    const l = lan.find((x) => x.id === n.id)
    if (l && l.no === undefined) l.no = n.luc
  }
  luu()
  if (nhac.length) await LocalNotifications.removeDeliveredNotificationsById({ ids: nhac.map((n) => n.id) })
}

const lech = (n: Lan) => {
  const s = Math.round((n.no! - n.luc) / 1000)
  return s < 60 ? `lệch ${s} giây` : `trễ ${Math.round(s / 60)} phút`
}
const ketQua = (n: Lan): [string, string] => {
  if (n.no !== undefined) return [`Nổ lúc ${gio(n.no, true)}, ${lech(n)}`, n.no - n.luc <= PHUT ? 'tot' : 'xau']
  if (n.thay === true || n.bam) return ['Có nổ, không đo được giờ', 'tot']
  if (n.thay === false) return ['Không nổ', 'xau']
  return n.luc + CHO > Date.now() ? ['Đang chờ', ''] : ['Bạn có thấy nhắc này không?', 'xau']
}

type Dong = { ten: string; mota: string; lop?: string; nut?: [string, () => unknown][] }
const veDong = (cho: string, dong: Dong[]) =>
  el(cho).replaceChildren(...dong.map(({ ten, mota, lop = '', nut = [] }) => {
    const d = document.createElement('div'), trai = document.createElement('div'), phai = document.createElement('div')
    d.className = 'dong'
    trai.append(Object.assign(document.createElement('strong'), { textContent: ten }), Object.assign(document.createElement('span'), { textContent: mota, className: lop || 'phu' }))
    phai.style.cssText = 'display:flex;gap:8px;flex-shrink:0;white-space:nowrap'
    phai.append(...nut.map(([chu, lam]) => Object.assign(document.createElement('button'), { textContent: chu, onclick: lam })))
    d.append(trai, phai)
    return d
  }))

async function trangThai() {
  const [quyen, chinhXac, may] = await Promise.all([LocalNotifications.checkPermissions(), LocalNotifications.checkExactNotificationSetting(), DoNhac.may()])
  return { thongBao: quyen.display === 'granted', chinhXac: chinhXac.exact_alarm === 'granted', ...may }
}
async function ve() {
  if (!dangMo()) return
  const t = await trangThai()
  if (!dangMo()) return
  const muc = (ten: string, tot: boolean, xau: string, nut: string, lam: () => unknown): Dong => ({ ten, mota: tot ? 'Ổn' : xau, lop: tot ? 'tot' : 'xau', nut: tot ? [] : [[nut, async () => (await lam(), ve())]] })
  veDong('quyen', [
    muc('Thông báo', t.thongBao, 'Đang tắt, sẽ không có nhắc nào', 'Bật', async () => {
      const kq = await LocalNotifications.requestPermissions()
      if (kq.display !== 'granted') await DoNhac.moCaiDatApp()
    }),
    muc('Báo thức chính xác', t.chinhXac, 'Chưa bật, nhắc có thể trễ', 'Bật', () => LocalNotifications.changeExactNotificationSetting()),
    muc('Không giới hạn pin', t.khongGioiHanPin, 'Máy có thể tắt nhắc để tiết kiệm pin', 'Cho phép', () => DoNhac.xinKhongGioiHanPin()),
    muc('Chạy nền', !t.chanChayNen, 'Đang bị hạn chế', 'Mở cài đặt', () => DoNhac.moCaiDatApp()),
    { ten: `${t.hang} ${t.ten}`, mota: `Android ${t.android}. Hãng nào có mục "Tự khởi chạy" thì bật cho app này.`, nut: [['Cài đặt', () => DoNhac.moCaiDatApp()]] },
  ])
  const theo = [...lan].sort((a, b) => b.luc - a.luc)
  veDong('ket', theo.length ? theo.map((n) => {
    const [mota, lop] = ketQua(n)
    const hoi = n.no === undefined && n.thay === undefined && !n.bam && n.luc + CHO <= Date.now()
    const tra = (thay: boolean) => () => ((n.thay = thay), luu(), ve())
    return { ten: `${gio(n.luc)} · ${n.loai === 'quan-trong' ? 'quan trọng' : 'từ vựng'}`, mota: n.bam ? `${mota}. Đã bấm ${n.bam}` : mota, lop, nut: hoi ? [['Có', tra(true)], ['Không', tra(false)]] : [] }
  }) : [{ ten: 'Chưa có lần thử nào', mota: 'Đặt nhắc 1 phút để bắt đầu.' }])
}

async function banKetQua() {
  const t = await trangThai(), co = (b: boolean) => (b ? 'ổn' : 'CHƯA')
  return [`${t.hang} ${t.ten}, Android ${t.android}`, `Thông báo ${co(t.thongBao)}, chính xác ${co(t.chinhXac)}, pin ${co(t.khongGioiHanPin)}, chạy nền ${co(!t.chanChayNen)}, mở máy ${gio(t.moMay)}`, demTu(),
    ...[...lan].sort((a, b) => a.luc - b.luc).map((n) => `${gio(n.luc)} ${n.loai}, đặt trước ${Math.round((n.luc - n.dat) / PHUT)} phút: ${ketQua(n)[0]}${n.bam ? `, bấm ${n.bam}` : ''}`)].join('\n')
}

const loai = () => document.querySelector<HTMLInputElement>('input[name=loai]:checked')!.value as LoaiNhac
const thu = (lam: () => Promise<unknown>) => () => lam().catch((loi) => bao(`Lỗi: ${loi?.message ?? loi}`))
const lamMoi = thu(async () => (await doGioNo(), await ve()))
/** Chạy một lần lúc mở app, dù đang ở màn nào. */
export async function batDauDo() {
  await LocalNotifications.registerActionTypes({ types: [{ id: 'nhac', actions: [{ id: 'xong', title: 'Xong' }, { id: 'hoan', title: 'Hoãn 15 phút' }] }] })
  for (const k of KENH) await LocalNotifications.createChannel(k)
  // Bấm nút thì thông báo biến mất trước khi kịp đo, nên chỉ biết là có nổ.
  await LocalNotifications.addListener('localNotificationActionPerformed', async ({ actionId, notification }) => {
    const n = lan.find((x) => x.id === notification?.id)
    if (n) (n.bam = { xong: 'Xong', hoan: 'Hoãn 15 phút' }[actionId] ?? 'nhắc'), luu()
    if (actionId === 'hoan') await dat([Date.now() + 15 * PHUT], 'quan-trong')
    await lamMoi()
  })
  await App.addListener('resume', lamMoi)
  setInterval(() => document.visibilityState === 'visible' && lamMoi(), 5000)
  await lamMoi()
}
// Cho bài thử tự động trên máy ảo gọi vào.
Object.assign(window, { thu: { dat, lan: () => lan, doGioNo, trangThai, banKetQua, tu: thuTu, viec: thuViec } })

const noi = () => {
  document.querySelectorAll<HTMLButtonElement>('[data-phut]').forEach((b) => (b.onclick = thu(() => dat([Date.now() + Number(b.dataset.phut) * PHUT], loai()))))
  el('dem').onclick = thu(() => dat([30, 60, 120, 240, 360, 480].map((p) => Date.now() + p * PHUT), 'quan-trong'))
  el<HTMLFormElement>('chon').onsubmit = (e) => (e.preventDefault(), thu(() => dat([new Date(el<HTMLInputElement>('gio').value).getTime()], loai()))())
  el('chep').onclick = thu(async () => (await navigator.clipboard.writeText(await banKetQua()), bao('Đã chép. Dán vào chat để gửi.')))
  el('xoa').onclick = thu(async () => {
    if (!confirm('Xóa mọi nhắc đã đặt và kết quả?')) return
    if (lan.length) await LocalNotifications.cancel({ notifications: lan.map((n) => ({ id: n.id })) })
    lan = []
    luu()
    await ve()
  })
  lamMoi()
}
const THAN = `<h1>Đo nhắc</h1>
<p class="phu">Đặt nhắc, đóng hẳn app, chờ tới giờ. Thấy nhắc thì mở lại app để đo lệch bao nhiêu, đừng gạt nhắc đi trước.</p>
<h2>1. Máy có đang chặn nhắc không</h2>
<div class="the" id="quyen"></div>
<h2>2. Đặt nhắc</h2>
<fieldset><legend class="phu">Loại nhắc</legend>
  <label><input type="radio" name="loai" value="quan-trong" checked> Quan trọng</label>
  <label><input type="radio" name="loai" value="tu-vung"> Từ vựng</label></fieldset>
<div class="luoi"><button data-phut="1">1 phút</button><button data-phut="15">15 phút</button><button data-phut="60">1 giờ</button></div>
<form class="hang" id="chon"><input type="datetime-local" id="gio" aria-label="Giờ nhắc" required><button>Đặt</button></form>
<button class="chinh" id="dem">Thử qua đêm: 6 nhắc trong 8 giờ</button>
<p id="bao" class="phu" role="status" style="margin-top:8px"></p>
<h2>3. Kết quả</h2>
<div class="the" id="ket"></div>
<div class="hang" style="margin-top:12px"><button id="chep" style="flex:1">Chép kết quả</button><button id="xoa" style="flex:1">Xóa hết</button></div>`
export default function Do() {
  useEffect(noi, [])
  return <div class="do" dangerouslySetInnerHTML={{ __html: THAN }} />
}
