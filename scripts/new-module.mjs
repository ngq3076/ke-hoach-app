// Tạo tiện ích mới từ mẫu: node scripts/new-module.mjs <id> "<Tên hiển thị>"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const END = '<!-- modules:end -->'

const stop = (message) => {
  console.error(message)
  process.exit(1)
}

const [id, rawName] = process.argv.slice(2)
const name = rawName?.trim()
if (!id || !name) stop('Cách dùng: node scripts/new-module.mjs <id> "<Tên hiển thị>"')
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id) || ['core', 'registry', 'khung', 'kho-tu', 'ban-thu', 'docs', 'quan-ly', 'hop-dong', 'toan-bo', 'auth', 'capture', 'data', 'reminders', 'search', 'ui'].includes(id)) {
  stop(`"${id}" không hợp lệ: dùng chữ thường, số, gạch nối, ví dụ "pomodoro" hoặc "quiz-on-thi".`)
}
if (/[\r\n]/.test(name)) stop('Tên hiển thị phải nằm trên một dòng.')

const dir = join(ROOT, 'src', 'modules', id)
if (existsSync(dir)) stop(`Đã có tiện ích "${id}". Sửa nó theo mục 2 của docs/WORKFLOW.md.`)

// Kiểm tra mọi thứ trước khi ghi, để lỗi giữa chừng không để lại rác.
const claudePath = join(ROOT, 'CLAUDE.md')
const claude = readFileSync(claudePath, 'utf8')
if (!claude.includes(END)) stop(`CLAUDE.md thiếu mốc ${END}.`)
const template = (file) => readFileSync(join(ROOT, 'docs', 'template', file), 'utf8')

const values = { id, name, table: id.replaceAll('-', '_'), date: new Date().toLocaleDateString('vi-VN') }
const doc = template('MODULE.md').replace(/\{\{(id|name|table|date)\}\}/g, (_, key) => values[key])
const manifest = { ...JSON.parse(template('module.json')), id, name, routes: [`/${id}`] }

const phanPath = join(ROOT, 'docs', 'phan.json')
const phan = { ...JSON.parse(readFileSync(phanPath, 'utf8')), [id]: { viec: 'Điền MODULE.md, gửi duyệt' } }

mkdirSync(dir, { recursive: true })
writeFileSync(phanPath, `{\n${Object.entries(phan).map(([k, v]) => `  ${JSON.stringify(k)}: { ${Object.entries(v).map(([a, b]) => `${JSON.stringify(a)}: ${JSON.stringify(b)}`).join(', ')} }`).join(',\n')}\n}\n`)
writeFileSync(join(dir, 'MODULE.md'), doc)
writeFileSync(join(dir, 'module.json'), `${JSON.stringify(manifest, null, 2)}\n`)
writeFileSync(claudePath, claude.replace(END, () => `| \`${id}\` | ${name.replaceAll('|', '/')} | sau |\n${END}`))

console.log(`Đã tạo src/modules/${id}/ và thêm vào CLAUDE.md.
Chạy node scripts/bang.mjs để cập nhật bảng.
Tiếp theo: điền MODULE.md, gửi duyệt rồi dừng (mục 1 của docs/WORKFLOW.md).`)
