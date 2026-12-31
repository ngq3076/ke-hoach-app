// Thử nhắc trên máy ảo Android: tắt app, ngủ sâu (Doze), khởi động lại. Chạy trong GitHub Actions, hoặc tay khi có adb.
//   node thu-may-ao.mjs <đường dẫn apk>
import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { setTimeout as cho } from 'node:timers/promises'

const APP = 'vn.kehoach.thunhac'
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', timeout: 180_000 }).trim()
const sh = (lenh) => adb('shell', lenh)
const gioMay = () => Number(sh('date +%s%3N'))
const dangHien = () => [...sh('cmd notification list').matchAll(new RegExp(`\\|${APP.replaceAll('.', '\\.')}\\|(-?\\d+)\\|`, 'g'))].map((m) => Number(m[1]))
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
const kenh = sh('dumpsys notification').match(new RegExp(`mId='(quan-trong|tu-vung)'[^\\n]*?mImportance=(\\d)`, 'g')) ?? []
const muc = Object.fromEntries(kenh.map((k) => [/mId='([^']+)/.exec(k)[1], Number(/mImportance=(\d)/.exec(k)[1])]))
ghi('hai kênh', muc['quan-trong'] === 4 && muc['tu-vung'] === 4, JSON.stringify(muc))

{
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
{
  // Từ thật: tải kho, chọn từ, đặt nhắc vào phút kế, tắt app, xem thông báo có đúng từ không.
  moApp()
  const phut = (t) => sh(`date -d @${Math.floor(t / 1000)} +%H:%M`)
  const lucToi = gioMay() + 180_000, dat = await goi(`thu.tu.datGio(['${phut(lucToi)}'])`)
  const { id, luc, k } = dat[0] ?? {}
  if (!id || luc - gioMay() > 200_000) ghi('nhắc bằng từ thật', false, `không đặt được: ${JSON.stringify(dat).slice(0, 200)}`)
  else {
    const tat = await tatApp(), lech = await doiNo(id, luc, 60_000), w = k.slice(3)
    const chu = sh('dumpsys notification --noredact').includes(`android.title=String (${w}`)
    ghi('nhắc bằng từ thật', tat && lech !== null && lech < 10_000 && chu, `từ "${w}", đặt ${dat.length} nhắc, ${lech === null ? 'không nổ' : `thấy sau giờ hẹn ${lech} ms`}, đúng chữ: ${chu}, app đã tắt: ${tat}`)
  }
}
{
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
{
  const { hen, id } = await datNhac(330)
  const qua = await datNhac(20) // tới giờ đúng lúc máy đang tắt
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
  const bu = await doiNo(qua.id, qua.hen, 300_000)
  ghi('hẹn rơi lúc máy tắt', bu !== null, bu === null ? 'mất luôn' : `nhắc bù sau ${Math.round(bu / 1000)} giây`, true)
  if (gioMay() > hen) ghi('sau khi khởi động lại', false, 'máy ảo khởi động lâu hơn giờ hẹn, chưa thử được')
  else {
    const lech = await doiNo(id, hen, 90_000)
    ghi('sau khi khởi động lại', lech !== null && lech < 10_000, lech === null ? 'không nổ' : `thấy sau giờ hẹn ${lech} ms, chưa mở app lần nào`)
  }
}
const bang = [`### Nhắc hẹn trên máy ảo Android ${android}`, '', '| Tình huống | Kết quả | Chi tiết |', '|---|---|---|', ...ket.map((k) => `| ${k.ten} | ${k.dat ? 'đạt' : k.biet ? 'chưa đạt, đã biết (chặng 4)' : 'trượt'} | ${k.chitiet.replaceAll('\n', ' ')} |`), ''].join('\n')
console.log(bang)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, bang)
process.exit(ket.every((k) => k.dat || k.biet) ? 0 : 1)
