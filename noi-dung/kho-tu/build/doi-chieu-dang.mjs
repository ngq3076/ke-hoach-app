// Đối chiếu phần tra dạng biến đổi (tim-goc.mjs + data/bien-doi.json) với hai nguồn độc lập.
//   node doi-chieu-dang.mjs --src <thư mục nguồn>      (nguồn: fetch-sources.sh; chạy sau build.mjs)
// Nguồn: MorphyNet (từ Wiktionary, UniMorph) cho cả dạng đều và bất quy tắc; SCOWL (Kevin Atkinson) chỉ ghi bất quy tắc.
// In ra:
//   1. Dạng đều MorphyNet ghi mà luật không ra (bỏ các dòng rác đã biết của MorphyNet như "go countable").
//   2. Dạng bất quy tắc cả hai nguồn cùng ghi mà bảng chưa có: thêm vào grammar.vi.txt hoặc bien-doi.vi.txt.
//   3. Gợi ý mà luật đưa ra cho 50.000 từ hay gặp không có trong kho, nhưng không nguồn nào ghi: đọc lướt để tìm gợi ý sai.
// Không sửa tệp nào. Lần chạy 30/12/2026: xem "Tra dạng biến đổi" trong MODULE.md.
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { timGoc } from './tim-goc.mjs'

const HERE = dirname(fileURLToPath(import.meta.url)), DATA = join(HERE, '..', 'data')
const at = process.argv.indexOf('--src')
if (at < 0) {
  console.error('Cách dùng: node doi-chieu-dang.mjs --src <thư mục nguồn>')
  process.exit(1)
}
const source = (...parts) => join(resolve(process.argv[at + 1]), ...parts)
const read = (file) => JSON.parse(readFileSync(join(DATA, file), 'utf8'))
const index = read('index.json')
const pos = new Map()
for (const e of index.packs.flatMap((p) => read(p.file))) {
  const key = e.w.toLowerCase()
  pos.set(key, new Set([...(pos.get(key) ?? []), ...e.m.map(([p]) => p)]))
}
const small = new Set(read('chuc-nang.json').map((e) => e.w.toLowerCase()))
const bang = read('bien-doi.json'), co = (w) => pos.has(w) || small.has(w), loai = (w) => pos.get(w)
const tra = (w) => timGoc(w, bang, co, loai)
const CHU = /^[a-z]+$/

// MorphyNet: lemma, dạng, nhãn, cách tách ("-" là bất quy tắc).
const TAG = /^(N[|;]PL|V[|;]PRS;3;SG|V[|;]V\.PTCP;(PRS|PST)|V[|;]PST|ADJ[|;](CMPR|SPRL))$/
const RAC = new Set(['countable']) // MorphyNet ghi nhầm "go countable N;PL" cho hàng trăm danh từ
const morph = new Map() // "dạng>gốc" -> có quy tắc không
for (const line of readFileSync(source('src-morph', 'repo', 'eng', 'eng.inflectional.v1.tsv'), 'utf8').split('\n')) {
  const [lemma, form, tag, seg] = line.split('\t')
  if (!form || !TAG.test(tag ?? '') || RAC.has(form)) continue
  const g = lemma.toLowerCase(), f = form.toLowerCase()
  if (f === g || !CHU.test(f) || !pos.has(g)) continue
  // Nhãn phải khớp từ loại trong kho, để "known better" (MorphyNet coi known là tính từ) không lọt vào.
  const p = pos.get(g)
  if (tag.startsWith('ADJ') && !p.has('a') && !p.has('r')) continue
  morph.set(`${f}>${g}`, morph.get(`${f}>${g}`) || seg !== '-')
}

// SCOWL: "... : gốc <loại> {nghĩa}: dạng, dạng"; dòng "- <loại>: ..." nối vào gốc ở dòng trên trong cùng đoạn.
const scowl = new Set()
let last = ''
for (const line of readFileSync(source('src-scowl', 'data', 'scowl-pre.txt'), 'utf8').split('\n')) {
  if (!line.trim()) {
    last = ''
    continue
  }
  const m = line.match(/\]: (.+?) <([^>]+)>(?: \{[^}]*\})?(?:: (.*))?$/)
  if (!m) continue
  if (m[1] !== '-') last = m[1]
  const g = (m[1] === '-' ? last : m[1]).toLowerCase()
  if (!m[3] || !['v', 'n', 'aj', 'av'].includes(m[2].split('/')[0]) || !pos.has(g)) continue
  // (a | ~: b) là hai cách viết đều dùng; @: là dạng cổ, bỏ.
  const list = m[3].replace(/\(([^)]*)\)/g, (_, inner) => inner.split('|').map((s) => s.trim()).filter((s) => !s.startsWith('@')).map((s) => s.replace(/^~:\s*/, '')).join(','))
  for (const f of list.split(',').map((s) => s.trim().toLowerCase())) if (f && f !== '-' && f !== g && CHU.test(f)) scowl.add(`${f}>${g}`)
}

const ra = (pair) => {
  const [f, g] = pair.split('>')
  return tra(f).includes(g)
}
const deu = [...morph].filter(([, r]) => r).map(([p]) => p)
const thieuDeu = deu.filter((p) => !ra(p))
const haiNguon = [...scowl].filter((p) => morph.has(p))
const thieuBqt = haiNguon.filter((p) => !ra(p))
console.log(`1. Dạng đều: luật ra ${deu.length - thieuDeu.length}/${deu.length} (${((100 * (deu.length - thieuDeu.length)) / deu.length).toFixed(2)}%). Chưa ra: ${thieuDeu.join(' ') || 'không có'}`)
console.log(`2. Bất quy tắc hai nguồn cùng ghi: bảng ra ${haiNguon.length - thieuBqt.length}/${haiNguon.length}. Chưa có: ${thieuBqt.join(' ') || 'không có'}`)

// 3. Gợi ý không nguồn nào ghi, trên từ hay gặp không có trong kho.
const nguon = new Set([...morph.keys(), ...scowl])
const freq = readFileSync(source('src-freq', 'en_50k.txt'), 'utf8').split('\n').map((l) => l.split(' ')[0]).filter((w) => CHU.test(w) && !co(w))
const la = []
let tong = 0
for (const w of freq) for (const g of tra(w).filter((g) => g !== w)) tong++, nguon.has(`${w}>${g}`) || la.push(`${w}>${g}`)
console.log(`3. Gợi ý cho ${freq.length} từ hay gặp ngoài kho: ${tong}, trong đó ${la.length} không nguồn nào ghi (phần lớn đúng nhưng nguồn thiếu; đọc lướt tìm cái sai):`)
console.log(la.join(' '))
