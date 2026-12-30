// Danh sách các phần của dự án và vùng tệp của từng phần. Mọi script khác hỏi ở đây.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const doc = (f) => JSON.parse(readFileSync(join(ROOT, f), 'utf8'))
const thuMuc = (f) => (existsSync(join(ROOT, f)) ? readdirSync(join(ROOT, f), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : [])
const VE = 'docs/thiet-ke/chi-tiet/nguon'

/** Tệp ghi chép: phần nào cũng được sửa kèm. */
export const GHI_CHEP = ['docs/ban-giao.md', 'docs/BANG.md', 'docs/phan.json', 'docs/DECISIONS.md', 'docs/TONG-KET.md']
/** Khung thiết kế do dung-khung.mjs dựng ra từ nguon/. */
const DUNG_RA = /^docs\/thiet-ke\/chi-tiet\/[A-Za-z]+\.dc\.html$/

export const cacPhan = () => {
  const ghi = doc('docs/phan.json')
  const ra = {
    khung: ['src/app/', 'src/main', 'index.html', 'package.json', 'package-lock.json', 'vite.config.ts', 'tsconfig.json', 'scripts/do-nang.mjs', 'scripts/dong-goi-xem.mjs', `${VE}/khung/`],
    'kho-tu': ['noi-dung/kho-tu/'],
    'ban-thu': ['ban-thu/', '.github/workflows/thu-nhac.yml'],
  }
  for (const id of thuMuc('src/core')) ra[id] = [`src/core/${id}/`, `${VE}/core/${id}/`]
  const tienIch = thuMuc('src/modules')
  // registry.ts, CLAUDE.md: thêm tiện ích mới cần một dòng ở mỗi nơi.
  for (const id of tienIch) ra[id] = [`src/modules/${id}/`, `${VE}/${id}/`, 'src/modules/registry.ts', 'CLAUDE.md', `supabase/migrations/*_${id}`]
  ra.vocab?.push('docs/thiet-ke/chi-tiet/dung-tu-vung.mjs')
  return Object.entries(ra).map(([id, vung]) => {
    const g = ghi[id] ?? {}
    if (!tienIch.includes(id)) return { id, vung, ten: g.ten ?? id, lop: g.lop ?? 'Dùng chung', trangThai: g.trangThai ?? 'planned', viec: g.viec ?? '' }
    const m = doc(`src/modules/${id}/module.json`)
    return { id, vung, ten: m.name, lop: 'Tính năng', trangThai: m.status, viec: g.viec ?? '' }
  })
}

/** Vùng của các nhãn không phải một phần cụ thể. */
const NHAN_KHAC = { docs: ['docs/', 'CLAUDE.md', '.claude/'], 'quan-ly': ['scripts/', '.githooks/', '.claude/', '.github/', '.gitignore', 'docs/', 'CLAUDE.md'], 'hop-dong': ['src/core/CONTRACT.md', 'src/core/tien-ich.ts'] }

const trong = (tep, vung) => vung.some((v) => (v.includes('*') ? new RegExp('^' + v.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace('*', '[^/]*')).test(tep) : v.endsWith('/') ? tep.startsWith(v) : tep === v))

/** Trả về các tệp nằm ngoài vùng của những nhãn đã khai, hoặc { la: nhãn không có }. */
export const ngoaiVung = (nhan, tep) => {
  if (nhan.includes('toan-bo')) return { ngoai: [] }
  const phan = Object.fromEntries(cacPhan().map((p) => [p.id, p.vung]))
  const la = nhan.filter((n) => !phan[n] && !NHAN_KHAC[n])
  if (la.length) return { la, co: [...Object.keys(phan), ...Object.keys(NHAN_KHAC), 'toan-bo'] }
  const vung = [...GHI_CHEP, ...nhan.flatMap((n) => phan[n] ?? NHAN_KHAC[n])]
  return { ngoai: tep.filter((t) => !trong(t, vung) && !DUNG_RA.test(t)) }
}
