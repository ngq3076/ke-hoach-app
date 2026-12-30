// Xuất kho từ để đặt trên mạng (CDN). Chạy sau build-links.mjs:
//   node xuat-kho.mjs --out <thư mục> [--size 500]
// Chỉ xuất phần tự soạn và nguồn mở: bỏ từ mang dấu d, và bỏ nghĩa, cụm lấy từ từ điển Anh - Việt chưa rõ giấy phép.
//   moi-nhat.json        mục lục nhỏ, app hỏi lại mỗi lần có mạng
//   k/<tên>.<mã>.json    gói từ, tên có mã nội dung nên giữ được mãi trên máy
//   lap-trinh, chuc-nang, bien-doi .<mã>.json   ba tệp phụ (xem MODULE.md)
//   tra.<mã>.json        mọi từ kèm nghĩa ngắn và gói chứa nó, để tìm kiếm ngay cả khi chưa mở gói
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync } from 'node:zlib'

const HERE = dirname(fileURLToPath(import.meta.url)), DATA = join(HERE, '..', 'data')
const option = (name, fallback) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : fallback)
const OUT = resolve(option('out', join(HERE, '..', '..', '..', '..', 'kho-online'))), SIZE = Number(option('size', 500))
const read = (path) => JSON.parse(readFileSync(join(DATA, path), 'utf8'))
const index = read('index.json')
const links = Object.create(null)
for (const { file } of read('links/index.json').files) Object.assign(links, read(file))
const all = index.packs.flatMap((p) => read(p.file))
const ready = new Set(all.filter((e) => !e.d).map((e) => e.w.toLowerCase()))

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], BAND = { A1: 'A', A2: 'A', B1: 'B', B2: 'B', C1: 'C', C2: 'C' }
const order = new Map(all.map((e, i) => [e.w, i]))
const entries = all.filter((e) => !e.d).map((e) => {
  const link = links[e.w] ?? {}
  const out = { ...e }
  if (e.f) {
    // Nghĩa của từ chưa soạn tay lấy từ từ điển nguồn: chỉ giữ chữ và từ loại.
    out.f = e.f.map(([w, pos, vi]) => (ready.has(w.toLowerCase()) ? [w, pos, vi] : [w, pos]))
  }
  // Câu tiếng Anh không có bản dịch: bỏ, vì từ nào cũng đã có câu ví dụ kèm dịch.
  out.x = e.x.filter(([, vi]) => vi)
  if (link.c) {
    const c = link.c.map(([tip, list]) => [tip, list.filter(([w]) => !tip.startsWith('Hai từ') || ready.has(w.toLowerCase()))]).filter(([, list]) => list.length)
    if (c.length) out.c = c
  }
  const p = (link.p ?? []).filter(([, vi, en], i) => i < (link.pn ?? 0) || (!vi && en))
  if (p.length) (out.p = p), (out.pn = Math.min(link.pn ?? 0, p.length))
  if (link.kn) out.k = link.k.slice(0, link.kn)
  if (link.kx) out.kx = link.kx
  for (const key of ['v', 's', 'u', 'g', 'e', 'o']) if (link[key]) out[key] = link[key]
  return out
})

// Kho trên mạng chỉ nhận từ đủ phần cốt lõi.
const poor = entries.filter((e) => !e.ipa || !e.x.length || !e.m[0][1].length)
if (poor.length) throw new Error(`Từ thiếu phần cốt lõi: ${poor.map((e) => e.w).slice(0, 10)}`)
rmSync(OUT, { recursive: true, force: true })
mkdirSync(join(OUT, 'k'), { recursive: true })
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 8)
const sum = { raw: 0, br: 0, max: 0 }
const save = (name, data) => {
  const text = JSON.stringify(data), file = `${name}.${hash(text)}.json`
  writeFileSync(join(OUT, file), text)
  const br = brotliCompressSync(text).length
  sum.raw += Buffer.byteLength(text), (sum.br += br), (sum.max = Math.max(sum.max, br))
  return { file, br }
}
const packs = [], where = new Map()
for (const band of ['A', 'B', 'C']) {
  // Trong một gói: cùng cấp, cùng chủ đề đứng cạnh nhau, nén tốt hơn.
  const list = entries.filter((e) => BAND[e.lv] === band).sort((a, b) => LEVELS.indexOf(a.lv) - LEVELS.indexOf(b.lv) || a.t.localeCompare(b.t) || order.get(a.w) - order.get(b.w))
  for (let i = 0; i < list.length; i += SIZE) {
    const chunk = list.slice(i, i + SIZE), { file, br } = save(`k/${band}${i / SIZE + 1}`, chunk)
    chunk.forEach((e) => where.set(e.w, packs.length))
    packs.push({ file, band, n: chunk.length, br })
  }
}
const short = (e) => e.m[0][1][0].split(/[,;]/)[0].replace(/\s*\([^)]*\)/g, '').trim() || e.m[0][1][0]
const look = save('tra', entries.map((e) => [e.w, short(e), LEVELS.indexOf(e.lv), e.t, where.get(e.w)]))
// Lập trình web, từ chức năng, dạng biến đổi: tệp nhỏ, tải cùng mục tra.
const more = Object.fromEntries(Object.entries(index.extras).map(([name, { file }]) => [name, save(name, read(file)).file]))
const version = hash(packs.map((p) => p.file).join() + look.file + Object.values(more).join())
writeFileSync(join(OUT, 'moi-nhat.json'), JSON.stringify({ v: version, words: entries.length, topics: index.topics, tra: look.file, more, packs }))
writeFileSync(join(OUT, 'LICENSE.md'), `# Giấy phép\n\nKho từ này theo CC BY-SA 4.0. Nguồn: CEFR-J Vocabulary Profile (Tono Laboratory, TUFS), Octanove Vocabulary Profile C1/C2 (CC BY-SA 4.0), WordNet 3.1 (Princeton), MorphyNet (CC BY-SA 3.0), FrequencyWords (CC BY-SA 4.0), Britfone (MIT), ipa-dict (MIT), CMUdict. Nghĩa tiếng Việt, câu ví dụ có dịch, từ dễ nhầm, cụm từ: nhóm làm app tự soạn.\n`)
console.log(`${entries.length} từ (bỏ ${all.length - entries.length} từ chưa soạn), ${packs.length} gói + mục tra; thô ${(sum.raw / 1024).toFixed(0)} KB, brotli ${(sum.br / 1024).toFixed(0)} KB, gói lớn nhất ${(sum.max / 1024).toFixed(1)} KB, mục tra ${(look.br / 1024).toFixed(1)} KB, phiên bản ${version}`)
