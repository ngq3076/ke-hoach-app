// Đọc câu gõ nhanh tiếng Việt, có dấu hay không dấu. Hàm thuần, luật viết sẵn, không gọi AI.
// Chỗ nào có hơn một cách hiểu thì để trống và ghi vào `moHo`, không chọn hộ.
import type { Lap } from '../data/buoi.ts'
import type { NoiDung } from '../data/muc.ts'
import { chuNgay, congNgay, ghepNgay, gioCua, lucCua, ngayCua, thuCua } from '../data/ngay.ts'

export interface GoiY { nhan: string; dat: Partial<NoiDung> & { lap?: Lap } }
export interface MoHo { truong: 'ngay' | 'gio' | 'lap' | 'ten'; chu: string; chon: GoiY[] }
export interface Doc extends NoiDung { lap?: Lap; goc: string; moHo: MoHo[] }

const LAP: [RegExp, Lap['kieu'], string][] = [[/tu[aầ]n/i, 'tuan', 'Hằng tuần'], [/th[aá]ng/i, 'thang', 'Hằng tháng'], [/n[aă]m/i, 'nam', 'Hằng năm']]
/** Lặp chỉ có ở lịch, nên chọn lặp là thành buổi trong lịch. Lặp hằng ngày chưa có. */
const chonLap = (chu: string): GoiY[] => [...LAP.filter(([r]) => r.test(chu)).map(([, kieu, nhan]) => ({ nhan, dat: { loai: 'event' as const, lap: { kieu, den: null } } })), { nhan: 'Chỉ một lần', dat: {} }]
const TAT = new Set(['tp', 'q', 'p', 'ths', 'gs', 'ts', 'pgs', 'bs', 'ks', 'cn', 'vd', 'tr', 'st', 'dr', 'mr', 'mrs', 'ms', 'v.v'])
/** Tách ở chỗ xuống dòng và dấu chấm có khoảng trắng sau, chừa chữ viết tắt. */
export function tachCau(chu: string): string[] {
  return chu.normalize('NFC').split('\n').flatMap((dong) => {
    const ra: string[] = []
    let dau = 0
    for (const m of dong.matchAll(/[.;](?=\s)/g)) {
      const truoc = /[^\s.]+(?:\.[^\s.]+)*$/.exec(dong.slice(dau, m.index))?.[0].toLowerCase() ?? ''
      if (m[0] === '.' && TAT.has(truoc)) continue
      ra.push(dong.slice(dau, m.index))
      dau = m.index + 1
    }
    return [...ra, dong.slice(dau)]
  }).map((c) => c.trim().replace(/[.;]+$/, '').trim()).filter(Boolean)
}

const T = '(?<![\\p{L}\\p{N}/])', S = '(?![\\p{L}\\p{N}/])' // đầu và cuối một từ
const re = (mau: string) => new RegExp(mau, 'giu')
const BUOI: Record<string, string> = { sáng: 'sang', sang: 'sang', trưa: 'trua', trua: 'trua', chiều: 'chieu', chieu: 'chieu', tối: 'toi', toi: 'toi', đêm: 'dem', dem: 'dem', khuya: 'dem' }
const B = '(sáng|sang|trưa|trua|chiều|chieu|tối|toi|đêm|dem|khuya)'
const H = '(\\d{1,2})(?:\\s?(?:h|giờ|gio)(?:\\s?(\\d{2})(?!\\d)(?:\\s?(?:phút|phut|p))?|(?:\\s?(rưỡi|ruoi))|(?:\\s(?:kém|kem)\\s(\\d{1,2})))?|[:g](\\d{2})(?!\\d))'
const NOI = '\\s?(?:-|–|đến|den|tới|toi)\\s?'
const SO: Record<string, number> = { một: 1, mot: 1, hai: 2, ba: 3, bốn: 4, bon: 4, tư: 4, tu: 4, năm: 5, nam: 5, sáu: 6, sau: 6, bảy: 7, bay: 7 }
const PHUT: Record<string, number> = { phút: 1, phut: 1, p: 1, tiếng: 60, tieng: 60, giờ: 60, gio: 60, h: 60, ngày: 1440, ngay: 1440 }

interface Gio { h: number; p: number }
const docGio = (g: (string | undefined)[]): Gio => {
  const h = Number(g[0]), kem = Number(g[3] ?? 0)
  return kem ? { h: h - 1, p: 60 - kem } : { h, p: g[2] ? 30 : Number(g[1] ?? g[4] ?? 0) }
}
const viet = ({ h, p }: Gio) => `${String(h).padStart(2, '0')}:${String(p).padStart(2, '0')}`
/** Các cách hiểu của một giờ. Một cách là chắc, hai cách là mơ hồ, không cách nào là sai. */
function cachHieu({ h, p }: Gio, buoi?: string): Gio[] {
  if (h > 23 || p > 59 || h < 0) return []
  const chieu = { h: h + 12, p }, nguyen = { h, p }
  if (h > 12 || h === 0) return [nguyen]
  switch (buoi) {
    case 'sang': return h === 12 ? [] : [nguyen]
    case 'trua': return h >= 10 ? [nguyen] : h <= 2 ? [chieu] : []
    case 'chieu': return h === 12 ? [nguyen] : h <= 6 ? [chieu] : []
    case 'toi': return h >= 5 && h < 12 ? [chieu] : []
    case 'dem': return h >= 9 && h < 12 ? [chieu] : []
  }
  return h <= 6 ? [nguyen, chieu] : [nguyen]
}

export function docCau(goc: string, bayGio: number): Doc {
  const cau = goc.normalize('NFC').trim(), nay = ngayCua(bayGio)
  let con = cau // phần đã hiểu thay bằng dấu | để giữ nguyên vị trí
  const ra: Doc = { goc, loai: 'task', ten: '', ngay: null, gio: null, den: null, nhac: [], xong: false, buoc: '', moHo: [] }
  const lay = (mau: string, ham: (m: RegExpExecArray) => boolean | void) => {
    const r = re(mau)
    for (let m = r.exec(con); m; m = r.exec(con)) if (ham(m) !== false) con = con.slice(0, m.index) + '|'.repeat(m[0].length) + con.slice(m.index + m[0].length)
  }
  const moHo = (truong: MoHo['truong'], chu: string, chon: GoiY[] = []) => ra.moHo.push({ truong, chu: chu.replaceAll('|', ' ').replace(/\s+/g, ' ').trim(), chon })
  const nhanNgay = (n: string) => ({ nhan: chuNgay(n), dat: { ngay: n } })

  const ghiChu = /^(ghi chú|ghi chu|note|ý tưởng|y tuong)\s*[:,]\s*/iu.exec(con)
  if (ghiChu) return { ...ra, loai: 'note', ten: hoa(cau.slice(ghiChu[0].length)), moHo: cau.length > ghiChu[0].length ? [] : [{ truong: 'ten', chu: 'Chưa có tên', chon: [] }] }

  lay(`${T}(?:(?:lặp lại|lap lai)\\s)?(?:(?:hàng|hằng|hang|mỗi|moi)\\s(?:ngày|ngay|tuần|tuan|tháng|thang|năm|nam|sáng|sang|tối|toi))${S}`, (m) => { moHo('lap', m[0], chonLap(m[0])) })
  if (new RegExp(`${T}(mỗi|moi)\\s(?=thứ|thu|t[2-7]|cn|chủ)`, 'iu').test(con)) lay(`${T}(?:mỗi|moi)\\s(?=thứ|thu|t[2-7]|cn|chủ)`, () => moHo('lap', 'mỗi tuần', chonLap('tuần')) as unknown as void)

  // Lời nhắc. "trước 14h30" là hạn chót, không phải lời nhắc, nên thiếu chữ "nhắc" thì phải có đơn vị phút, tiếng, ngày.
  const donVi = '(phút|phut|p|tiếng|tieng|giờ|gio|h|ngày|ngay)'
  let coNhac = false
  const nhacTruoc = (so: string, dv: string) => { coNhac = true; ra.nhac.push(Number(so) * PHUT[dv.toLowerCase()]) }
  lay(`${T}(?:nhắc|nhac)(?:\\s(?:tôi|toi|mình|minh))?\\s(?:trước|truoc)\\s(\\d{1,3})\\s?${donVi}(?:\\s(?:rưỡi|ruoi))?${S}`, (m) => (/r(ưỡ|uo)i$/iu.test(m[0]) ? (coNhac = true, void ra.nhac.push(Number(m[1]) * PHUT[m[2].toLowerCase()] + PHUT[m[2].toLowerCase()] / 2)) : nhacTruoc(m[1], m[2])))
  lay(`${T}(?:trước|truoc)\\s(\\d{1,3})\\s?(phút|phut|tiếng|tieng|ngày|ngay)${S}`, (m) => nhacTruoc(m[1], m[2]))
  lay(`^(?:nhắc|nhac)(?:\\s(?:tôi|toi|mình|minh|nhở|nho))?${S}`, () => { coNhac = true })

  // Khoảng tính từ bây giờ.
  let xongGio = false
  const cacNgay: { chu: string; ngay: string[]; chon?: GoiY[] }[] = []
  lay(`${T}(\\d{1,3}|nửa|nua|một|mot|hai|ba)\\s?(phút|phut|p|tiếng|tieng|giờ|gio|h)(\\s(?:rưỡi|ruoi))?\\s(?:nữa|nua)${S}`, (m) => {
    const so = /^n(ửa|ua)$/iu.test(m[1]) ? 0.5 : (SO[m[1].toLowerCase()] ?? Number(m[1])), dv = PHUT[m[2].toLowerCase()]
    const luc = bayGio + (so + (m[3] ? 0.5 : 0)) * dv * 60_000
    cacNgay.push({ chu: m[0], ngay: [ngayCua(luc)] })
    ra.gio = gioCua(luc)
    xongGio = true
  })
  lay(`${T}(\\d{1,3}|một|mot|hai|ba)\\s(ngày|ngay|tuần|tuan|tháng|thang)\\s(?:nữa|nua|tới|toi)${S}`, (m) => {
    const so = SO[m[1].toLowerCase()] ?? Number(m[1])
    if (/^th/iu.test(m[2])) { const d = new Date(bayGio), n = ghepNgay(d.getFullYear(), d.getMonth() + 1 + so, d.getDate()); cacNgay.push({ chu: m[0], ngay: [], chon: n ? [nhanNgay(n)] : [] }) }
    else cacNgay.push({ chu: m[0], ngay: [congNgay(nay, so * (/^tu/iu.test(m[2]) ? 7 : 1))] })
  })

  // Ngày viết bằng số. Đọc trước giờ để "15/1" không lẫn vào khoảng giờ.
  const ngaySo = (chu: string, d: number, m: number, y?: number) => {
    if (y !== undefined) { const n = ghepNgay(y < 100 ? 2000 + y : y, m, d); return cacNgay.push({ chu, ngay: n ? [n] : [] }) }
    const nam = Number(nay.slice(0, 4)), n = ghepNgay(nam, m, d), sang = ghepNgay(nam + 1, m, d)
    if (n && n >= nay) return cacNgay.push({ chu, ngay: [n] })
    // Đã qua trong năm nay: sang năm mà gần thì chắc, còn xa thì có khi gõ nhầm.
    if (sang && congNgay(nay, 180) >= sang) return cacNgay.push({ chu, ngay: [sang] })
    return cacNgay.push({ chu, ngay: [], chon: sang ? [nhanNgay(sang)] : [] })
  }
  lay(`${T}(?:(?:ngày|ngay|hôm|hom)\\s)?(\\d{1,2})[/-](\\d{1,2})[/-](\\d{4}|\\d{2})${S}`, (m) => void ngaySo(m[0], +m[1], +m[2], +m[3]))
  lay(`${T}(?:(?:ngày|ngay|hôm|hom)\\s)?(\\d{1,2})/(\\d{1,2})${S}`, (m) => void ngaySo(m[0], +m[1], +m[2]))
  lay(`${T}(?:(?:ngày|ngay|hôm|hom)\\s)?(\\d{1,2})\\s(?:tháng|thang)\\s(\\d{1,2})(?:\\s(?:năm|nam)\\s(\\d{4}))?${S}`, (m) => void ngaySo(m[0], +m[1], +m[2], m[3] ? +m[3] : undefined))
  lay(`${T}(?:mùng|mung|mồng|mong)\\s(\\d{1,2}|một|mot|hai|ba|bốn|bon|năm|nam)(?:\\s(?:tết|tet))?${S}`, (m) => { cacNgay.push({ chu: m[0], ngay: [] }) }) // ngày âm
  lay(`${T}(?:ngày|ngay)\\s(\\d{1,2})(?!\\s?(?:h|giờ|gio|-|:))${S}`, (m) => {
    const [y, th] = nay.split('-').map(Number), n = [0, 1, 2].map((i) => { const d = new Date(y, th - 1 + i, 1); return ghepNgay(d.getFullYear(), d.getMonth() + 1, +m[1]) }).find((x) => x && x >= nay)
    cacNgay.push({ chu: m[0], ngay: n ? [n] : [] })
  })

  // Thứ trong tuần. Tuần bắt đầu từ Thứ Hai.
  const thuHai = congNgay(nay, 1 - thuCua(nay))
  const theoThu = (chu: string, thu: number, duoi = '') => {
    const d = duoi.toLowerCase(), tuan = /t(uầ|ua)n/u.test(d), trongTuan = congNgay(thuHai, thu - 1), gan = trongTuan >= nay ? trongTuan : congNgay(trongTuan, 7), sau = congNgay(trongTuan, 7)
    if (/n(ữ|u)a$/u.test(d)) return cacNgay.push({ chu, ngay: [congNgay(trongTuan, 14)] })
    if (/n(à|a)y$/u.test(d)) return cacNgay.push(trongTuan >= nay ? { chu, ngay: [trongTuan] } : { chu, ngay: [], chon: [nhanNgay(sau)] })
    if (tuan) return cacNgay.push({ chu, ngay: [sau] })
    if (gan === nay || (d && gan !== sau)) return cacNgay.push({ chu, ngay: [], chon: [nhanNgay(gan), nhanNgay(sau)] })
    return cacNgay.push({ chu, ngay: [gan] })
  }
  const DUOI = '(?:\\s((?:tuần|tuan)\\s(?:này|nay|(?:sau|tới|toi)(?:\\s(?:nữa|nua))?)|này|nay|tới|toi|sau))?'
  lay(`(?<!(?:lần|lan)\\s)${T}(?:thứ|thu)\\s?([2-7]|hai|ba|tư|tu|năm|nam|sáu|sau|bảy|bay)${DUOI}${S}(?!\\s?(?:h|giờ|gio)${S})`, (m) => void theoThu(m[0], (SO[m[1].toLowerCase()] ?? Number(m[1])) - 1, m[2]))
  lay(`${T}t([2-7])${DUOI}${S}`, (m) => void theoThu(m[0], +m[1] - 1, m[2]))
  lay(`${T}(?:chủ nhật|chu nhat|cn)${DUOI}${S}`, (m) => void theoThu(m[0], 7, m[1]))

  // Hôm nay, mai, mốt; kèm buổi đứng trước hoặc sau. "Mai" viết hoa giữa câu hoặc sau "chị" là tên người.
  let buoi: string | undefined, chuBuoi = ''
  const datBuoi = (b?: string) => { if (b) { buoi = BUOI[b.toLowerCase()]; chuBuoi = b } }
  lay(`${T}(?:mai mốt|mai mot)${S}`, (m) => { cacNgay.push({ chu: m[0], ngay: [] }) })
  lay(`${T}(?:${B}\\s)?(hôm nay|hom nay|hnay|ngày mai|ngay mai|mai|ngày mốt|ngay mot|mốt|ngày kia|ngay kia|ngày kìa|nay)(?:\\s${B}(?!\\s(?:là|la)${S}))?${S}`, (m) => {
    const tu = m[2].toLowerCase(), truoc = con.slice(0, m.index).replaceAll('|', ' ').trimEnd()
    if (tu === 'mai' && !m[1] && (/(?:chị|chi|cô|co|em|bạn|ban|bà|bé|hoa|dì|anh|với|voi|cho|gặp|gọi|của)$/iu.test(truoc) || (m[2][0] === 'M' && truoc))) return false
    if (tu === 'nay' && !m[1]) return false
    cacNgay.push({ chu: m[0], ngay: [tu.includes('nay') ? nay : congNgay(nay, /mai$/u.test(tu) ? 1 : tu.endsWith('kìa') ? 3 : 2)] })
    // "nhac toi mai": "toi" ở đây là "tôi".
    if (m[1] && !(m[1].toLowerCase() === 'toi' && /nh(ắ|a)c$/iu.test(truoc))) datBuoi(m[1])
    datBuoi(m[3])
  })
  // Khoảng ngày không rõ là hôm nào.
  lay(`${T}(?:(?:cuối|cuoi|đầu|dau|giữa|giua)\\s)?(?:tuần|tuan)\\s(?:này|nay|sau|tới|toi)${S}|${T}(?:cuối|cuoi|đầu|dau|giữa|giua)\\s(?:tuần|tuan)${S}`, (m) => {
    const chu = m[0].toLowerCase(), goc7 = /sau|t(ớ|o)i/u.test(chu) ? 7 : 0
    const chon = /cu(ố|o)i/u.test(chu) ? [5, 6].map((i) => congNgay(thuHai, i + goc7)) : /^(đ|d)/u.test(chu) ? [congNgay(thuHai, goc7 || 7)] : []
    cacNgay.push({ chu: m[0], ngay: [], chon: chon.filter((n) => n >= nay).map(nhanNgay) })
  })
  lay(`${T}(?:(?:cuối|cuoi|đầu|dau|giữa|giua)\\s)?(?:tháng|thang|năm|nam)\\s(?:này|nay|sau|tới|toi)${S}|${T}(?:cuối|cuoi|đầu|dau|giữa|giua)\\s(?:tháng|thang|năm|nam)${S}`, (m) => {
    const [y, th] = nay.split('-').map(Number), cuoi = /^cu(ố|o)i th(á|a)ng$/iu.test(m[0]) ? ngayCua(new Date(y, th, 0)) : null
    cacNgay.push({ chu: m[0], ngay: [], chon: cuoi ? [nhanNgay(cuoi)] : [] })
  })

  // Giờ.
  const cacGio: { chu: string; cach: { gio: Gio; den?: Gio }[] }[] = []
  const ghepKhoang = (chu: string, a: Gio, b: Gio, buoiNay?: string) => {
    // Buổi gõ cuối câu là của giờ kết thúc; giờ bắt đầu hiểu theo nó nếu được ("2h-4h chiều", "11h-1h trưa").
    const bd = buoiNay && cachHieu(a, buoiNay).length ? cachHieu(a, buoiNay) : cachHieu(a), kt = cachHieu(b, buoiNay)
    const so = (g: Gio) => g.h * 60 + g.p
    const cach = bd.flatMap((x) => {
      const hop = [...kt, ...(b.h <= 12 && !buoiNay ? [{ h: b.h + 12, p: b.p }] : [])].filter((y) => y.h < 24 && so(y) > so(x)).sort((p, q) => so(p) - so(q))
      return hop[0] ? [{ gio: x, den: hop[0] }] : []
    })
    cacGio.push({ chu, cach })
  }
  const LUC = '(?:(?:từ|tu|lúc|luc|vào|vao|vào lúc|vao luc|trước|truoc|khoảng|khoang)\\s)?', DUOI_B = `(?:\\s(?:giờ\\s)?${B}(?!\\s(?:nay|mai)))?`
  if (!xongGio) {
    lay(`${T}${LUC}${H}${NOI}${H}${DUOI_B}${S}`, (m) => ghepKhoang(m[0], docGio(m.slice(1, 6)), docGio(m.slice(6, 11)), BUOI[m[11]?.toLowerCase()] ?? buoi))
    lay(`${T}${LUC}(\\d{1,2})${NOI}${H}${DUOI_B}${S}`, (m) => ghepKhoang(m[0], { h: +m[1], p: 0 }, docGio(m.slice(2, 7)), BUOI[m[7]?.toLowerCase()] ?? buoi))
    lay(`${T}${LUC}${H}${DUOI_B}${S}`, (m) => { cacGio.push({ chu: m[0], cach: cachHieu(docGio(m.slice(1, 6)), BUOI[m[6]?.toLowerCase()] ?? buoi).map((gio) => ({ gio })) }) })
    if (!cacGio.length) lay(`${T}(?:buổi\\s|buoi\\s)?(sáng|trưa|chiều|tối|đêm)${S}`, (m) => { datBuoi(m[1]) })
  }

  // Gộp ngày lại. Hai ngày khác nhau trong một câu thì hỏi.
  const chac = [...new Set(cacNgay.flatMap((n) => n.ngay))], chua = cacNgay.filter((n) => !n.ngay.length)
  if (chac.length === 1 && !chua.length) ra.ngay = chac[0]
  else if (chac.length > 1) moHo('ngay', cacNgay.map((n) => n.chu).join(', '), chac.map(nhanNgay))
  else if (chua.length) moHo('ngay', chua.map((n) => n.chu).join(', '), chua.length === 1 ? chua[0].chon : [])
  if (cacGio.length > 1) moHo('gio', cacGio.map((g) => g.chu).join(', '), cacGio.flatMap((g) => g.cach).map((c) => ({ nhan: viet(c.gio), dat: { gio: viet(c.gio) } })))
  else if (cacGio.length) {
    const { chu, cach } = cacGio[0]
    if (cach.length === 1) { ra.gio = viet(cach[0].gio); ra.den = cach[0].den ? viet(cach[0].den) : null }
    else moHo('gio', chu, cach.map((c) => ({ nhan: c.den ? `${viet(c.gio)} đến ${viet(c.den)}` : viet(c.gio), dat: { gio: viet(c.gio), ...(c.den && { den: viet(c.den) }) } })))
  } else if (buoi && !xongGio) moHo('gio', chuBuoi)
  // Chỉ có giờ: còn tới thì là hôm nay, đã qua thì hỏi.
  if (!cacNgay.length && ra.gio) {
    if (lucCua(nay, ra.gio) > bayGio) ra.ngay = nay
    else moHo('ngay', `${ra.gio} hôm nay đã qua`, [nhanNgay(congNgay(nay, 1))])
  } else if (!cacNgay.length && cacGio.length === 1 && cacGio[0].cach.length > 1) moHo('ngay', 'Chưa có ngày', [nhanNgay(nay), nhanNgay(congNgay(nay, 1))])
  else if (ra.ngay && ra.gio && lucCua(ra.ngay, ra.gio) <= bayGio && !xongGio) moHo('gio', `${ra.gio} ${ra.ngay === nay ? 'hôm nay' : ''} đã qua`)

  // Phần còn lại là tên. Còn sót chữ chỉ giờ giấc thì nói ra, không im lặng.
  const sot = re(`${T}(?:\\d{1,2}\\s?(?:h|giờ|gio|tiếng|tieng|phút|phut|ngày|ngay)|\\d{1,2}\\s?-\\s?\\d{1,2}|(?:tuần|tuan|tháng|thang)\\s(?:sau|tới|này))${S}`).exec(con)
  if (sot && !ra.moHo.length && !ra.gio) moHo('gio', sot[0])
  ra.ten = hoa(con.replace(/\s*\|+\s*/g, '|').split('|').map((x) => x.replace(/^[\s,:-]+|[\s,:-]+$/gu, '')).filter((x) => x && !/^(vào|vao|lúc|luc|ngày|ngay|hôm|hom|từ|tu|và|trước|truoc)$/iu.test(x)).join(' ').replace(/\s(?:vào|vao|lúc|luc|từ)$/iu, ''))
  if (!ra.ten) moHo('ten', 'Chưa có tên')

  const han = re(`${T}(nộp|nop|deadline|dl|hạn|thi|kiểm tra|kiem tra|bảo vệ)${S}`).test(ra.ten), hen = re(`${T}(họp|hop|học|hoc|dạy|day|gặp|gap|khám|kham|hẹn|lớp|tiệc|cưới|phỏng vấn|phong van|sinh nhật)${S}`).test(ra.ten)
  const coGio = !!ra.gio || ra.moHo.some((m) => m.truong === 'gio')
  const coNgay = !!ra.ngay || ra.moHo.some((m) => m.truong === 'ngay')
  ra.loai = han && coNgay ? 'milestone' : ra.den || (hen && coGio) ? 'event' : 'task'
  // Bảo nhắc mà không có giờ thì không nhắc được: phải hỏi, không lẳng lặng bỏ qua.
  if (coNhac && !coGio) moHo('gio', 'giờ nhắc')
  // Có giờ mà không nói gì về nhắc thì nhắc đúng giờ; mục nào cũng hiện rõ để sửa.
  if (!ra.nhac.length && (coGio || coNhac)) ra.nhac = [0]
  ra.nhac = [...new Set(ra.nhac)].sort((a, b) => b - a)
  return ra
}
const hoa = (s: string) => { const t = s.trim(); return t.charAt(0).toUpperCase() + t.slice(1) }
export const docHet = (chu: string, bayGio: number) => tachCau(chu).map((c) => docCau(c, bayGio))
