// Thử nhắc trên máy ảo Android: tắt app, ngủ sâu (Doze), khởi động lại. Chạy trong GitHub Actions, hoặc tay khi có adb.
//   node thu-may-ao.mjs <đường dẫn apk> [widget]    thêm chữ widget thì chỉ thử widget, khoảng 1 phút
import { execFileSync } from 'node:child_process'
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as cho } from 'node:timers/promises'

const APP = 'vn.kehoach.thunhac'
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', timeout: 180_000 }).trim()
const sh = (lenh) => adb('shell', lenh)
const gioMay = () => Number(sh('date +%s%3N'))
const dangHien = () => [...sh('cmd notification list').matchAll(new RegExp(`\\|${APP.replaceAll('.', '\\.')}\\|(-?\\d+)\\|`, 'g'))].map((m) => Number(m[1]))
const CHI = process.argv[3] // chỉ chạy một phần, để sửa cho nhanh
const ket = []
// biet: lỗi đã biết, chờ làm sau; vẫn ghi ra nhưng không chặn việc đăng bản cài.
const ghi = (ten, dat, chitiet, biet = false) => (ket.push({ ten, dat, chitiet, biet }), console.log(`${dat ? 'ĐẠT ' : biet ? '::warning::ĐÃ BIẾT, chưa đạt' : 'TRƯỢT'} ${ten}: ${chitiet}`))

// Gọi hàm trong trang qua cổng gỡ lỗi của WebView (bản debug mở sẵn).
async function goi(bieuThuc) {
  for (let lan = 0; lan < 40; lan++) {
    try {
      const pid = sh(`pidof ${APP}`).split(' ')[0]
      adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`)
      const trang = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page')
      const ws = new WebSocket(trang.webSocketDebuggerUrl)
      await new Promise((r, x) => ((ws.onopen = r), (ws.onerror = x)))
      const tra = await new Promise((r) => {
        ws.onmessage = (e) => r(JSON.parse(e.data))
        ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: `(async()=>{if(!window.thu)throw 'chưa sẵn sàng';return JSON.stringify(await (${bieuThuc}))})()`, awaitPromise: true, returnByValue: true } }))
      })
      ws.close()
      if (tra.result?.exceptionDetails) throw new Error(tra.result.exceptionDetails.exception?.description ?? tra.result.exceptionDetails.exception?.value ?? 'lỗi trong trang')
      return JSON.parse(tra.result.result.value ?? 'null')
    } catch (loi) {
      if (lan === 39) throw loi
      await cho(1500)
    }
  }
}
const moApp = () => sh(`am start -W -n ${APP}/.MainActivity`)
// Về màn chính rồi giết tiến trình, giống lúc hệ thống dọn app.
async function tatApp() {
  sh('input keyevent KEYCODE_HOME')
  await cho(3000)
  sh(`am kill ${APP}`)
  await cho(1500)
  let con = ''
  try { con = sh(`pidof ${APP}`) } catch {}
  return con === ''
}
async function doiNo(id, hen, toiDa) {
  while (gioMay() < hen + toiDa) {
    if (dangHien().includes(id)) return gioMay() - hen
    await cho(700)
  }
  return null
}
async function datNhac(giay, loai = 'quan-trong') {
  moApp()
  const hen = await goi(`(async()=>{const t=Date.now()+${giay * 1000};await thu.dat([t],'${loai}');return t})()`)
  const lan = await goi('thu.lan()')
  return { hen, id: lan.at(-1).id }
}
const chuaNo = (ten, id) => !dangHien().includes(id) || (ghi(ten, false, 'nổ sớm trước giờ hẹn'), false)

adb('install', '-r', '-g', process.argv[2])
const android = sh('getprop ro.build.version.release')
sh('svc power stayon false')
moApp()
const t = await goi('thu.trangThai()')
ghi('quyền', t.thongBao && t.chinhXac, `thông báo ${t.thongBao}, báo thức chính xác ${t.chinhXac} (không phải xin tay)`)
// Máy ảo vừa bật còn bận nhiều việc nền, hẹn giờ lúc đó trễ hơn chục giây. Đợi nó rảnh rồi mới đo.
const nhan = Number(sh('nproc')), tai = () => Number(sh('cat /proc/loadavg').split(' ')[0])
for (let i = 0; i < 24 && tai() > nhan; i++) await cho(5000)
console.log(`Tải của máy trước khi đo: ${tai()} trên ${nhan} nhân`)
// Kênh tạo ngay sau khi trang chạy, máy ảo chậm thì đợi thêm một chút.
let muc = {}
for (let i = 0; i < 10 && Object.keys(muc).length < 2; i++) {
  if (i) await cho(1000)
  muc = Object.fromEntries([...sh('dumpsys notification').matchAll(/mId='(quan-trong|tu-vung)'[^\n]*?mImportance=(\d)/g)].map((k) => [k[1], Number(k[2])]))
}
ghi('hai kênh', muc['quan-trong'] === 4 && muc['tu-vung'] === 4, JSON.stringify(muc))

if (!CHI) {
  const { hen, id } = await datNhac(60)
  const tat = await tatApp()
  if (chuaNo('app đã tắt', id)) {
    const lech = await doiNo(id, hen, 60_000)
    ghi('app đã tắt', tat && lech !== null && lech < 10_000, lech === null ? 'không nổ' : `thấy sau giờ hẹn ${lech} ms, tiến trình đã tắt: ${tat}`)
  }
  moApp()
  await cho(4000)
  const n = (await goi('thu.lan()')).find((x) => x.id === id)
  ghi('app tự đo giờ nổ', n.no >= n.luc && n.no - n.luc < 10_000, `app ghi lệch ${n.no - n.luc} ms`)
}
const dangHienViec = (id) => sh('cmd notification list').includes(`|${APP}|2|${id}|`)
async function doiViec({ id, hen }, toiDa) {
  while (gioMay() < hen + toiDa) {
    if (dangHienViec(id)) return gioMay() - hen
    await cho(700)
  }
  return null
}
// Tìm chữ đang hiện trên màn hình rồi chạm vào, như người dùng.
const manHinh = () => {
  for (let i = 0; i < 4; i++) try { sh('uiautomator dump /sdcard/m.xml'); return sh('cat /sdcard/m.xml') } catch {}
  return ''
}
const nutCua = (xml, chu) => [...xml.matchAll(/ text="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)].find((m) => chu.test(m[1]))
async function cham(chu, toiDa = 12_000) {
  for (const het = Date.now() + toiDa; Date.now() < het; await cho(700)) {
    const m = nutCua(manHinh(), chu)
    if (m) return sh(`input tap ${(+m[2] + +m[4]) >> 1} ${(+m[3] + +m[5]) >> 1}`), true
  }
  console.log(`không thấy ${chu}; đang có: ${[...manHinh().matchAll(/ text="([^"]+)"/g)].map((m) => m[1]).join(' | ')}`)
  return false
}
// Thông báo đang thu gọn thì kéo xuống cho hiện nút.
async function keoXuong(w) {
  const m = nutCua(manHinh(), new RegExp(`^${w}`))
  if (m) sh(`input swipe ${+m[2] + 40} ${m[3]} ${+m[2] + 40} ${+m[3] + 500} 600`)
  await cho(1500)
}
const anh = (ten) => { try { writeFileSync(`anh/${ten}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 26 })) } catch {} }
const dangXem = () => /ResumedActivity[^\n]*vn\.kehoach/.test(sh('dumpsys activity activities'))
mkdirSync('anh', { recursive: true })
if (!CHI) {
  // Từ thật: tải kho, chọn từ, hẹn vào phút kế, tắt app, xem thông báo có đúng từ không, bấm Nhớ có bật app lên không.
  moApp()
  const phut = (t) => sh(`date -d @${Math.floor(t / 1000)} +%H:%M`), SO = 1_000_000_000
  const { hen } = await goi(`thu.tu.datGio(['${phut(gioMay() + 180_000)}'])`)
  if (!hen || hen - gioMay() > 200_000) ghi('nhắc bằng từ thật', false, `không đặt được: ${hen}`)
  else {
    const tat = await tatApp(), lech = await doiNo(SO, hen, 60_000)
    const w = /android\.title=String \((.+?)(?:  \/|\))/.exec(sh('dumpsys notification --noredact').split(`|${SO}|`).slice(1).join(''))?.[1]
    ghi('nhắc bằng từ thật', tat && lech !== null && lech < 10_000 && !!w, `từ "${w}", ${lech === null ? 'không nổ' : `thấy sau giờ hẹn ${lech} ms`}, app đã tắt: ${tat}`)
    sh('cmd statusbar expand-notifications')
    await cho(2500)
    anh('1-thong-bao')
    let bam = await cham(/^nhớ$/i, 6000)
    if (!bam) { await keoXuong(w); bam = await cham(/^nhớ$/i, 6000) }
    await cho(2500)
    const mo = dangXem(), con = dangHien().includes(SO)
    sh('cmd statusbar collapse')
    moApp()
    await goi('thu.lan()')
    await cho(3000)
    const ghiRoi = (await goi('thu.tu.nhatKy()')).at(-1)
    ghi('bấm Nhớ trên thông báo', bam && !mo && !con && ghiRoi?.w === w && ghiRoi.nho, `chạm được: ${bam}, app bật lên: ${mo}, còn thông báo: ${con}, nhật ký: ${JSON.stringify(ghiRoi)}`)
  }
}
if (!CHI || CHI === 'viec') {
  // Việc: tắt app, bấm nút trên thông báo, mở lại xem dữ liệu có đổi đúng không.
  for (const [chu, viec, dung] of [[/^hoãn 15 phút$/i, 'Hoãn', (m) => m.hoan === 1 && m.nhac_lai > gioMay() + 10 * 60_000], [/^xong$/i, 'Xong', (m) => m.xong]]) {
    moApp()
    const v = await goi(`thu.viec.them('Thử ${viec}',45)`), tat = await tatApp(), lech = await doiViec(v, 60_000)
    sh('cmd statusbar expand-notifications')
    await cho(2500)
    let bam = await cham(chu, 6000)
    if (!bam) { await keoXuong(`Thử ${viec}`); bam = await cham(chu, 6000) }
    await cho(2500)
    anh(`5-${viec === 'Xong' ? 'xong' : 'hoan'}`)
    const mo = dangXem(), con = dangHienViec(v.id)
    sh('cmd statusbar collapse')
    moApp()
    const m = await goi(`thu.viec.tim('${v.id}')`)
    ghi(`bấm ${viec} trên nhắc việc`, tat && lech !== null && lech < 10_000 && bam && !mo && !con && dung(m), `thấy sau giờ hẹn ${lech} ms, chạm được: ${bam}, app bật lên: ${mo}, còn thông báo: ${con}, dữ liệu: hoãn ${m.hoan}, xong ${m.xong}`)
  }
}
if (!CHI || CHI === 'widget') {
  // Widget: thêm từ trong app, tắt app, chạm Hiện nghĩa rồi Quên, xem sang từ kế và vào nhật ký.
  const truoc = (await goi('thu.tu.nhatKy()')).length
  await goi('thu.tu.themWidget()')
  const them = await cham(/^add( to home screen| automatically)?$/i)
  await cho(2500)
  await tatApp()
  sh('input keyevent KEYCODE_HOME')
  await cho(2000)
  anh('2-widget')
  // Android xếp widget vào trang có chỗ trống, thường là trang thứ hai.
  const [rong, cao] = sh('wm size').match(/(\d+)x(\d+)/).slice(1).map(Number)
  let co = await cham(/^hiện nghĩa$/i, 4000)
  for (let i = 0; i < 2 && !co; i++) {
    sh(`input swipe ${rong * 0.9 | 0} ${cao * 0.4 | 0} ${rong * 0.1 | 0} ${cao * 0.4 | 0} 200`)
    await cho(1500)
    anh('2-widget')
    co = await cham(/^hiện nghĩa$/i, 4000)
  }
  await cho(1500)
  anh('3-widget-nghia')
  const quen = await cham(/^quên$/i)
  await cho(2000)
  anh('4-widget-ke')
  const mo = dangXem(), ke = !!nutCua(manHinh(), /^hiện nghĩa$/i)
  moApp()
  await goi('thu.lan()')
  await cho(3000)
  const nk = await goi('thu.tu.nhatKy()')
  ghi('widget', them && co && quen && ke && !mo && nk.length === truoc + 1 && !nk.at(-1).nho, `thêm: ${them}, đang có ${(await goi('thu.tu.lay()')).widget} widget, hiện nghĩa: ${co}, bấm Quên: ${quen}, sang từ kế: ${ke}, app bật lên: ${mo}, nhật ký thêm ${nk.length - truoc}`)
}
if (!CHI) {
  const { hen, id } = await datNhac(150)
  await tatApp()
  sh('dumpsys battery unplug')
  sh('input keyevent KEYCODE_SLEEP')
  await cho(2000)
  const ngu = sh('dumpsys deviceidle force-idle deep')
  const lech = await doiNo(id, hen, 90_000)
  ghi('ngủ sâu (Doze)', /idle/i.test(ngu) && lech !== null && lech < 10_000, `${ngu}; ${lech === null ? 'không nổ' : `thấy sau giờ hẹn ${lech} ms`}`)
  sh('dumpsys deviceidle unforce')
  sh('dumpsys battery reset')
  sh('input keyevent KEYCODE_WAKEUP')
}
if (!CHI) {
  const { hen, id } = await datNhac(330)
  const qua = await goi(`thu.viec.them('Thử tắt máy',20)`) // tới giờ đúng lúc máy đang tắt
  await tatApp()
  adb('reboot')
  await cho(20_000)
  adb('wait-for-device')
  for (let i = 0; i < 120; i++) {
    try { if (sh('getprop sys.boot_completed') === '1') break } catch {}
    await cho(2000)
  }
  await cho(5000)
  try { sh('wm dismiss-keyguard') } catch {}
  const bu = await doiViec(qua, 300_000)
  ghi('hẹn rơi lúc máy tắt', bu !== null, bu === null ? 'mất luôn' : `nhắc bù sau ${Math.round(bu / 1000)} giây`)
  if (gioMay() > hen) ghi('sau khi khởi động lại', false, 'máy ảo khởi động lâu hơn giờ hẹn, chưa thử được')
  else {
    const lech = await doiNo(id, hen, 90_000)
    ghi('sau khi khởi động lại', lech !== null && lech < 10_000, lech === null ? 'không nổ' : `thấy sau giờ hẹn ${lech} ms, chưa mở app lần nào`)
  }
}
{
  sh(`am force-stop ${APP}`)
  moApp()
  await goi('thu.lan()')
  let tep = ''
  for (let i = 0; i < 10 && !tep; i++) { await cho(1500); try { tep = sh('ls /sdcard/Documents/KeHoach') } catch {} }
  ghi('tự lưu dữ liệu', /ke-hoach-tu-luu-\d+\.json/.test(tep), tep || 'không thấy tệp')
}
const bang = [`### Nhắc hẹn trên máy ảo Android ${android}`, '', '| Tình huống | Kết quả | Chi tiết |', '|---|---|---|', ...ket.map((k) => `| ${k.ten} | ${k.dat ? 'đạt' : k.biet ? 'chưa đạt, đã biết' : 'trượt'} | ${k.chitiet.replaceAll('\n', ' ')} |`), ''].join('\n')
console.log(bang)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, bang)
if (CHI) for (const t of ['2-widget', '3-widget-nghia']) try { console.log(`ANH ${t} ${readFileSync(`anh/${t}.png`).toString('base64')}`) } catch {}
process.exit(ket.every((k) => k.dat || k.biet) ? 0 : 1)
