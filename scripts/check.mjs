// Kiểm tra luật dự án. Chỉ cần Node 18+, không cài thêm gì.
//   node scripts/check.mjs          kiểm cả dự án
//   node scripts/check.mjs notes    chỉ kiểm một tiện ích
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src')
const CORE = join(SRC, 'core')
const MODULES = join(SRC, 'modules')

const CORE_TABLES = ['profiles', 'events', 'tasks', 'milestones', 'reminders', 'terms', 'courses']
const PHASES = [1, 2, 3, 'later']
const STATUSES = ['planned', 'designed', 'building', 'live', 'off']
const PROVIDES = ['today', 'quickCapture', 'reminders', 'search', 'settings']
const HEADINGS = ['Mục đích', 'Màn hình', 'Dữ liệu', 'Luật', 'Kiểm thử', 'Lịch sử']
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs)$/
const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"\n]+)['"]/g

const only = process.argv[2]
const errors = []
const fail = (where, message) => errors.push(`${where}: ${message}`)

const entries = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }) : [])
const ids = entries(MODULES).filter((d) => d.isDirectory()).map((d) => d.name).sort()

if (only && !ids.includes(only)) {
  console.error(`Không có tiện ích "${only}". Đang có: ${ids.join(', ')}`)
  process.exit(2)
}
const targets = only ? [only] : ids

// Đọc hết khai báo để bắt trùng tên, nhưng chỉ báo lỗi của phần đang kiểm.
const manifests = Object.fromEntries(ids.map((id) => {
  try {
    const data = JSON.parse(readFileSync(join(MODULES, id, 'module.json'), 'utf8'))
    if (!data || typeof data !== 'object' || Array.isArray(data)) return [id, { broken: 'không phải một đối tượng' }]
    return [id, data]
  } catch (error) {
    return [id, { broken: error.message }]
  }
}))
const list = (value) => (Array.isArray(value) ? value : [])

const inside = (dir, path) => {
  const rel = relative(dir, path)
  return rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel)
}
const codeFiles = (dir) => entries(dir).flatMap((d) => {
  const path = join(dir, d.name)
  if (d.isDirectory()) return d.name === 'node_modules' ? [] : codeFiles(path)
  return CODE.test(d.name) ? [path] : []
})
// Trả về đường dẫn file được import, hoặc null nếu là thư viện ngoài.
const resolveImport = (file, spec) => {
  if (spec.startsWith('.')) return resolve(dirname(file), spec)
  if (spec.startsWith('@/')) return join(SRC, spec.slice(2))
  if (spec.startsWith('src/')) return join(ROOT, spec)
  return null
}
const imports = (file) => {
  const code = readFileSync(file, 'utf8')
    .replace(/^\s*\/\*[\s\S]*?\*\//gm, '')
    .replace(/^\s*\/\/.*$/gm, '')
  return [...code.matchAll(IMPORT)].map((match) => match[1])
}
const show = (path) => relative(ROOT, path).split(sep).join('/')

for (const id of targets) {
  const dir = join(MODULES, id)

  const doc = join(dir, 'MODULE.md')
  if (!existsSync(doc)) fail(id, 'thiếu MODULE.md')
  else {
    const text = readFileSync(doc, 'utf8')
    for (const heading of HEADINGS) {
      if (!new RegExp(`^## ${heading}\\s*$`, 'm').test(text)) fail(id, `MODULE.md thiếu mục "## ${heading}"`)
    }
  }

  for (const file of codeFiles(dir)) {
    for (const spec of imports(file)) {
      const target = resolveImport(file, spec)
      if (target && !inside(CORE, target) && !inside(dir, target)) {
        fail(id, `${show(file)} import "${spec}" ngoài phạm vi (chỉ dùng src/core/ và thư mục của mình)`)
      }
    }
  }

  const m = manifests[id]
  if (m.broken) {
    fail(id, `module.json không đọc được (${m.broken})`)
    continue
  }
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) fail(id, 'tên thư mục chỉ dùng chữ thường, số, gạch nối')
  if (m.id !== id) fail(id, `"id" phải là "${id}"`)
  if (!m.name) fail(id, 'thiếu "name"')
  if (!PHASES.includes(m.phase)) fail(id, '"phase" phải là 1, 2, 3 hoặc "later"')
  if (!STATUSES.includes(m.status)) fail(id, `"status" phải là một trong: ${STATUSES.join(', ')}`)
  if (!['main', 'tools'].includes(m.nav)) fail(id, '"nav" phải là "main" hoặc "tools"')
  for (const key of ['routes', 'tables', 'screens']) {
    if (!Array.isArray(m[key]) || m[key].some((value) => typeof value !== 'string')) fail(id, `"${key}" phải là danh sách chữ`)
  }
  for (const [key, value] of Object.entries(m.provides ?? {})) {
    if (!PROVIDES.includes(key) || typeof value !== 'boolean') fail(id, `"provides.${key}" không hợp lệ`)
  }
  for (const route of list(m.routes)) {
    if (typeof route === 'string' && !route.startsWith('/')) fail(id, `đường dẫn "${route}" phải bắt đầu bằng "/"`)
  }
  const prefix = `${id.replaceAll('-', '_')}_`
  for (const table of list(m.tables)) {
    if (CORE_TABLES.includes(table)) fail(id, `"${table}" là bảng của lõi`)
    else if (typeof table === 'string' && !table.startsWith(prefix)) fail(id, `bảng "${table}" phải bắt đầu bằng "${prefix}"`)
  }
  for (const [key, label] of [['routes', 'đường dẫn'], ['tables', 'bảng']]) {
    for (const value of list(m[key])) {
      const others = ids.filter((other) => other !== id && list(manifests[other][key]).includes(value))
      if (others.length) fail(id, `${label} "${value}" trùng với ${others.join(', ')}`)
    }
  }
}

// Bảng Tiện ích trong CLAUDE.md phải khớp với thư mục.
const claude = existsSync(join(ROOT, 'CLAUDE.md')) ? readFileSync(join(ROOT, 'CLAUDE.md'), 'utf8') : ''
const table = claude.split('<!-- modules:start -->')[1]?.split('<!-- modules:end -->')[0]
if (table === undefined) fail('CLAUDE.md', 'thiếu cặp mốc <!-- modules:start --> và <!-- modules:end -->')
else {
  const listed = [...table.matchAll(/^\|\s*`([^`]+)`/gm)].map((match) => match[1])
  for (const id of targets) {
    if (!listed.includes(id)) fail(id, 'chưa có dòng trong bảng Tiện ích ở CLAUDE.md')
  }
  if (!only) {
    for (const id of listed) if (!ids.includes(id)) fail(id, 'có trong CLAUDE.md nhưng không có thư mục')
  }
}

// Khi đã có mã: tiện ích đang làm hoặc đã chạy phải được đăng ký.
const registry = join(MODULES, 'registry.ts')
if (existsSync(registry)) {
  const specs = imports(registry)
  for (const id of targets) {
    const registered = specs.some((spec) => spec === `./${id}` || spec.startsWith(`./${id}/`))
    if (['building', 'live'].includes(manifests[id].status) && !registered) fail(id, 'chưa đăng ký trong src/modules/registry.ts')
  }
}

// Lõi không được gọi thẳng một tiện ích (chỉ được đọc registry).
if (!only) {
  for (const file of codeFiles(CORE)) {
    for (const spec of imports(file)) {
      const target = resolveImport(file, spec)
      if (target && inside(MODULES, target) && !/^registry(\.ts)?$/.test(relative(MODULES, target))) {
        fail('core', `${show(file)} gọi thẳng tiện ích ("${spec}")`)
      }
    }
  }
}

if (errors.length) {
  console.error(errors.map((line) => `✗ ${line}`).join('\n'))
  process.exit(1)
}
console.log(only ? `OK: tiện ích "${only}"` : `OK: ${ids.length} tiện ích`)
