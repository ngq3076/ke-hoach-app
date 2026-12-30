// Kiểm phần đo được của docs/thiet-ke/QUY-CHUAN.md: chữ giải thích, màu, cỡ chữ, trang trí. Chạy: node scripts/kiem-giao-dien.mjs
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { ROOT } from './phan.mjs'

const MAU = new Set('ffffff f3f3f5 fafafa 18181b 62646c e9e9ec d3d4d9 1d4ed8 b42318 d97706 15803d ececef f0f0f2 e3e3e7 9a9ca5 fdecea e9effe 1e3a8a fdeeda 6b2f00 e0f3e8 0e4d33 f1eafe 4c1d95 7c3aed fde8ef 831843 db2777 ddf3f5 134e4a 0e7490'.split(' '))
const CO = new Set(['12', '13', '15', '16', '17', '24', '32'])
const DAI = 32 // số ký tự của một câu chữ cố định; dài hơn gần như luôn là câu giải thích
const NGOAI_LE = new Set(['docs/thiet-ke/chi-tiet/nguon/core/reminders/man-khoa.html']) // màn khóa của Android, không phải giao diện app
const tep = (dir, duoi) => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? tep(join(dir, d.name), duoi) : duoi.test(d.name) && !/\.test\./.test(d.name) ? [join(dir, d.name)] : []))
const loi = []
const ve = tep('docs/thiet-ke/chi-tiet/nguon', /\.(html|js|mjs)$/).concat('docs/thiet-ke/chi-tiet/dung-khung.mjs')
const ma = tep('src', /\.(tsx|css)$/)
for (const file of [...ve, ...ma]) {
  const ten = relative('', file).replaceAll('\\', '/')
  if (NGOAI_LE.has(ten)) continue
  readFileSync(join(ROOT, file), 'utf8').split('\n').forEach((dong, i) => {
    const bao = (t) => loi.push(`${ten}:${i + 1} ${t}`)
    for (const [, m] of dong.matchAll(/#([0-9a-fA-F]{6})\b/g)) if (!MAU.has(m.toLowerCase())) bao(`màu #${m} ngoài bảng màu`)
    for (const [, c] of dong.matchAll(/font-size: (\d+)px/g)) if (!CO.has(c)) bao(`cỡ chữ ${c}px ngoài thang`)
    for (const [, w] of dong.matchAll(/font-weight: (\d+)/g)) if (!['400', '600'].includes(w)) bao(`độ đậm ${w}, chỉ dùng 400 và 600`)
    if (/box-shadow|linear-gradient|radial-gradient|backdrop-filter/.test(dong)) bao('có bóng, chuyển sắc hoặc kính mờ')
    if (/\.(html|tsx)$/.test(file) || file.endsWith('dung-khung.mjs')) {
      for (const [, chu] of dong.matchAll(/>([^<>{}`$]*[a-zA-ZÀ-ỹ][^<>{}`$]*)</g)) {
        const c = chu.trim()
        if (c.length > DAI) bao(`chữ dài ${c.length} ký tự, có phải câu giải thích? "${c}"`)
        if (/[‹›×→]/.test(c)) bao(`ký tự thay biểu tượng: "${c}"`)
        if (c.includes(' · ')) bao(`nối bằng dấu chấm giữa: "${c}"`)
      }
    }
  })
}
if (loi.length) { console.error(loi.join('\n')); console.error(`\n${loi.length} chỗ trái quy chuẩn giao diện (docs/thiet-ke/QUY-CHUAN.md)`); process.exit(1) }
console.log(`OK giao diện: ${ve.length + ma.length} tệp theo quy chuẩn`)
