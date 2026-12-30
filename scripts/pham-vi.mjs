// Chặn sửa lan: việc của phần nào chỉ được đổi tệp của phần đó.
//   node scripts/pham-vi.mjs notes          kiểm các tệp đang sửa, chưa commit
//   node scripts/pham-vi.mjs --tin <tệp>    git tự gọi lúc commit, đọc nhãn [notes] ở đầu lời nhắn
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { ngoaiVung, ROOT } from './phan.mjs'

const git = (...a) => execFileSync('git', ['-c', 'core.quotepath=off', ...a], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean)
const dung = (loi) => { console.error(loi); process.exit(1) }

let nhan, tep
if (process.argv[2] === '--tin') {
  const dau = readFileSync(process.argv[3], 'utf8').split('\n')[0]
  if (/^(Merge|Revert|fixup!|squash!)/.test(dau)) process.exit(0)
  nhan = [...(dau.match(/^(\[[^\]]+\]\s*)+/)?.[0] ?? '').matchAll(/\[([^\]]+)\]/g)].map((m) => m[1])
  if (!nhan.length) dung('Lời nhắn phải mở đầu bằng tên phần, ví dụ: [notes] thêm lọc theo thẻ. Danh sách phần: docs/BANG.md')
  tep = git('diff', '--cached', '--name-only', '--no-renames')
} else {
  nhan = process.argv.slice(2)
  if (!nhan.length) dung('Cách dùng: node scripts/pham-vi.mjs <phần>')
  tep = [...new Set([...git('diff', 'HEAD', '--name-only', '--no-renames'), ...git('ls-files', '--others', '--exclude-standard')])]
}
const { la, co, ngoai } = ngoaiVung(nhan, tep)
if (la) dung(`Không có phần "${la.join(', ')}". Đang có: ${co.join(', ')}`)
if (ngoai.length) dung(`Các tệp sau không thuộc [${nhan.join('][')}]:\n${ngoai.map((t) => `  ${t}`).join('\n')}\nTách thành commit riêng cho phần kia. Việc thật sự cần cả hai phần thì ghi đủ nhãn, ví dụ [notes][data], sau khi người dùng duyệt.`)
console.log(`OK: ${tep.length} tệp đều thuộc [${nhan.join('][')}]`)
