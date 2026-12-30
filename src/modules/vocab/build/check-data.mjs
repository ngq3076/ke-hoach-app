// Kiểm tra kho từ đã xuất. Chạy sau build.mjs: node check-data.mjs [thư mục data]
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { timGoc } from './tim-goc.mjs'

const DATA = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..', 'data'))
const BUDGET = { pack: 100 * 1024, packGzip: 35 * 1024, starter: 80 * 1024, index: 20 * 1024, partSize: 200 }
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const BAND = { A1: 'A', A2: 'A', B1: 'B', B2: 'B', C1: 'C', C2: 'C' }
const POS = ['v', 'n', 'a', 'r']

const problems = []
const fail = (message) => problems.push(message)
const read = (path) => readFileSync(join(DATA, path), 'utf8')
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10)
const isText = (value) => typeof value === 'string' && value.trim() === value && value.length > 0
const balanced = (text) => {
  let open = 0
  for (const c of text) {
    if (c === '(') open++
    else if (c === ')' && --open < 0) return false
  }
  return open === 0
}
// Nghĩa mà chỉ trỏ sang từ khác hoặc còn rác của từ điển nguồn.
const junk = (text) => /^(xem|\(như\))\s+[a-z' -]+$/.test(text) || text.includes('(từ Mỹ') || !balanced(text)

const index = JSON.parse(read('index.json'))
if (Buffer.byteLength(read('index.json')) > BUDGET.index) fail('index.json vượt ngân sách')

const listed = new Set(index.packs.map((p) => p.file.replace('packs/', '')))
for (const file of readdirSync(join(DATA, 'packs'))) if (!listed.has(file)) fail(`Gói thừa không có trong index: ${file}`)

const byWord = new Map()
const checkEntry = (entry, where) => {
  const name = `${where}: ${entry.w}`
  if (!isText(entry.w)) fail(`${where}: mục thiếu từ`)
  if (!LEVELS.includes(entry.lv)) fail(`${name}: cấp độ sai "${entry.lv}"`)
  if (!index.topics[entry.t]) fail(`${name}: chủ đề sai "${entry.t}"`)
  if (!Array.isArray(entry.m) || !entry.m.length) return fail(`${name}: không có nghĩa`)
  const seen = new Set()
  for (const [pos, senses] of entry.m) {
    if (!POS.includes(pos) || seen.has(pos)) fail(`${name}: từ loại sai hoặc lặp "${pos}"`)
    seen.add(pos)
    if (!senses?.length) fail(`${name}: từ loại "${pos}" không có nghĩa`)
    for (const sense of senses ?? []) if (!isText(sense) || junk(sense)) fail(`${name}: nghĩa lỗi "${sense}"`)
  }
  for (const [word, pos, gloss] of entry.f ?? []) {
    if (!isText(word) || !POS.includes(pos) || !isText(gloss) || !balanced(gloss)) fail(`${name}: họ từ lỗi "${word} ${pos} ${gloss}"`)
    if (word === entry.w) fail(`${name}: họ từ chứa chính nó`)
  }
  for (const pair of entry.x ?? []) if (pair.length !== 2 || !isText(pair[0]) || typeof pair[1] !== 'string') fail(`${name}: ví dụ lỗi`)
  for (const [pos, ipa] of entry.ip ?? []) if (!entry.m.some(([p]) => p === pos) || !isText(ipa)) fail(`${name}: phiên âm theo từ loại lỗi`)
  if (entry.n !== undefined && !isText(entry.n)) fail(`${name}: lưu ý lỗi`)
}

let total = 0
for (const pack of index.packs) {
  if (!existsSync(join(DATA, pack.file))) {
    fail(`Thiếu gói ${pack.file}`)
    continue
  }
  const text = read(pack.file)
  const list = JSON.parse(text)
  if (hash(text) !== pack.h) fail(`${pack.file}: mã nội dung không khớp index`)
  if (list.length !== pack.count) fail(`${pack.file}: số từ không khớp index`)
  if (list.length > BUDGET.partSize) fail(`${pack.file}: quá ${BUDGET.partSize} từ`)
  if (Buffer.byteLength(text) > BUDGET.pack || gzipSync(text).length > BUDGET.packGzip) fail(`${pack.file}: vượt ngân sách dung lượng`)
  total += list.length
  for (const entry of list) {
    checkEntry(entry, pack.file)
    if (entry.t !== pack.topic || BAND[entry.lv] !== pack.band) fail(`${pack.file}: "${entry.w}" nằm sai gói`)
    if (byWord.has(entry.w)) fail(`Từ lặp: ${entry.w}`)
    byWord.set(entry.w, entry)
  }
}
if (total !== index.words) fail(`Tổng số từ ${total} khác index ${index.words}`)

const starterText = read('starter.json')
const starter = JSON.parse(starterText)
if (Buffer.byteLength(starterText) > BUDGET.starter) fail('starter.json vượt ngân sách')
if (hash(starterText) !== index.starter.h || starter.length !== index.starter.count) fail('starter.json không khớp index')
for (const entry of starter) if (JSON.stringify(byWord.get(entry.w)) !== JSON.stringify(entry)) fail(`starter: "${entry.w}" khác bản trong gói`)
const extra = {}
for (const [name, info] of Object.entries(index.extras)) {
  const text = read(info.file)
  if (hash(text) !== info.h) fail(`${info.file}: mã nội dung không khớp index`)
  if (gzipSync(text).length > 40 * 1024) fail(`${info.file}: vượt 40 KB nén`)
  extra[name] = JSON.parse(text)
}
if (hash(index.packs.map((p) => p.h).join('') + index.starter.h + Object.values(index.extras).map((e) => e.h).join('')) !== index.version) fail('index.version không khớp nội dung')

// Những điều người dùng sẽ để ý ngay nếu sai.
const posOf = (word) => (byWord.get(word)?.m ?? []).map(([pos]) => pos)
const familyOf = (word) => (byWord.get(word)?.f ?? []).map(([other]) => other)
const expect = (test, message) => test || fail(`Ca mẫu: ${message}`)
expect(posOf('hard').includes('a') && posOf('hard').includes('r'), '"hard" phải có cả tính từ và trạng từ')
expect(/hardly/i.test(byWord.get('hard')?.n ?? ''), '"hard" phải có lưu ý về "hardly"')
expect(!familyOf('hard').includes('hardly'), '"hardly" không được nằm trong họ của "hard"')
expect(JSON.stringify(byWord.get('hardly')?.m).includes('hầu như không'), '"hardly" phải nghĩa là "hầu như không"')
expect(familyOf('happy').includes('happiness') && familyOf('happy').includes('unhappy'), 'họ của "happy" thiếu "happiness" hoặc "unhappy"')
expect(byWord.get('desert')?.ipa === 'ˈdezət' && byWord.get('desert')?.ip?.some(([pos]) => pos === 'v'), '"desert" (sa mạc) phải nhấn âm đầu, có thêm cách đọc của động từ')
for (const entry of starter) if (entry.d) fail(`starter: "${entry.w}" chưa soạn lại`)
for (const entry of byWord.values()) if (!entry.d && !(entry.x ?? []).some(([en, vi]) => vi && /^["“A-Z].*[.?!]$/.test(en))) fail(`"${entry.w}" đã soạn tay mà thiếu câu ví dụ trọn vẹn có dịch`)
const basic = [...byWord.values()].filter((e) => e.lv === 'A1' || e.lv === 'A2')
const noViExample = basic.filter((e) => !(e.x ?? []).some((pair) => pair[1]))
expect(!noViExample.length, `${noViExample.length} từ cấp A thiếu ví dụ tiếng Việt: ${noViExample.slice(0, 5).map((e) => e.w)}`)

// Mỗi nghĩa một câu ở cấp A, B1: câu chính (nghĩa ghi ở "i") cộng các câu ở "y" phải phủ hết nghĩa.
for (const e of byWord.values()) {
  const senses = e.m.flatMap(([pos, list]) => list.map((_, i) => pos + i))
  const told = [...(e.i ? [e.i] : []), ...(e.y ?? []).map(([sense]) => sense)]
  if (e.y && (new Set(told).size !== told.length || told.some((s) => !senses.includes(s)))) fail(`"${e.w}": câu theo nghĩa lặp hoặc trỏ sai nghĩa`)
  for (const [, en, vi] of e.y ?? []) if (!isText(en) || !isText(vi) || !/^["“A-Z].*[.?!]["”]?$/.test(en)) fail(`"${e.w}": câu theo nghĩa lỗi "${en}"`)
}
// Nguyên âm nhấn ở cuối từ phải dài: see /siː/, không phải /si/. Lỗi này từng lọt vì phép đối chiếu bỏ qua độ dài.
for (const e of byWord.values()) for (const ipa of [e.ipa, e.us]) if (ipa && !/[ -]/.test(e.w) && (/ˈ[^ɑɒɔəɜɪiʊuæʌaoeɛ]*[iʊu]$/.test(ipa) || /^[^ɑɒɔəɜɪiʊuæʌaoeɛˈ]*[iʊu]$/.test(ipa))) fail(`"${e.w}": phiên âm "${ipa}" thiếu dấu dài`)
// Từ chức năng, Lập trình web, dạng biến đổi.
const small = new Map(extra['chuc-nang'].map((e) => [e.w, e])), web = new Map(extra['lap-trinh'].map((e) => [e.w, e]))
for (const e of [...small.values(), ...web.values()]) if (!isText(e.ipa) || !e.m.length || !e.x.every((pair) => pair.length === 2 && pair.every(isText))) fail(`"${e.w}": mục phụ thiếu phần`)
for (const w of ['because', 'should', 'must', 'something', 'if', 'would']) expect(small.has(w), `thiếu từ chức năng "${w}"`)
for (const w of ['variable', 'array', 'class', 'object', 'constructor', 'token', 'commit']) expect(web.has(w), `thiếu từ lập trình "${w}"`)
for (const w of web.keys()) expect([...byWord.values()].some((e) => e.w.toLowerCase() === w.toLowerCase() && e.it), `"${w}" chưa có dấu "it" trong gói từ`)
const inData = (w) => byWord.has(w) || small.has(w)
const mainPos = new Map()
for (const e of byWord.values()) mainPos.set(e.w.toLowerCase(), new Set([...(mainPos.get(e.w.toLowerCase()) ?? []), ...e.m.map(([pos]) => pos)]))
const traGoc = (go) => timGoc(go, extra['bien-doi'], inData, (w) => mainPos.get(w))
for (const [go, goc] of [['went', 'go'], ['bought', 'buy'], ['children', 'child'], ['running', 'run'], ['studies', 'study'], ['bigger', 'big'], ['better', 'good'], ['lying', 'lie'], ['knives', 'knife'], ['happily', 'happy'], ['made', 'make'], ['making', 'make'],
  ['lay', 'lie'], ['lain', 'lie'], ['undertook', 'undertake'], ['theses', 'thesis'], ['hoping', 'hope'], ['stopped', 'stop'], ['panicked', 'panic'], ['leaves', 'leaf'], ['leaves', 'leave'], ['dyed', 'dye']]) {
  expect(timGoc(go, extra['bien-doi'], inData).includes(goc), `tra "${go}" phải ra "${goc}"`)
  expect(traGoc(go).includes(goc), `tra "${go}" (có từ loại) phải ra "${goc}"`)
}
// Gợi ý sai từng có trước khi chặn (đo bằng doi-chieu-dang.mjs ngày 30/12/2026).
for (const [go, sai] of [['hoping', 'hop'], ['hated', 'hat'], ['notes', 'not'], ['james', 'jam'], ['dying', 'dye'], ['believes', 'belief'], ['added', 'ad'], ['using', 'us'], ['miller', 'mill'], ['caves', 'cafe']])
  expect(!traGoc(go).includes(sai), `tra "${go}" không được ra "${sai}"`)
for (const key of Object.keys(extra['bien-doi'])) if (!/^[a-z]+$/.test(key)) fail(`bien-doi: khóa hỏng "${key}"`)

// Phần liên kết: từ dễ nhầm, phrasal verb, collocation (build-links.mjs).
const linkIndex = JSON.parse(read('links/index.json'))
if (linkIndex.words !== index.version) fail('links dựng từ bản kho khác: chạy lại build-links.mjs')
const linked = new Map()
for (const item of linkIndex.files) {
  const text = read(item.file)
  if (hash(text) !== item.h) fail(`${item.file}: mã nội dung không khớp`)
  if (gzipSync(text).length > 40 * 1024) fail(`${item.file}: vượt 40 KB nén`)
  const inPack = new Set(JSON.parse(read(item.file.replace('links/', 'packs/'))).map((e) => e.w))
  for (const [word, link] of Object.entries(JSON.parse(text))) {
    const name = `${item.file}: ${word}`
    if (!inPack.has(word)) fail(`${name}: không có trong gói từ`)
    linked.set(word, link)
    for (const [tip, list] of link.c ?? []) {
      if (!isText(tip) || !list.length) fail(`${name}: nhóm dễ nhầm lỗi`)
      for (const [other, gloss] of list) if (!isText(other) || !isText(gloss) || other === word) fail(`${name}: từ dễ nhầm lỗi "${other}"`)
    }
    for (const [phrase, pair] of Object.entries(link.kx ?? {})) if (!link.k?.some(([p]) => p === phrase) || pair.length !== 2 || !pair.every(isText)) fail(`${name}: câu của cụm lỗi "${phrase}"`)
    for (const [kind, count] of [['p', 'pn'], ['k', 'kn']]) {
      const list = link[kind] ?? []
      if (list.length && !(link[count] >= 0 && link[count] <= list.length)) fail(`${name}: "${count}" sai`)
      if (new Set(list.map(([phrase]) => phrase)).size !== list.length) fail(`${name}: cụm lặp`)
      for (const [phrase, vi, en] of list) if (!isText(phrase) || !(isText(vi) || (vi === '' && isText(en))) || /[~=;]$/.test(phrase)) fail(`${name}: cụm lỗi "${phrase}"`)
    }
  }
}
for (const [word, link] of linked) {
  const name = `links: ${word}`
  if (link.v && (link.v.length !== 2 || !link.v.every(isText))) fail(`${name}: động từ bất quy tắc lỗi`)
  for (const key of ['g', 'e']) for (const pair of link[key] ?? []) if (pair.length !== 2 || !pair.every(isText)) fail(`${name}: "${key}" lỗi`)
  for (const other of link.o ?? []) if (!byWord.has(other) && ![...byWord.keys()].some((w) => w.toLowerCase() === other)) fail(`${name}: trái nghĩa "${other}" không có trong kho`)
}
expect(linked.get('go')?.v?.[0] === 'went' && linked.get('advice')?.u === 1, 'go/went, advice không đếm được')
expect(linked.get('enjoy')?.g?.[0][0].includes('V-ing') && linked.get('discuss')?.e?.length, 'enjoy + V-ing, lỗi discuss about')
expect(!familyOf('let').includes('letter') && !familyOf('take').includes('mistake'), 'họ từ không được có cặp sai nghĩa')
expect(byWord.get('barely')?.m[0][1][0].includes('hầu như không'), '"barely" phải là "vừa đủ, hầu như không"')
// Tiêu chí bắt buộc của người dùng. Cấp nằm trong DONE phải đủ mọi mục; chưa đủ thì không được coi là xong.
const DONE = ['A1', 'A2', 'B1']
const seenNone = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'da-xet.json'), 'utf8'))
const none = Object.fromEntries(['k', 'p', 'f'].map((key) => [key, new Set(seenNone[key].split('|'))]))
const RULES = {
  'nghĩa soạn tay': (e) => !e.d,
  'mỗi nghĩa một câu': (e) => e.m.reduce((n, [, list]) => n + list.length, 0) === 1 || (e.y?.length ?? 0) + 1 === e.m.reduce((n, [, list]) => n + list.length, 0),
  'ví dụ có dịch': (e) => (e.x ?? []).some((pair) => pair[1]),
  'phiên âm': (e) => isText(e.ipa),
  'chủ đề': (e) => index.topics[e.t] && e.t !== 'general',
  'họ từ': (e) => e.f?.length || none.f.has(e.w),
  collocation: (e) => linked.get(e.w)?.k?.length || none.k.has(e.w),
  'phrasal verb': (e) => !e.m.some(([pos]) => pos === 'v') || linked.get(e.w)?.p?.length || none.p.has(e.w),
}
const table = []
for (const [name, ok] of Object.entries(RULES)) {
  table.push(`${name}: ${LEVELS.map((lv) => {
    const list = [...byWord.values()].filter((e) => e.lv === lv)
    const bad = list.filter((e) => !ok(e))
    if (DONE.includes(lv)) for (const e of bad) fail(`"${e.w}" (${lv}) thiếu ${name}`)
    return `${lv} ${list.length - bad.length}/${list.length}`
  }).join(' · ')}`)
}
const confusedWith = (word) => (linked.get(word)?.c ?? []).flatMap(([, list]) => list.map(([other]) => other))
const phrasesOf = (word, kind) => (linked.get(word)?.[kind] ?? []).map(([phrase]) => phrase)
expect(confusedWith('evolution').includes('revolution') && confusedWith('stimulate').includes('simulate'), 'evolution/revolution, stimulate/simulate phải trỏ tới nhau')
expect(byWord.get('model')?.ipa === 'ˈmɒdəl' && byWord.get('water')?.us === 'ˈwɔːtər', 'phiên âm đã đối chiếu: model, water')
expect(confusedWith('desert').includes('dessert') && confusedWith('dessert').includes('desert'), 'desert và dessert phải trỏ tới nhau')
expect(confusedWith('accept').includes('except') && confusedWith('access').includes('excess'), 'accept/except, access/excess')
for (const rest of ['after', 'for', 'up', 'forward to', 'into']) expect(phrasesOf('look', 'p').includes(`look ${rest}`), `thiếu "look ${rest}"`)
expect(phrasesOf('decision', 'k').includes('make a decision') && phrasesOf('make', 'k').includes('make a decision'), '"make a decision" phải có ở cả decision và make')

if (problems.length) {
  console.log(problems.slice(0, 40).join('\n'))
  console.log(`LỖI: ${problems.length} vấn đề`)
  process.exit(1)
}
console.log(table.join('\n'))
console.log(`OK: ${total} từ trong ${index.packs.length} gói, phiên bản ${index.version}; ${linked.size} từ có liên kết`)
