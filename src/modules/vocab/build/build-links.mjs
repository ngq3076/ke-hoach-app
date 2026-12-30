// Dựng phần liên kết của từng từ: từ dễ nhầm, phrasal verb, collocation.
//   node build-links.mjs --src <thư mục nguồn>      (chạy sau build.mjs; nguồn: fetch-sources.sh)
// Xuất data/links/<tên gói>.json, mỗi gói đi cùng một gói từ. Không sửa gói từ.
//   c: [[mẹo, [[từ, nghĩa], ...]], ...]      p, k: [[cụm, nghĩa Việt, nghĩa Anh?], ...]
//   v: [quá khứ, phân từ]   s: số nhiều bất quy tắc   u: 1 nếu không đếm được   o: từ trái nghĩa
//   g: [[mẫu câu, ví dụ], ...]   e: [[sai, đúng], ...] lỗi người Việt hay mắc
//   pn, kn: số cụm đầu danh sách là hay gặp (soạn tay); phần sau hiện khi bấm "Xem tất cả".
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'

const HERE = dirname(fileURLToPath(import.meta.url))
const at = process.argv.indexOf('--src')
if (at < 0) {
  console.error('Cách dùng: node build-links.mjs --src <thư mục nguồn>')
  process.exit(1)
}
const source = (...parts) => join(resolve(process.argv[at + 1]), ...parts)
const DATA = join(HERE, '..', 'data')
const index = JSON.parse(readFileSync(join(DATA, 'index.json'), 'utf8'))
const packs = index.packs.map((p) => ({ ...p, list: JSON.parse(readFileSync(join(DATA, p.file), 'utf8')) }))
const entries = packs.flatMap((p) => p.list)
const byWord = new Map(entries.map((e) => [e.w.toLowerCase(), e]))
const rank = new Map(readFileSync(source('src-freq', 'en_50k.txt'), 'utf8').split('\n').map((l, i) => [l.split(' ')[0], i]))
const rankOf = (w) => rank.get(w) ?? 99999

// ---------- Dạng gốc của một từ trong cụm (decisions -> decision, shook -> shake) ----------
const IRREGULAR = { made: 'make', took: 'take', taken: 'take', gave: 'give', given: 'give', went: 'go', gone: 'go', got: 'get', kept: 'keep', shook: 'shake', broken: 'break', fallen: 'fall', lost: 'lose', people: 'person', children: 'child', lives: 'life', wives: 'wife', feet: 'foot', teeth: 'tooth', men: 'man', women: 'woman', worried: 'worry', bankrupt: 'bankrupt' }
const baseOf = (raw) => {
  const w = raw.toLowerCase()
  if (byWord.has(w)) return w
  if (Object.hasOwn(IRREGULAR, w)) return IRREGULAR[w]
  for (const [end, add] of [['ies', 'y'], ['ied', 'y'], ['es', ''], ['s', ''], ['ing', ''], ['ing', 'e'], ['ed', ''], ['ed', 'e']]) {
    const base = w.endsWith(end) && w.slice(0, -end.length) + add
    if (base && base.length > 2 && byWord.has(base)) return base
  }
  const doubled = w.match(/^(.+)(.)\2(ing|ed)$/)
  return doubled && byWord.has(doubled[1] + doubled[2]) ? doubled[1] + doubled[2] : null
}

// ---------- Phần soạn tay ----------
const problems = []
const lines = (file) => readFileSync(join(HERE, file), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
const pairs = (text, where) => text.split(';').map((part) => {
  const [left, right, extra] = part.split(' = ').map((s) => s?.trim())
  if (!left || !right || extra !== undefined) problems.push(`${where}: sai mẫu "${part.trim()}"`)
  return [left, right]
})
const links = new Map()
const linkOf = (word) => links.get(word) ?? links.set(word, { c: [], p: [], k: [] }).get(word)
const addPhrase = (word, kind, phrase, vi, en) => {
  const list = linkOf(word)[kind]
  const same = kind === 'p' ? (x) => x.toLowerCase() : keyOf
  const key = same(phrase)
  if (list.some((item) => same(item[0]) === key)) return false
  list.push(en ? [phrase, vi, en] : [phrase, vi])
  return true
}
// Coi "make a decision", "to make decision", "make decisions" là một.
const keyOf = (phrase) => phrase.toLowerCase().replace(/\b(to|a|an|the|one's|your|someone's|somebody's|someone|somebody|something)\b/g, ' ').trim().split(/\s+/).map((w) => baseOf(w) ?? w).join(' ')

// Từ không có mục riêng trong kho (do, have là trợ động từ): cụm của chúng vẫn hiện ở từ kia.
const outside = new Set()
const groups = []
for (const line of lines('confusables.vi.txt')) {
  const [body, tip] = line.split('|').map((s) => s.trim())
  if (!tip) problems.push(`confusables: thiếu mẹo "${line}"`)
  groups.push({ tip, words: pairs(body, 'confusables') })
}
for (const { tip, words } of groups) {
  if (new Set(words.map(([w]) => w)).size !== words.length || words.length < 2) problems.push(`confusables: nhóm lỗi ${words.map(([w]) => w)}`)
  for (const [word] of words) {
    // Một từ nằm ở nhiều nhóm thì hiện ở cả các nhóm đó: người dùng muốn vậy, gặp lại thì dễ nhớ.
    if (byWord.has(word.toLowerCase())) linkOf(word.toLowerCase()).c.push([tip, words.filter(([w]) => w !== word)])
  }
}
for (const line of [...lines('phrasal.vi.txt'), ...lines('phrasal-them.vi.txt')]) {
  const [verb, body] = [line.slice(0, line.indexOf(':')).trim(), line.slice(line.indexOf(':') + 1)]
  if (!byWord.has(verb)) {
    outside.add(verb)
    continue
  }
  for (const [rest, vi] of pairs(body, `phrasal ${verb}`)) if (!addPhrase(verb, 'p', `${verb} ${rest}`, vi)) problems.push(`phrasal: lặp "${verb} ${rest}"`)
}
const LIGHT = new Set('be not all more most other same such own very too just now then here there up down out off on in over away back'.split(' '))
const cross = [], own = new Set()
// Cụm nằm ở ba tệp collocations*.vi.txt và ở ô "k:" cuối dòng của các tệp soạn nghĩa.
const newWeb = lines('lap-trinh.vi.txt').filter((line) => line[0] === '+').map((line) => line.slice(1))
const inline = [...lines('core-b1.vi.txt'), ...newWeb].flatMap((line) => {
  const cells = line.split('|'), k = cells.find((c) => c.startsWith('k:'))
  return k ? [`${cells[0]}: ${k.slice(2)}`] : []
})
for (const line of [...lines('collocations.vi.txt'), ...lines('collocations-a.vi.txt'), ...lines('collocations-b1.vi.txt'), ...inline]) {
  const [word, body] = [line.slice(0, line.indexOf(':')).trim().toLowerCase(), line.slice(line.indexOf(':') + 1)]
  if (!byWord.has(word)) outside.add(word)
  for (const [pattern, vi] of pairs(body, `collocations ${word}`)) {
    const phrase = pattern.replaceAll('~', byWord.get(word)?.w ?? word)
    if (byWord.has(word)) addPhrase(word, 'k', phrase, vi), own.add(`${word}|${phrase}`)
    cross.push([word, phrase, vi])
  }
}
for (const [owner, phrase, vi] of cross) {
  for (const base of new Set(phrase.split(/[\s-]+/).map(baseOf))) if (base && base !== owner && !LIGHT.has(base)) addPhrase(base, 'k', phrase, vi)
}
for (const link of links.values()) (link.pn = link.p.length), (link.kn = link.k.length)
const curated = { groups: groups.length, p: [...links.values()].reduce((n, l) => n + l.pn, 0), k: cross.length }

// ---------- Từ điển Anh - Việt: phrasal verb và cụm có sẵn nghĩa ----------
const PARTICLES = new Set('up down out off on in over away back through about around round along for after into to by with at of from across aside together forward behind apart against under ahead upon without'.split(' '))
const FIXES = { hây: 'hãy', hoân: 'hoãn', đâ: 'đã', mâi: 'mãi', xâ: 'xã', đọi: 'đợi', ngâ: 'ngã', dâ: 'dã', lâng: 'lãng', giân: 'giãn', nhân: 'nhân' }
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').replace(/^[\s,;:.]+|[\s,;:.]+$/g, '')
  .replace(/[\p{L}]+/gu, (w) => (Object.hasOwn(FIXES, w) ? FIXES[w] : w))
// Bỏ nghĩa chỉ trỏ sang mục khác, và nhãn cổ, tục, lóng, chuyên ngành hẹp.
const RARE = /\((từ cổ|từ hiếm|xem|như|hàng hải|quân sự|từ lóng|thô tục|đánh bài|sử học|pháp lý|thể dục,thể thao|kỹ thuật|ngành|tôn giáo|săn bắn|đùa cợt|thơ ca|văn học|nghĩa hiếm|ê-cốt|điện học|giải phẫu|sinh vật|hoá học|âm nhạc|rađiô|từ mỹ)/i
const meaning = (vi) => {
  if (!vi || RARE.test(vi)) return ''
  const out = vi.replace(/\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').replace(/\s+([,;])/g, '$1').trim().replace(/^[,; ]+|[,; ]+$/g, '')
  return out && !/[()=]/.test(out) ? out : ''
}
const topItems = (html) => {
  const out = []
  for (const block of html.matchAll(/<ol[^>]*>([\s\S]*?)<\/ol>/g)) {
    let depth = 0, start = 0
    for (const tag of block[1].matchAll(/<(\/?)li>/g)) {
      if (!tag[1] && depth++ === 0) start = tag.index + 4
      else if (tag[1] && --depth === 0) out.push(block[1].slice(start, tag.index))
    }
  }
  return out
}
const SENTENCE = /^(i|he|she|it|we|you|they|who|what|how|where|when|why|there|this|that|these|those|his|her|my|your|our|their|don't|do|does|did|is|are|was|were|let|let's|please|can|will|shall|if|never|no|here|as|the|to be) /i
const phraseOk = (phrase, vi) => {
  const words = phrase.split(' ')
  return words.length >= 2 && words.length <= 6 && /^[a-z][a-z' -]+$/.test(phrase) && !SENTENCE.test(phrase) && vi.length >= 2 && vi.length <= 60 && vi.split(';').length <= 2
}
const normal = (phrase) => phrase.replace(/^to (?!be )/, '').replace(/\b(sb|somebody)\b/g, 'someone').trim()
const extraP = new Map(), extraK = new Map()
const push = (map, word, item) => (map.get(word) ?? map.set(word, []).get(word)).push(item)
const db = new DatabaseSync(source('src-evdict', 'EVDatabase.db'), { readOnly: true })
for (const row of db.prepare('select word, html from av').all()) {
  const word = row.word.replace(/^\uFEFF/, '').trim().toLowerCase()
  const parts = word.split(' ')
  const particleHead = parts.length > 1 && parts.length < 4 && parts.slice(1).every((w) => PARTICLES.has(w)) && byWord.get(parts[0])?.m.some(([pos]) => pos === 'v')
  if (particleHead) {
    const first = [...row.html.matchAll(/<li>([\s\S]*?)(?=<ul|<\/li>)/g)].map((m) => meaning(text(m[1]))).filter(Boolean).slice(0, 2)
    if (first.length) push(extraP, parts[0], [word, first.join('; ')])
    continue
  }
  if (!byWord.has(word) || parts.length > 1) continue
  for (const item of topItems(row.html)) {
    const cut = item.indexOf('<ul')
    if (cut < 0) continue
    const head = normal(text(item.slice(0, cut)).toLowerCase())
    const means = [...item.slice(cut).matchAll(/<li>([\s\S]*?)(?=<ul|<\/li>)/g)].filter((m) => !m[1].includes('<i>')).map((m) => meaning(text(m[1]))).filter(Boolean)
    if (!means.length) continue
    const bare = head.replace(/\b(someone|something|one's|oneself)\b/g, ' ').trim().split(/\s+/)
    if (bare[0] === word && bare.length > 1 && bare.length < 4 && bare.slice(1).every((w) => PARTICLES.has(w))) push(extraP, word, [bare.join(' '), means.slice(0, 2).join('; ')])
    else if (head.split(' ').map(baseOf).includes(word) && phraseOk(head, means[0])) push(extraK, word, [head, means[0]])
  }
  for (const m of row.html.matchAll(/<li>([^<]*?):<i>([^<]*)<\/i>/g)) {
    const phrase = normal(text(m[1]).toLowerCase()), vi = meaning(text(m[2]))
    if (vi && phrase.split(' ').map(baseOf).includes(word) && phraseOk(phrase, vi)) push(extraK, word, [phrase, vi])
  }
}
// Từ điển nguồn có nhiều lối nói cổ. Đếm trong lời nói hiện đại (phụ đề TED, chỉ đếm): cụm không ai dùng thì bỏ,
// phrasal verb hiếm thì xếp sau.
const STOP = new Set("someone something one's oneself a an the to of in on at for with by from and or as his her its their my your be is are was were been it him them".split(' '))
const bodyOf = (phrase) => phrase.split(' ').filter((w) => !['someone', 'something', "one's", 'oneself'].includes(w))
const wanted = new Map()
const want = (key) => wanted.set(key, 0)
const probes = (phrase) => {
  const main = phrase.split(' ').filter((w) => !STOP.has(w)).map((w) => baseOf(w) ?? w)
  return main.length > 1 ? main.slice(1).map((w, i) => `${main[i]}~${w}`) : [bodyOf(phrase).map((w) => baseOf(w) ?? w).join(' ')]
}
for (const list of extraK.values()) for (const [phrase] of list) probes(phrase).forEach(want)
for (const list of extraP.values()) for (const [phrase] of list) want(phrase)
for (const link of links.values()) for (const [phrase] of link.k) probes(phrase).forEach(want)
const baseCache = new Map()
const cachedBase = (w) => baseCache.get(w) ?? baseCache.set(w, baseOf(w) ?? w).get(w)
const hit = (key) => wanted.has(key) && wanted.set(key, wanted.get(key) + 1)
for (const line of readFileSync(source('src-iwslt', 'txt', 'train.en'), 'utf8').toLowerCase().replace(/&apos;/g, "'").split('\n')) {
  const tokens = (line.match(/[a-z][a-z'-]*/g) ?? []).map(cachedBase)
  for (let i = 0; i < tokens.length; i++) {
    for (let j = i + 1; j < Math.min(tokens.length, i + 5); j++) hit(`${tokens[i]}~${tokens[j]}`)
    let gram = tokens[i]
    for (let j = i + 1; j < Math.min(tokens.length, i + 4); j++) hit((gram += ` ${tokens[j]}`))
  }
}
const usage = (phrase) => Math.min(...probes(phrase).map((key) => wanted.get(key) ?? 0))
for (const [word, list] of extraK) extraK.set(word, list.filter(([phrase]) => usage(phrase) >= 2).sort((a, b) => usage(b[0]) - usage(a[0])))
for (const list of extraP.values()) list.sort((a, b) => wanted.get(b[0]) - wanted.get(a[0]))
// Cụm soạn tay: hay dùng đứng trước, để 5 cụm đầu là 5 cụm đáng học nhất. Cụm soạn riêng cho từ đó được ưu tiên hơn cụm mượn từ từ khác.
for (const [word, link] of links) {
  const score = new Map(link.k.map(([phrase], i) => [phrase, Math.log2(1 + usage(phrase)) + (own.has(`${word}|${phrase}`) ? 2 : 0) - i / 1000]))
  link.k.sort((a, b) => score.get(b[0]) - score.get(a[0]))
}
let fromDictP = 0, fromDictK = 0
for (const [word, list] of extraP) for (const [phrase, vi] of list) if (vi.length <= 90 && addPhrase(word, 'p', phrase, vi)) fromDictP++
const MAX_K = 40
for (const [word, list] of extraK) for (const [phrase, vi] of list) {
  if (linkOf(word).k.length >= Math.max(MAX_K, linkOf(word).kn)) break
  if (phrase.split(' ').length === 2 && linkOf(word).p.some(([p]) => p === phrase)) continue
  if (addPhrase(word, 'k', phrase, vi)) fromDictK++
}

// ---------- WordNet: phrasal verb mà từ điển Việt không có, giữ nghĩa tiếng Anh ----------
const dict = (file) => readFileSync(source('src-wordnet', 'package', 'dict', file), 'latin1')
const verbData = dict('data.verb')
let fromWordNet = 0
// Cấp A, B1 đã dịch xong (phrasal-them.vi.txt): cụm chỉ có nghĩa tiếng Anh còn lại là loại hiếm, bỏ.
const translated = new Set(['A1', 'A2', 'B1'])
for (const line of dict('index.verb').split('\n')) {
  const cells = line.split(' ')
  const phrase = cells[0].replaceAll('_', ' '), parts = phrase.split(' ')
  if (parts.length < 2 || !byWord.has(parts[0]) || translated.has(byWord.get(parts[0]).lv) || !parts.slice(1).every((w) => PARTICLES.has(w))) continue
  const offset = Number(cells.find((c) => /^\d{8}$/.test(c)))
  const gloss = verbData.slice(offset, verbData.indexOf('\n', offset)).split(' | ')[1].split(/; "|;/)[0].trim()
  if (addPhrase(parts[0], 'p', phrase, '', gloss)) fromWordNet++
}

// ---------- Từ dễ nhầm tự tìm: đọc giống hệt nhau, hoặc viết lệch đúng một chữ ----------
const { dictionary: cmu } = await import(pathToFileURL(source('src-cmu', 'package', 'index.js')).href)
const known = (a, b) => links.get(a)?.c.some(([, list]) => list.some(([w]) => w === b))
const related = (a, b) => (byWord.get(a).f ?? []).some(([w]) => w === b) || (byWord.get(b).f ?? []).some(([w]) => w === a) || (byWord.get(a).alt ?? []).includes(b) || (byWord.get(b).alt ?? []).includes(a)
const shortGloss = (w) => byWord.get(w).m[0][1][0].split(/[,;]/)[0].replace(/\([^)]*\)/g, '').trim() || byWord.get(w).m[0][1][0]
const single = [...byWord.keys()].filter((w) => /^[a-z]+$/.test(w) && rankOf(w) < 20000)
const auto = { sound: 0, spell: 0 }
const link2 = (a, b, tip, kind) => {
  if (known(a, b) || related(a, b)) return
  linkOf(a).c.push([tip, [[b, shortGloss(b)]]])
  linkOf(b).c.push([tip, [[a, shortGloss(a)]]])
  auto[kind]++
}
const bySound = new Map()
for (const w of single) if (Object.hasOwn(cmu, w)) (bySound.get(cmu[w].replace(/\d/g, '')) ?? bySound.set(cmu[w].replace(/\d/g, ''), []).get(cmu[w].replace(/\d/g, ''))).push(w)
for (const list of bySound.values()) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) link2(list[i], list[j], 'Hai từ đọc giống nhau (giọng Mỹ).', 'sound')
const masks = new Map()
// Bỏ cặp chỉ vần với nhau (mother, bother) và các đuôi -ing, -ly, -ness, -ed: ít ai nhầm.
const plain = single.filter((x) => x.length >= 6 && !/(ing|ly|ness|ed)$/.test(x))
for (const w of plain) for (let i = 1; i < w.length; i++) {
  const mask = `${w.slice(0, i)}_${w.slice(i + 1)}`
  masks.set(mask, [...(masks.get(mask) ?? []), w])
}
const near = new Set()
for (const list of masks.values()) for (const a of list) for (const b of list) if (a < b) near.add(`${a} ${b}`)
for (const w of plain.filter((x) => x.length >= 7)) for (let i = 1; i < w.length - 1; i++) {
  const less = w.slice(0, i) + w.slice(i + 1)
  if (plain.includes(less)) near.add(`${less} ${w}`)
}
for (const pair of near) {
  const [a, b] = pair.split(' ')
  link2(a, b, 'Hai từ viết chỉ lệch một chữ.', 'spell')
}

// ---------- Ngữ pháp đi kèm từ (soạn tay) ----------
const grammar = new Map(), lost = new Set(), count = { dt: 0, sn: 0, kd: 0, mau: 0, loi: 0 }
const slot = (word) => grammar.get(word) ?? grammar.set(word, {}).get(word)
for (const line of lines('grammar.vi.txt')) {
  const [kind, first, ...rest] = line.split('|').map((s) => s.trim())
  const need = { dt: 2, sn: 1, kd: 0, mau: 2, loi: 2 }[kind]
  if (need === undefined || rest.length !== need || rest.some((r) => !r)) {
    problems.push(`grammar: sai mẫu "${line}"`)
    continue
  }
  for (const word of kind === 'kd' ? first.split(',').map((s) => s.trim()) : [first]) {
    if (!byWord.has(word)) {
      lost.add(word)
      continue
    }
    count[kind]++
    const g = slot(word)
    if (kind === 'dt') g.v = rest
    else if (kind === 'sn') g.s = rest[0]
    else if (kind === 'kd') g.u = 1
    else (g[kind === 'mau' ? 'g' : 'e'] ??= []).push(rest)
  }
}

// ---------- Từ trái nghĩa (WordNet), chỉ lấy ở nghĩa đầu tiên của từ ----------
let opposites = 0
for (const [file, pos] of [['adj', 'a'], ['adv', 'r'], ['verb', 'v'], ['noun', 'n']]) {
  const body = dict(`data.${file}`)
  for (const line of dict(`index.${file}`).split('\n')) {
    const cells = line.split(' ')
    if (line[0] === ' ' || !byWord.has(cells[0]) || byWord.get(cells[0]).m[0][0] !== pos) continue
    const read = (offset) => body.slice(offset, body.indexOf('\n', offset)).split(' | ')[0].split(' ')
    const row = read(Number(cells.find((c) => /^\d{8}$/.test(c))))
    const n = parseInt(row[3], 16), names = Array.from({ length: n }, (_, i) => row[4 + 2 * i].replace(/\(.*\)/, '').toLowerCase())
    const at = 4 + 2 * n, found = new Set()
    for (let i = 0; i < Number(row[at]); i++) {
      const [sign, offset, , ends] = row.slice(at + 1 + 4 * i, at + 5 + 4 * i)
      if (sign !== '!' || names[parseInt(ends.slice(0, 2), 16) - 1] !== cells[0]) continue
      const other = read(Number(offset))[4 + 2 * (parseInt(ends.slice(2), 16) - 1)].replace(/\(.*\)/, '').toLowerCase()
      if (byWord.has(other)) found.add(other)
    }
    if (found.size) (slot(cells[0]).o = [...found]), opposites++
  }
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}

// ---------- Câu cho cụm: lấy từ chính các câu đã soạn trong kho ----------
const sentences = [], bySlot = new Map()
// Dạng bất quy tắc (had, came, was) về gốc theo bien-doi.json, để "She had a talk" khớp cụm "have a talk".
const IRR = JSON.parse(readFileSync(join(DATA, 'bien-doi.json'), 'utf8'))
// Dạng của be giữ nguyên: cụm như "wish you were here" cần đúng chữ "were", và luật khớp coi "be" là chỗ trống.
const sentenceBase = (w) => (byWord.has(w) || !Object.hasOwn(IRR, w) || IRR[w][0] === 'be' ? cachedBase(w) : IRR[w][0])
const tokensOf = (s) => (s.toLowerCase().match(/[a-z][a-z'-]*/g) ?? []).map(sentenceBase)
const addSentence = ([en, vi]) => {
  if (!vi) return
  const tokens = tokensOf(en), at = sentences.push({ en, vi, tokens }) - 1
  for (const t of new Set(tokens)) (bySlot.get(t) ?? bySlot.set(t, []).get(t)).push(at)
}
for (const e of entries) if (!e.d) (e.x ?? []).forEach(addSentence), (e.y ?? []).forEach(([, en, vi]) => addSentence([en, vi]))
for (const item of JSON.parse(readFileSync(join(DATA, 'lap-trinh.json'), 'utf8'))) item.x.forEach(addSentence)
for (const line of lines('cau-cum.vi.txt')) addSentence(line.split('|').map((s) => s.trim()))
// Đã đọc lại và thấy câu không đúng nghĩa của cụm: cau-cum-sai.txt, mỗi dòng cụm|câu.
const WRONG = new Set(lines('cau-cum-sai.txt'))
const SLOT = new Set("a an the one's your my his her its our their someone something somebody oneself be to".split(' '))
const cached = new Map()
const sentenceFor = (phrase) => {
  if (cached.has(phrase)) return cached.get(phrase)
  let need = tokensOf(phrase).filter((t) => !SLOT.has(t))
  if (need.length < 2) need = tokensOf(phrase).filter((t) => t === 'to' || t === 'be' || !SLOT.has(t)) // connect to, be able to
  let best = null
  if (need.length > 1) {
    const rare = need.reduce((a, b) => ((bySlot.get(a)?.length ?? 0) <= (bySlot.get(b)?.length ?? 0) ? a : b))
    for (const at of bySlot.get(rare) ?? []) {
      const { en, vi, tokens } = sentences[at]
      if (WRONG.has(`${phrase}|${en}`)) continue // câu đã đọc lại là sai nghĩa: xét câu khác, đừng bỏ cả cụm
      let pos = -1, gap = 0, ok = true
      for (const t of need) {
        const next = tokens.indexOf(t, pos + 1)
        if (next < 0) { ok = false; break }
        if (pos >= 0) {
          const between = tokens.slice(pos + 1, next)
          gap = Math.max(gap, between.length)
          if (between.some((w) => w === 'be' || (!SLOT.has(w) && between.length > 1))) { ok = false; break }
        }
        pos = next
      }
      if (ok && gap <= 2 && (!best || Math.abs(tokens.length - 8) + 4 * gap < best.cost)) best = { cost: Math.abs(tokens.length - 8) + 4 * gap, en, vi }
    }
  }
  // Cụm mở đầu bằng giới từ là cụm cố định (in time, on the dot): phải có nguyên văn trong câu.
  if (/^(in|on|at|by|for|to|of|from|with|out|under|off|up|as|no|not|the) /.test(phrase)) {
    const exact = new RegExp(`(^|[^a-z'-])${phrase.replace(/one's|your/g, '(my|your|his|her|its|our|their)')}(?![a-z'-])`, 'i')
    best = sentences.filter(({ en }) => exact.test(en) && !WRONG.has(`${phrase}|${en}`)).sort((a, b) => Math.abs(a.tokens.length - 8) - Math.abs(b.tokens.length - 8))[0]
  }
  cached.set(phrase, best ? [best.en, best.vi] : null)
  return cached.get(phrase)
}
const TOP = 5, top = { all: 0, said: 0 }, noSentence = new Map()
for (const [word, link] of links) {
  const x = {}
  for (const [phrase, vi] of link.k.slice(0, Math.min(TOP, link.kn))) {
    top.all++
    const found = sentenceFor(phrase)
    if (found) (x[phrase] = found), top.said++
    else if (['A1', 'A2', 'B1'].includes(byWord.get(word)?.lv)) noSentence.set(phrase, vi)
  }
  if (Object.keys(x).length) link.kx = x
}
if (process.argv.includes('--thieu-cau')) writeFileSync(process.argv[process.argv.indexOf('--thieu-cau') + 1], [...noSentence].map(([p, vi]) => `${p} = ${vi}\t${usage(p)}`).join('\n'))

// ---------- Xuất ----------
rmSync(join(DATA, 'links'), { recursive: true, force: true })
mkdirSync(join(DATA, 'links'), { recursive: true })
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 10)
const out = []
let bytes = 0, gzip = 0, big = 0
for (const pack of packs) {
  const body = Object.create(null)
  for (const { w } of pack.list) {
    const l = links.get(w.toLowerCase())
    const more = grammar.get(w.toLowerCase())
    if (!more && (!l || !(l.c.length + l.p.length + l.k.length))) continue
    const item = { ...more }
    if (l) {
    if (l.c.length) item.c = l.c
    if (l.p.length) (item.p = l.p), (item.pn = l.pn ?? 0)
    if (l.k.length) (item.k = l.k), (item.kn = l.kn ?? 0)
    if (l.kx) item.kx = l.kx
    }
    body[w] = item
  }
  const json = JSON.stringify(body), file = pack.file.replace('packs/', 'links/')
  writeFileSync(join(DATA, file), json)
  const size = gzipSync(json).length
  bytes += Buffer.byteLength(json); gzip += size; big = Math.max(big, size)
  out.push({ file, count: Object.keys(body).length, h: hash(json) })
}
writeFileSync(join(DATA, 'links', 'index.json'), JSON.stringify({ words: index.version, version: hash(out.map((o) => o.h).join('')), files: out }))
const has = (test) => entries.filter((e) => test(links.get(e.w.toLowerCase()) ?? { c: [], p: [], k: [] })).length
if (lost.size) console.log(`Ngữ pháp chưa gắn được (từ không có trong kho): ${[...lost].join(', ')}`)
console.log(`Ngữ pháp: ${count.dt} động từ bất quy tắc, ${count.sn} số nhiều bất quy tắc, ${count.kd} danh từ không đếm được, ${count.mau} mẫu câu, ${count.loi} lỗi hay mắc; ${opposites} từ có trái nghĩa`)
console.log(`5 cụm đầu của mỗi từ: ${top.said}/${top.all} cụm có câu; cấp A, B1 còn ${noSentence.size} cụm khác nhau chưa có câu`)
if (outside.size) console.log(`Không có mục riêng trong kho: ${[...outside].join(', ')}`)
console.log(`Soạn tay: ${curated.groups} nhóm dễ nhầm, ${curated.p} phrasal verb, ${curated.k} collocation
Thêm từ nguồn: phrasal verb ${fromDictP} (từ điển) + ${fromWordNet} (WordNet, nghĩa Anh), cụm từ ${fromDictK}, dễ nhầm tự tìm ${auto.sound} cặp đọc giống, ${auto.spell} cặp lệch một chữ
Số từ có: dễ nhầm ${has((l) => l.c.length)}, phrasal verb ${has((l) => l.p.length)}, collocation ${has((l) => l.k.length)}, có ít nhất một loại ${has((l) => l.c.length + l.p.length + l.k.length)} / ${entries.length}
Dung lượng: ${(bytes / 1024).toFixed(0)} KB, nén ${(gzip / 1024).toFixed(0)} KB, gói lớn nhất nén ${(big / 1024).toFixed(0)} KB`)
