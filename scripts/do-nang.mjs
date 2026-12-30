// Đo dung lượng sau khi dựng, vượt mức trong docs/TOI-UU.md thì báo lỗi. Chạy trong npm run build.
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const DAU = 60, TIEN_ICH = 25 // KB nén
const m = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'))
const nen = (f) => gzipSync(readFileSync(`dist/${f}`)).length / 1024
const gom = (k, da = new Set()) => (da.has(k) ? da : (da.add(k), (m[k].imports ?? []).forEach((i) => gom(i, da)), da))
const vao = Object.keys(m).find((k) => m[k].isEntry), dau = gom(vao)
const tong = (ks) => [...ks].reduce((s, k) => s + nen(m[k].file) + (m[k].css ?? []).reduce((t, c) => t + nen(c), 0), 0)
let loi = 0
const bao = (ten, so, muc) => { if (so > muc) loi++; console.log(`${so > muc ? '✗' : '✓'} ${ten}: ${so.toFixed(1)} KB nén (mức ${muc})`) }
const trangDau = Object.keys(m).find((k) => k.endsWith('modules/today/Trang.tsx'))
bao('Màn đầu (khung + Hôm nay)', tong(trangDau ? gom(trangDau, dau) : dau), DAU)
for (const k of m[vao].dynamicImports ?? []) bao(k.replace('src/modules/', '').replace('/Trang.tsx', ''), nen(m[k].file) + (m[k].css ?? []).reduce((t, c) => t + nen(c), 0), TIEN_ICH)
process.exit(loi ? 1 : 0)
