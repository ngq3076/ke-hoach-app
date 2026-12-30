// Dựng bản bấm thử "Học tiếng Anh" từ nguon/vocab/ và dữ liệu thật của kho từ.
//   node docs/thiet-ke/chi-tiet/dung-tu-vung.mjs [--kho <thư mục kho của repo dictionary>]
// Không ghi --kho thì tải từ GitHub (repo công khai ngq3076/dictionary).
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { thay } from './nguon/khung/kieu.mjs'
const here = dirname(fileURLToPath(import.meta.url)), at = process.argv.indexOf('--kho')
const dir = at > 0 ? process.argv[at + 1] : null
if (dir && !existsSync(join(dir, 'moi-nhat.json'))) throw new Error(`Không thấy moi-nhat.json trong ${dir}`)
const load = async (file) => {
  if (dir) return JSON.parse(readFileSync(join(dir, file), 'utf8'))
  const res = await fetch(`https://raw.githubusercontent.com/ngq3076/dictionary/main/kho/${file}`)
  if (!res.ok) throw new Error(`Tải ${file}: ${res.status}`)
  return res.json()
}
const index = await load('moi-nhat.json')
const thuong = (await Promise.all(index.packs.map((p) => load(p.file)))).flat(), nghe = (await Promise.all(index.it.topics.map((t) => load(t.file)))).flat()
// Mỗi chủ đề, mỗi mức lấy vài từ; xếp xen kẽ chủ đề để danh sách trong ngày không dồn một chỗ.
const pick = (all, topics, band, per, must) => {
  const seen = {}, chosen = all.filter((e) => { const key = e.t + band(e); if (must.includes(e.w)) return true; return (seen[key] = (seen[key] ?? 0) + 1) <= per })
  const nth = {}
  return chosen.map((e) => [nth[e.t + band(e)] = (nth[e.t + band(e)] ?? 0) + 1, topics.indexOf(e.t), e]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , e]) => e)
}
const slim = ({ alt, ip, kn, pn, ...e }) => ({ ...e, ...(e.k ? { k: e.k.slice(0, 6) } : {}), ...(e.p ? { p: e.p.slice(0, 5) } : {}), ...(e.f ? { f: e.f.slice(0, 5) } : {}) })
const enTopics = Object.entries(index.topics).map(([id, name]) => ({ id, name, n: thuong.filter((e) => e.t === id).length }))
const chung = ['branch', 'thread', 'commit', 'class', 'run', 'host', 'cloud']
const en = pick(thuong, enTopics.map((t) => t.id), (e) => e.lv[0], 2, [...chung, 'desert', 'evolution', 'decision', 'discuss', 'advice', 'look']).map(slim)
const it = pick(nghe, index.it.topics.map((t) => t.id), (e) => e.lv, 2, [...chung, 'deploy', 'cache', 'inheritance', 'polymorphism', 'authentication']).map(slim)
const data = { en: { topics: enTopics, words: en }, it: { groups: index.it.groups, topics: index.it.topics.map(({ id, name, group, n }) => ({ id, name, group, n })), words: it } }

const page = (title, body, code) => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600&display=swap">
<style>body{margin:0}button:focus-visible,input:focus-visible{outline:2px solid #1d4ed8;outline-offset:2px}</style>
</helmet>
${body.trim()}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
${code.trim()}
</script>
</body>
</html>
`
const src = (f) => readFileSync(join(here, 'nguon/vocab', f), 'utf8')
writeFileSync(join(here, 'English.dc.html'), page('Học tiếng Anh', thay(src('man-hinh.html')), src('logic.js').replace('__DATA__', () => JSON.stringify(data).replace(/</g, '\\u003c'))))
for (const [file, start, title] of [['EnglishIT', 'it', 'Học tiếng Anh, mục Chuyên ngành CNTT'], ['VocabWord', 'word', 'Chi tiết một từ'], ['EnglishSettings', 'settings', 'Từ mới mỗi ngày'], ['EnglishCard', 'card', 'Thẻ Học tiếng Anh trên Hôm nay']])
  writeFileSync(join(here, `${file}.dc.html`), page(title, `<div style="width: 390px; height: 844px; font-family: 'Be Vietnam Pro', system-ui, sans-serif; color: #18181b"><dc-import name="English" start="${start}" hint-size="390px,844px"></dc-import></div>`, 'class Component extends DCLogic {\n  renderVals() { return {}; }\n}'))
console.log(`Đã dựng 5 khung Học tiếng Anh: ${en.length} từ thường, ${it.length} từ CNTT, kho ${index.v}`)
