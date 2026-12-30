// Dựng kho từ vựng từ các nguồn mở. Chỉ cần Node 22.5+ (dùng node:sqlite), không cài thêm gì.
//   node build.mjs --src <thư mục nguồn> [--out <thư mục xuất>]
// Cách tải nguồn: fetch-sources.sh. Giấy phép: SOURCES.md.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'
import { createPronouncer } from './ipa.mjs'
import { createRanker } from './rank-senses.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const option = (name, fallback) => {
  const at = args.indexOf(`--${name}`)
  return at >= 0 ? args[at + 1] : fallback
}
const SRC = option('src')
if (!SRC) {
  console.error('Cách dùng: node build.mjs --src <thư mục nguồn> [--out <thư mục xuất>]')
  process.exit(1)
}
const OUT = resolve(option('out', join(HERE, '..', 'data')))
// Không kế thừa Object: từ "constructor" mà tra trong object thường sẽ ra hàm của JavaScript.
const plainMap = (data) => (Array.isArray(data) ? data : Object.assign(Object.create(null), data))
const curated = (file) => plainMap(JSON.parse(readFileSync(join(HERE, file), 'utf8')))
const source = (...parts) => join(SRC, ...parts)

const TOPICS = {
  people: 'Con người & gia đình',
  home: 'Nhà cửa & đồ vật',
  food: 'Ăn uống',
  clothes: 'Quần áo & mua sắm',
  school: 'Trường học',
  work: 'Công việc',
  travel: 'Du lịch & đi lại',
  health: 'Sức khỏe & cơ thể',
  nature: 'Thiên nhiên & động vật',
  leisure: 'Giải trí & thể thao',
  tech: 'Công nghệ & khoa học',
  society: 'Xã hội & truyền thông',
  money: 'Tiền & kinh doanh',
  feelings: 'Cảm xúc & tính cách',
  mind: 'Suy nghĩ & giao tiếp',
  action: 'Hành động & di chuyển',
  change: 'Sự việc & thay đổi',
  quality: 'Tính chất & miêu tả',
  manner: 'Cách thức & mức độ',
  time: 'Thời gian & số lượng',
  web: 'Lập trình web',
}
const BAND = { A1: 'A', A2: 'A', B1: 'B', B2: 'B', C1: 'C', C2: 'C' }
const LEVELS = Object.keys(BAND)
const POS_NAME = { noun: 'n', verb: 'v', vern: 'v', adjective: 'a', adverb: 'r' }
const POS_ORDER = ['v', 'n', 'a', 'r']

// ---------- Danh sách từ theo cấp độ (CEFR-J + Octanove) ----------
const parseCsv = (text) => {
  const rows = []
  let row = [], cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (text[i + 1] === '"') cell += text[++i]
      else quoted = false
    } else if (c === '"') quoted = true
    else if (c === ',') row.push(cell), (cell = '')
    else if (c === '\n') row.push(cell), rows.push(row), (row = []), (cell = '')
    else if (c !== '\r') cell += c
  }
  if (cell || row.length) row.push(cell), rows.push(row)
  const [head, ...body] = rows
  const names = head.map((name) => name.replace(/^\uFEFF/, ''))
  return body.map((cells) => Object.fromEntries(names.map((name, i) => [name, cells[i] ?? ''])))
}

const words = new Map()
for (const file of ['cefrj-vocabulary-profile-1.5.csv', 'octanove-vocabulary-profile-c1c2-1.0.csv']) {
  for (const row of parseCsv(readFileSync(source('src-cefrj', file), 'utf8'))) {
    const variants = row.headword.split('/').map((v) => v.trim()).filter(Boolean)
    if (!variants.length || !LEVELS.includes(row.CEFR)) continue
    const key = variants[0].toLowerCase()
    const item = words.get(key) ?? { variants, pos: new Set(), posLevel: {}, other: new Set(), level: row.CEFR, labels: [] }
    const pos = POS_NAME[row.pos]
    if (pos) item.pos.add(pos), (item.posLevel[pos] = Math.min(item.posLevel[pos] ?? 9, LEVELS.indexOf(row.CEFR)))
    else item.other.add(row.pos)
    if (LEVELS.indexOf(row.CEFR) < LEVELS.indexOf(item.level)) item.level = row.CEFR
    item.labels.push(...[row['CoreInventory 1'], row['CoreInventory 2'], row.Threshold].filter(Boolean))
    words.set(key, item)
  }
}
// Bỏ từ chức năng (mạo từ, đại từ, liên từ, giới từ...): học chúng theo kiểu "từ mỗi ngày" không có ích.
const isFunctionWord = ({ pos, other }) => {
  if (!pos.size) return true
  const content = pos.has('n') || pos.has('v')
  if (['determiner', 'pronoun', 'conjunction', 'number', 'modal auxiliary', 'be-verb'].some((p) => other.has(p)) && !content) return true
  return other.has('preposition') && !content && !pos.has('a')
}

// Từ miệt thị chủng tộc, người khuyết tật...: không đưa vào "từ mỗi ngày".
const BLOCKED = new Set('gook nigger nigga chink spic kike wetback faggot coolie spastic'.split(' '))

// ---------- Từ điển Anh - Việt ----------
const db = new DatabaseSync(source('src-evdict', 'EVDatabase.db'), { readOnly: true })
const dictionary = new Map()
for (const row of db.prepare('select word, html, pronounce from av').all()) {
  const list = dictionary.get(row.word.toLowerCase()) ?? []
  list.push(row)
  dictionary.set(row.word.toLowerCase(), list)
}
const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' }
const tidy = (s) => s.replace(/&[a-z#0-9]+;/g, (e) => ENTITIES[e] ?? e).replace(/\s+/g, ' ').replace(/^[\s,;:.\-–]+|[\s,;:\-–]+$/g, '').trim()
// Nhãn "từ Mỹ, nghĩa Mỹ" và dấu ngoặc bị cắt dở trong từ điển nguồn chỉ làm rối người học.
const clean = (vi) => {
  const text = vi.replace(/\(\s*từ (Mỹ|Anh)(\s*,\s*nghĩa (Mỹ|Anh))?\s*\)\s*,?/g, '').replace(/\(\s*\(nghĩa đen\)\s*&\s*\(nghĩa bóng\)\s*\)/g, '')
  const opened = []
  let out = ''
  for (const c of text) {
    if (c === '(') opened.push(out.length)
    else if (c === ')' && !opened.length) continue
    else if (c === ')') opened.pop()
    out += c
  }
  return tidy(opened.length ? out.slice(0, opened[0]) : out)
}

const posOfHeading = (heading) => {
  const h = heading.toLowerCase()
  if (!h || h.startsWith('thành ngữ') || h.startsWith('tính từ sở hữu')) return []
  if (h.startsWith('tính từ & phó từ') || h.startsWith('phó từ & tính từ')) return ['a', 'r']
  if (h.startsWith('danh từ & động từ')) return ['n', 'v']
  if (h.startsWith('tính từ')) return ['a']
  if (h.startsWith('danh từ')) return ['n']
  if (h.startsWith('phó từ')) return ['r']
  if (h.includes('động từ')) return ['v']
  return []
}
const parseEntry = (html) => {
  const sections = []
  let section = null, sense = null, example = null, depth = 0, inHeading = false, inItalic = false
  for (const token of html.match(/<[^>]+>|[^<]+/g) ?? []) {
    if (token[0] === '<') {
      const tag = /^<\s*(\/?)\s*([a-z0-9]+)/i.exec(token)
      if (!tag) continue
      const closing = tag[1] === '/', name = tag[2].toLowerCase()
      if (name === 'h2') {
        inHeading = !closing
        if (!closing) sections.push((section = { heading: '', senses: [] })), (depth = 0), (sense = null)
      } else if (name === 'ul' || name === 'ol') depth += closing ? -1 : 1
      else if (name === 'li' && !closing) {
        if (depth === 1) {
          if (!section) sections.push((section = { heading: '', senses: [] }))
          section.senses.push((sense = { vi: '', examples: [] })), (example = null)
        } else if (depth === 2 && sense) sense.examples.push((example = ['', '']))
      } else if (name === 'i') inItalic = !closing
    } else if (inHeading) section.heading += token
    else if (/^\s*\*\s+\S/.test(token)) {
      // Một số mục ghi từ loại dạng "* danh từ" thay cho thẻ tiêu đề.
      sections.push((section = { heading: token.replace(/^\s*\*\s*/, ''), senses: [] }))
      ;(depth = 0), (sense = null)
    } else if (section && sense) {
      if (depth === 1) sense.vi += token
      else if (depth === 2 && example) example[inItalic ? 1 : 0] += token
    }
  }
  return sections
}
const ARCHAIC = /\([^()]*(từ cổ|nghĩa cổ|từ hiếm|nghĩa hiếm)[^()]*\)/
const tagged = (vi) => vi.startsWith('(')
// "xem promote", "(như) hesitance": chỉ trỏ sang từ cùng gốc, không phải nghĩa.
const isCrossRef = (word, vi) => {
  const ref = /^(?:xem|\(như\))\s+([a-z' -]+)$/i.exec(vi)?.[1].toLowerCase()
  return !!ref && ref.slice(0, 3) === word.slice(0, 3)
}
const cut = (text, max) => {
  if (text.length <= max) return text
  const at = Math.max(text.lastIndexOf(',', max), text.lastIndexOf(';', max))
  return at > 12 ? text.slice(0, at) : `${text.slice(0, text.lastIndexOf(' ', max))}…`
}
// Nghĩa soạn tay: mỗi dòng "từ|từ loại=nghĩa; nghĩa|...|ví dụ Anh|ví dụ Việt". Từ loại nào không ghi thì bỏ.
const overrides = new Map()
// extra.vi.txt thêm từ mà danh sách nguồn không có, nên có thêm cấp và chủ đề ngay sau từ.
const extraTopic = new Map()
const rows = (file) => readFileSync(join(HERE, file), 'utf8').split('\n').filter((line) => line.trim() && !line.startsWith('#')).map((line) => line.trim())
const curatedLines = ['core.vi.txt', 'core-b.vi.txt', 'core-b1.vi.txt', 'extra.vi.txt'].flatMap((file) => rows(file).map((line) => [file, line]))
// Chủ đề Lập trình web: từ mới (dấu +) đi vào kho như từ bổ sung; mọi từ đều có mặt trong lap-trinh.json.
const webLines = rows('lap-trinh.vi.txt')
for (const line of webLines) if (line[0] === '+') curatedLines.push(['extra.vi.txt', line.slice(1).replace('|', '|B2|web|')])
for (const [file, line] of curatedLines) {
  if (!line.trim() || line.startsWith('#')) continue
  const [word, ...fields] = line.split('|').map((field) => field.trim())
  if (file === 'extra.vi.txt') {
    const [level, topic] = fields.splice(0, 2)
    if (!LEVELS.includes(level) || (topic !== 'general' && !TOPICS[topic])) throw new Error(`extra.vi.txt: "${word}" sai cấp hoặc chủ đề`)
    const pos = new Set(fields.flatMap((f) => /^([vnar])=/.exec(f)?.[1] ?? []))
    words.set(word.toLowerCase(), { variants: [word], pos, posLevel: {}, other: new Set(), level, labels: [], added: true })
    if (topic !== 'general') extraTopic.set(word.toLowerCase(), topic) // general: để máy chia theo nhóm nghĩa
  }
  const key = word.toLowerCase(), senses = {}, texts = []
  if (overrides.has(key)) throw new Error(`core.vi.txt: "${word}" bị lặp`)
  for (const field of fields) {
    if (field.startsWith('k:')) continue // cụm hay đi kèm: build-links.mjs đọc
    const match = /^([vnar])=(.*)$/.exec(field)
    if (match) senses[match[1]] = match[2].split(';').map((sense) => sense.trim()).filter(Boolean)
    else texts.push(field)
  }
  if (!Object.keys(senses).length || texts.length % 2) throw new Error(`core.vi.txt: dòng "${word}" sai định dạng`)
  const x = []
  for (let i = 0; i < texts.length; i += 2) x.push([texts[i], texts[i + 1]])
  overrides.set(key, { senses, x })
}
// Mỗi nghĩa một câu: từ|v1|Anh|Việt|n0|Anh|Việt. Nghĩa duy nhất không ghi là nghĩa mà câu chính đang minh họa.
const senseLines = new Map()
for (const line of ['cau-a1.vi.txt', 'cau-a2.vi.txt', 'cau-b1.vi.txt'].flatMap(rows)) {
  const [word, ...cells] = line.split('|').map((cell) => cell.trim())
  if (senseLines.has(word) || cells.length % 3) throw new Error(`cau-*.vi.txt: "${word}" lặp hoặc sai mẫu`)
  senseLines.set(word, Array.from({ length: cells.length / 3 }, (_, i) => cells.slice(3 * i, 3 * i + 3)))
}
const cmuPath = pathToFileURL(resolve(source('src-cmu', 'package', 'index.js'))).href
const pronounce = createPronouncer(plainMap((await import(cmuPath)).dictionary))
const rankSenses = createRanker(source('src-iwslt', 'txt', 'train.en'), source('src-iwslt', 'txt', 'train.vi'))
const usableSenses = (word, section) => section.senses
  .map((s) => ({ vi: clean(tidy(s.vi)), examples: s.examples }))
  .filter((s) => s.vi && s.vi.toLowerCase() !== word && !s.vi.includes('(xem)') && !/^\(xem|^\(vt\b|^thành ngữ|^\(như\)\s+[a-z' -]+$/i.test(s.vi) && !ARCHAIC.test(s.vi) && !isCrossRef(word, s.vi))
  .sort((a, b) => tagged(a.vi) - tagged(b.vi))
const readCache = new Map()
// Trả về { ipa, senses: {pos: [nghĩa]}, plain: [nghĩa không ghi từ loại], examples: {pos: [[en, vi]]}, own: [[en, vi]] } hoặc null.
const lookup = (word) => {
  const key = word.toLowerCase()
  if (readCache.has(key)) return readCache.get(key)
  const rows = dictionary.get(key) ?? []
  const row = rows.find((r) => r.pronounce) ?? rows[0]
  const senses = {}, examples = {}, blocks = {}
  let plain = [], lastBlocks = []
  for (const section of row ? parseEntry(row.html ?? '') : []) {
    const heading = tidy(section.heading)
    // Phần "thành ngữ" đứng sau cho biết mục đồng âm nào được dùng nhiều.
    if (heading.toLowerCase().startsWith('thành ngữ')) for (const block of lastBlocks) block.weight += section.senses.length
    if (!heading) plain.push(...usableSenses(key, section).map((s) => clean(cut(s.vi, 90))))
    const positions = posOfHeading(heading)
    if (positions.length) lastBlocks = []
    for (const pos of positions) {
      const block = { weight: 0, list: [] }
      for (const s of usableSenses(key, section)) {
        block.list.push(clean(cut(s.vi, 90)))
        block.weight += 1 + s.examples.length
        for (const [en, vi] of s.examples) {
          const pair = [tidy(en), tidy(vi)]
          if (pair[0] && pair[1]) (examples[pos] ??= []).push(pair)
        }
      }
      ;(blocks[pos] ??= []).push(block)
      lastBlocks.push(block)
    }
  }
  for (const [pos, list] of Object.entries(blocks)) {
    const ordered = [...new Set(list.sort((a, b) => b.weight - a.weight).flatMap((block) => block.list))]
    if (ordered.length) senses[pos] = rankSenses(key, ordered)
  }
  plain = rankSenses(key, [...new Set(plain)])
  const manual = overrides.get(key)
  if (manual) {
    for (const pos of Object.keys(senses)) delete senses[pos]
    Object.assign(senses, manual.senses)
    plain = []
  }
  const found = Object.keys(senses).length || plain.length
  const result = found ? { ipa: tidy(row?.pronounce ?? ''), senses, plain, examples, own: manual?.x ?? [] } : null
  readCache.set(key, result)
  return result
}
const bare = (text) => {
  let previous
  do (previous = text), (text = text.replace(/\s*\([^()]*\)/g, ''))
  while (text !== previous)
  return tidy(text)
}
const gloss = (word, pos) => {
  const entry = lookup(word)
  const first = [...(entry?.senses[pos] ?? []), ...(entry?.plain ?? [])].map(bare).find(Boolean) ?? ''
  return cut(first.split(/[,;]/).slice(0, 2).join(',').trim(), 40)
}

// ---------- Tần suất (phụ đề phim) ----------
const rank = new Map()
readFileSync(source('src-freq', 'en_50k.txt'), 'utf8').split('\n').forEach((line, i) => {
  const word = line.split(' ')[0]
  if (word && !rank.has(word)) rank.set(word, i + 1)
})
const rankOf = (word) => rank.get(word.toLowerCase()) ?? 60000

// ---------- WordNet: câu ví dụ, từ phái sinh, trái nghĩa ----------
const WN = { noun: 'n', verb: 'v', adj: 'a', adv: 'r' }
const synsets = new Map(), senseIndex = new Map()
for (const [file, pos] of Object.entries(WN)) {
  for (const line of readFileSync(source('src-wordnet', 'package', 'dict', `data.${file}`), 'latin1').split('\n')) {
    if (!line || line.startsWith('  ')) continue
    const bar = line.indexOf('|')
    const f = line.slice(0, bar).trim().split(' ')
    const count = parseInt(f[3], 16)
    const lemmas = Array.from({ length: count }, (_, i) => f[4 + 2 * i].split('(')[0])
    let k = 4 + 2 * count
    const pointers = []
    for (let n = Number(f[k++]); n > 0; n--, k += 4) pointers.push([f[k], f[k + 1], f[k + 2] === 's' ? 'a' : f[k + 2], f[k + 3]])
    synsets.set(pos + f[0], { lex: Number(f[1]), lemmas, pointers, gloss: line.slice(bar + 1).trim() })
  }
  for (const line of readFileSync(source('src-wordnet', 'package', 'dict', `index.${file}`), 'latin1').split('\n')) {
    if (!line || line.startsWith('  ')) continue
    const f = line.trim().split(' ')
    senseIndex.set(`${pos}:${f[0]}`, f.slice(-Number(f[2])).map((offset) => pos + offset))
  }
}
// Số lần mỗi (từ, từ loại) xuất hiện trong kho văn bản đã gắn nghĩa của WordNet: biết từ loại nào hay gặp hơn.
const usage = new Map()
for (const line of readFileSync(source('src-wordnet', 'package', 'dict', 'index.sense'), 'latin1').split('\n')) {
  const [sense, , , count] = line.split(' ')
  if (!count) continue
  const [lemma, rest] = sense.split('%')
  const key = `${' nvara'[Number(rest[0])]}:${lemma}`
  usage.set(key, (usage.get(key) ?? 0) + Number(count))
}
const usageOf = (word, pos) => usage.get(`${pos}:${word.toLowerCase()}`) ?? 0
const derived = new Map(), antonyms = new Map()
const link = (map, a, b) => {
  if (a === b) return
  if (!map.has(a)) map.set(a, new Set())
  map.get(a).add(b)
}
for (const synset of synsets.values()) {
  for (const [symbol, offset, pos, fromTo] of synset.pointers) {
    if (!['+', '\\', '<', '!'].includes(symbol)) continue
    const from = parseInt(fromTo.slice(0, 2), 16), to = parseInt(fromTo.slice(2), 16)
    const target = synsets.get(pos + offset)
    if (!target || !from || !to) continue
    const a = synset.lemmas[from - 1], b = target.lemmas[to - 1]
    if (/_/.test(a) || /_/.test(b)) continue
    const map = symbol === '!' ? antonyms : derived
    link(map, a.toLowerCase(), b.toLowerCase())
    link(map, b.toLowerCase(), a.toLowerCase())
  }
}

// ---------- MorphyNet: thêm từ phái sinh mà WordNet thiếu (un-, -ness, -ful...) ----------
const SAFE_SUFFIX = new Set('ly ness ful less able ible ment ion ation tion sion ity ability ibility ship hood ist ism ous ious al ance ence'.split(' '))
const CHECKED_SUFFIX = new Set('er or y en ish age ant ent ancy ency ary ory th ure ee ian ic ical ial ive ative itive ize ise ify dom'.split(' '))
const NEGATIVE_VI = /^(không|bất|thiếu|vô|phi|chưa|chẳng)(?![\p{L}])/u
const morph = new Map()
for (const line of readFileSync(source('src-morph', 'repo', 'eng', 'eng.derivational.v1.tsv'), 'utf8').split('\n')) {
  const [from, to, , toPos, affix, type] = line.split('\t')
  if (!to || /[^a-z]/.test(from) || /[^a-z]/.test(to)) continue
  let ok = false
  if (type === 'suffix') {
    if (SAFE_SUFFIX.has(affix)) ok = true
    else if (CHECKED_SUFFIX.has(affix)) ok = derived.get(from)?.has(to) === true
    if (affix === 'er' && toPos === 'J') ok = false // so sánh hơn, không phải từ mới
  } else if (affix === 'un' || affix === 'non') ok = true
  else if (['in', 'im', 'il', 'ir', 'dis'].includes(affix)) {
    ok = antonyms.get(from)?.has(to) === true || Object.values(lookup(to)?.senses ?? {}).some((list) => NEGATIVE_VI.test(list[0] ?? ''))
  } else if (affix === 'mis') ok = true
  else if (affix === 'en' || affix === 'em') ok = toPos === 'V'
  if (ok) link(morph, from, to), link(morph, to, from)
}

// ---------- Họ từ ----------
const { groups, traps } = curated('families.json')
const trapKeys = new Set(traps.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]))
const groupOf = new Map()
for (const group of groups) for (const word of group) groupOf.set(word, [...(groupOf.get(word) ?? []), ...group])

const stripPrefix = (w) => w.replace(/^(un|in|im|il|ir|dis|non|mis|en|em)(?=.{3})/, '')
const shared = (a, b) => {
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  return i
}
const sameStem = (a, b) => [[a, b], [stripPrefix(a), stripPrefix(b)], [a, stripPrefix(b)], [stripPrefix(a), b]]
  .some(([x, y]) => shared(x, y) >= Math.max(3, Math.min(4, Math.min(x.length, y.length) - 1)))

// Mục không ghi từ loại thì đoán theo danh sách cấp độ, rồi theo WordNet.
const guessPos = (word) => {
  const listed = words.get(word.toLowerCase())?.pos
  return POS_ORDER.filter((pos) => (listed?.size ? listed.has(pos) : senseIndex.has(`${pos}:${word.toLowerCase()}`))).slice(0, 1)
}
const memberPos = (word) => {
  const entry = lookup(word)
  if (!entry) return []
  const direct = POS_ORDER.filter((pos) => entry.senses[pos])
  return direct.length || !entry.plain.length ? direct : guessPos(word)
}
const family = (head) => {
  const start = head.toLowerCase()
  const found = new Set(), manual = new Set(groupOf.get(start) ?? [])
  let frontier = [start]
  for (let hop = 0; hop < 2; hop++) {
    const next = []
    for (const word of frontier) {
      for (const other of [...(derived.get(word) ?? []), ...(morph.get(word) ?? [])]) {
        if (other === start || found.has(other) || /[^a-z]/.test(other)) continue
        if (!sameStem(start, other) || !(rankOf(other) <= 30000 || words.has(other))) continue
        if (!lookup(other)) continue
        found.add(other)
        next.push(other)
      }
    }
    frontier = next
  }
  for (const word of manual) if (word !== start && lookup(word)) found.add(word)
  const members = []
  for (const word of found) {
    if (trapKeys.has(`${start}|${word}`)) continue
    let pos = memberPos(word)
    if (/ing$/.test(word) && !words.has(word)) pos = pos.filter((p) => p === 'a')
    const byHand = overrides.get(word)?.senses
    if (byHand) pos = Object.keys(byHand).filter((p) => pos.includes(p))
    else {
      const used = pos.filter((p) => usageOf(word, p) > 0).sort((a, b) => usageOf(word, b) - usageOf(word, a))
      pos = used.length ? used : pos.slice(0, 1)
    }
    if (!pos.length) continue
    members.push({ word, pos, manual: manual.has(word) })
  }
  members.sort((a, b) => b.manual - a.manual || rankOf(a.word) - rankOf(b.word))
  return members
    .slice(0, 10)
    .flatMap(({ word, pos }) => pos.slice(0, 2).map((p) => [word, p, gloss(word, p)]))
    .filter(([, , vi]) => vi)
    .sort((a, b) => POS_ORDER.indexOf(a[1]) - POS_ORDER.indexOf(b[1]))
}

// ---------- Ví dụ ----------
const formsOf = (w) => {
  const stems = [w, `${w}s`, `${w}es`, `${w}ed`, `${w}d`, `${w}ing`, `${w}er`, `${w}est`, `${w}ly`]
  if (w.endsWith('e')) stems.push(`${w.slice(0, -1)}ing`)
  if (w.endsWith('y')) stems.push(`${w.slice(0, -1)}ies`, `${w.slice(0, -1)}ied`)
  const last = w.at(-1)
  if (/[bdgmnprt]/.test(last)) stems.push(`${w}${last}ed`, `${w}${last}ing`)
  return new RegExp(`(^|[^A-Za-z])(${stems.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})($|[^A-Za-z])`, 'i')
}
const englishExample = (word, posList) => {
  const match = formsOf(word)
  for (const pos of posList) {
    for (const id of (senseIndex.get(`${pos}:${word.toLowerCase()}`) ?? []).slice(0, 4)) {
      for (const [, sentence] of synsets.get(id).gloss.matchAll(/"([^"]+)"/g)) {
        const length = sentence.split(/\s+/).length
        if (length >= 4 && length <= 14 && match.test(sentence)) return sentence.trim()
      }
    }
  }
  return ''
}
// Ví dụ tuyên truyền, xúc phạm hoặc lỗi chữ trong từ điển in từ giữa thế kỷ 20.
const OUTDATED = /marxis|lenin|communis|socialis|imperialis|colonial|fascis|bourgeois|proletar|capitalis|cộng sản|đế quốc|thực dân|phát xít|giai cấp|đảng|negro|savage|vietnam|viet-nam|hochiminh|bycicle|bycycle|shouldder|familly|somthing|begining|colour of spectacles/i
const examplesFor = (word, entry, posList) => {
  const match = formsOf(word)
  const pairs = posList
    .flatMap((pos) => entry.examples[pos] ?? [])
    .filter(([en, vi]) => !OUTDATED.test(`${en} ${vi}`) && en.length <= 60 && en.split(' ').length >= 2 && match.test(en) && !en.includes('('))
  const chosen = [...pairs].sort((a, b) => Math.min(b[0].split(' ').length, 6) - Math.min(a[0].split(' ').length, 6)).slice(0, 2)
  const sentence = englishExample(word, posList)
  const full = chosen.filter(([en]) => en.split(' ').length >= 4)
  const rest = chosen.filter(([en]) => en.split(' ').length < 4)
  return sentence ? [...full, [sentence, ''], ...rest] : chosen
}

// ---------- Chủ đề ----------
const seeds = Object.entries(curated('topics.seed.json')).filter(([id]) => !id.startsWith('_'))
const seedTopic = new Map()
for (const [topic, list] of seeds) for (const word of list.split(/\s+/)) if (word && !seedTopic.has(word)) seedTopic.set(word, topic)
const LABEL_TOPIC = {
  'Work and Jobs': 'work', 'Work and jobs': 'work', Education: 'school', Language: 'school', 'Objects and rooms': 'home',
  'House and home, environment': 'home', 'News, lifestyles and current affairs': 'society', Media: 'society',
  'Food and drink': 'food', 'Travel and services vocab': 'travel', Travel: 'travel', 'Ways of travelling': 'travel',
  'Ways of traveling': 'travel', Holidays: 'travel', 'Nationalities and countries': 'travel', Places: 'travel',
  'Hobbies and pastimes': 'leisure', 'Hobbies and lifestyles': 'leisure', 'Free time, entertainment': 'leisure',
  'Leisure activities': 'leisure', 'Books and literature': 'leisure', Arts: 'leisure', Art: 'leisure', Film: 'leisure',
  Clothes: 'clothes', Shopping: 'clothes', 'Family life': 'people', 'Personal information': 'people',
  'Personal identification': 'people', 'Relations with other people': 'people', 'Scientific development': 'tech',
  'Health and body care': 'health', Weather: 'nature', 'Adjectives: personality, description, feelings': 'feelings',
}
const LEX_TOPIC = { 5: 'nature', 8: 'health', 12: 'feelings', 13: 'food', 18: 'people', 20: 'nature', 21: 'money' }
// Từ chung chung trước đây dồn vào "Từ thông dụng" (64% kho). Nay chia theo nhóm nghĩa của nghĩa đầu tiên trong WordNet.
const WIDE_TOPIC = {
  n: { 3: 'mind', 4: 'action', 5: 'nature', 6: 'home', 7: 'quality', 8: 'health', 9: 'mind', 10: 'mind', 11: 'change', 12: 'feelings', 13: 'food', 14: 'society', 15: 'travel', 16: 'feelings', 17: 'nature', 18: 'people', 19: 'nature', 20: 'nature', 21: 'money', 22: 'change', 23: 'time', 24: 'quality', 25: 'quality', 26: 'change', 27: 'nature', 28: 'time' },
  v: { 29: 'health', 30: 'change', 31: 'mind', 32: 'mind', 33: 'leisure', 34: 'food', 35: 'action', 36: 'action', 37: 'feelings', 38: 'action', 39: 'mind', 40: 'action', 41: 'society', 42: 'change', 43: 'nature' },
}
const TIME_WORD = /^(always|usually|often|sometimes|sometime|never|ever|seldom|rarely|occasionally|frequently|regularly|constantly|continually|continuously|already|still|yet|soon|now|nowadays|today|tonight|tomorrow|yesterday|later|late|early|recently|lately|before|after|ago|since|until|during|while|then|again|once|twice|immediately|suddenly|finally|eventually|currently|previously|previous|former|formerly|forever|daily|weekly|monthly|yearly|annual|annually|overnight|afterwards|afterward|meanwhile|briefly|shortly|temporary|temporarily|permanent|permanently|first|last|next|final|initial|initially|half|double|single|several|many|much|few|more|most|less|least|enough|numerous|countless|total|approximately|roughly|nearly|almost|about|instantly|simultaneously|someday|anymore|eternal|endless|current|recent|ancient|modern|contemporary|subsequent|subsequently|occasional|frequent|constant|continual|continuous|timely)$/
const wideTopic = (word, pos) => {
  const key = word.toLowerCase()
  if (TIME_WORD.test(key)) return 'time'
  const synset = synsets.get(senseIndex.get(`${pos}:${key.replaceAll(' ', '_')}`)?.[0])
  if (pos === 'n' || pos === 'v') return WIDE_TOPIC[pos][synset?.lex] ?? (pos === 'v' ? 'action' : 'mind')
  // Tính từ, trạng từ: theo danh từ cùng gốc nếu đó là cảm xúc.
  const roots = [key, ...(derived.get(key) ?? [])]
  return roots.some((w) => synsets.get(senseIndex.get(`n:${w}`)?.[0])?.lex === 12) ? 'feelings' : pos === 'r' ? 'manner' : 'quality'
}
const topicOf = (word, item, firstPos) => {
  if (extraTopic.has(word.toLowerCase())) return extraTopic.get(word.toLowerCase())
  const seeded = seedTopic.get(word) ?? seedTopic.get(word.toLowerCase())
  if (seeded) return seeded
  const labelled = item.labels.map((label) => LABEL_TOPIC[label]).find(Boolean)
  if (labelled) return labelled
  if (item.pos.size === 1 && item.pos.has('n')) {
    const first = senseIndex.get(`n:${word.toLowerCase()}`)?.[0]
    if (first && LEX_TOPIC[synsets.get(first).lex]) return LEX_TOPIC[synsets.get(first).lex]
  }
  return wideTopic(word, firstPos)
}

// ---------- Lưu ý và chỉnh tay ----------
const notes = new Map()
for (const [keys, text] of Object.entries(curated('notes.vi.json'))) {
  if (!keys.startsWith('_')) for (const key of keys.split('|')) notes.set(key, text)
}

const homographs = curated('homographs.json')
const ipaExtra = curated('ipa-extra.json')
const checkedIpa = args.includes('--tho') || !existsSync(join(HERE, 'ipa-uk-us.json')) ? plainMap({}) : curated('ipa-uk-us.json')
// Từ phái sinh mà hai nguồn đều thiếu: ghép từ phiên âm của từ gốc với đuôi, tiền tố hoặc từ thứ hai.
const known = (w) => (homographs[w] ? Object.values(homographs[w])[0] : pronounce(w, lookup(w)?.ipa ?? ''))
const derivedIpa = (word) => {
  const tries = [
    [/^(.+)ically$/, (b) => known(`${b}ic`) && `${known(`${b}ic`)}li`],
    [/^(.+[ai]b)ly$/, (b) => known(`${b}le`) && `${known(`${b}le`).replace(/ə?l$/, '')}li`],
    [/^(.+)ily$/, (b) => known(`${b}y`) && `${known(`${b}y`).replace(/[iɪ]$/, 'ɪ')}li`],
    [/^(.+)ly$/, (b) => known(b) && `${known(b)}li`.replace(/lli$/, 'li')],
    [/^(.+)ness$/, (b) => known(b) && `${known(b)}nəs`],
    [/^(un|pre|anti)(.{4,})$/, (p, b) => (known(b) || derivedIpa(b)) && { un: 'ʌn', pre: 'ˌpriː', anti: 'ˌænti' }[p] + (known(b) || derivedIpa(b))],
  ]
  for (const [pattern, make] of tries) {
    const hit = pattern.exec(word)
    const made = hit && make(...hit.slice(1))
    if (made) return made
  }
  return ''
}
// Nghĩa có nhãn cổ, lóng, chuyên ngành hẹp: bỏ khi từ đó còn nghĩa thường.
const NARROW = /^\((từ cổ|từ hiếm|từ lóng|thơ ca|hàng hải|quân sự|kỹ thuật|ngành|tôn giáo|pháp lý|sử học|săn bắn|đánh bài|âm nhạc|thể dục|thực vật|động vật|giải phẫu|điện học|hoá học|vật lý|toán học|nghĩa bóng|Ê-cốt|văn học|thông tục|sinh vật|địa lý|y học|ngôn ngữ|kiến trúc|thương nghiệp|rađiô|nông nghiệp|khoáng|triết học)/i
const plainSenses = (list) => {
  const kept = list.filter((sense) => !NARROW.test(sense))
  return kept.length ? kept : list
}

// ---------- Ghép ----------
const webWords = new Set(webLines.map((line) => line.replace(/^\+/, '').split('|')[0].toLowerCase()))
const entries = []
const skipped = { function: 0, form: 0, missing: 0 }
const seenWords = new Map()
for (const [key, item] of words) {
  if (!item.added && isFunctionWord(item)) {
    skipped.function++
    continue
  }
  const word = item.variants.find((v) => lookup(v)) ?? item.variants[0]
  if (BLOCKED.has(word.toLowerCase())) {
    skipped.function++
    continue
  }
  if (word.length < 2 || /[0-9.]/.test(word) || /^[A-Z]{2,}$/.test(word)) {
    skipped.form++
    continue
  }
  const entry = lookup(word)
  if (!entry) {
    skipped.missing++
    continue
  }
  const senses = { ...entry.senses }
  if (entry.plain.length && !POS_ORDER.some((pos) => item.pos.has(pos) && senses[pos])) {
    const first = POS_ORDER.find((pos) => item.pos.has(pos))
    if (first) senses[first] = entry.plain
  }
  // Từ loại học sớm nhất đứng đầu; cùng cấp thì từ loại hay gặp hơn đứng đầu. Chỉnh tay được ưu tiên hơn cả.
  const chosen = Object.keys(overrides.get(word.toLowerCase())?.senses ?? {}).filter((pos) => senses[pos])
  const preferred = [...new Set([...chosen, ...POS_ORDER.filter((pos) => item.pos.has(pos) && senses[pos])
    .sort((a, b) => item.posLevel[a] - item.posLevel[b] || usageOf(word, b) - usageOf(word, a))])]
  // Từ chưa soạn tay: chỉ giữ từ loại có trong danh sách cấp độ. Từ loại khác thường là nghĩa cổ (career = chạy lung tung).
  const curatedWord = overrides.has(word.toLowerCase())
  const posList = !curatedWord && preferred.length ? preferred : [...preferred, ...POS_ORDER.filter((pos) => senses[pos] && !preferred.includes(pos))]
  if (!curatedWord) for (const pos of posList) senses[pos] = plainSenses(senses[pos])
  if (!posList.length) {
    skipped.missing++
    continue
  }
  const meanings = posList.map((pos) => [pos, senses[pos].slice(0, curatedWord || preferred.includes(pos) || !preferred.length ? 4 : 2).slice(0, curatedWord ? 4 : 3)])
  if (seenWords.has(word)) {
    seenWords.get(word).push(...item.variants.filter((v) => v !== word))
    continue
  }
  const record = { w: word }
  const other = item.variants.filter((v) => v !== word)
  if (other.length) record.alt = other
  seenWords.set(word, (record.alt ??= []))
  const ipa = pronounce(word, entry.ipa) || ipaExtra[word.toLowerCase()] || derivedIpa(word.toLowerCase())
  // Từ đọc khác nhau theo từ loại: phiên âm chính theo nghĩa đứng đầu, kèm cách đọc của từng từ loại.
  const readings = homographs[word.toLowerCase()]
  // Phiên âm đã đối chiếu ở doi-chieu.py: giọng Anh và giọng Mỹ. --tho: dựng thô để đối chiếu lại từ đầu.
  const [british, american] = checkedIpa[word] ?? []
  if (british || readings?.[posList[0]] || ipa) record.ipa = british || readings?.[posList[0]] || ipa
  if (american && american !== record.ipa) record.us = american
  const byPos = posList.filter((pos) => readings?.[pos]).map((pos) => [pos, readings[pos]])
  if (new Set(byPos.map(([, r]) => r)).size > 1) record.ip = byPos
  record.lv = item.level
  record.t = topicOf(word, item, posList[0])
  record.m = meanings
  const members = family(word)
  if (members.length) record.f = members
  const found = examplesFor(word, entry, preferred.length ? preferred : posList)
  // Đã có câu soạn tay thì không thêm mảnh ví dụ của từ điển nguồn, chỉ thêm câu tiếng Anh của WordNet.
  const examples = entry.own.length ? [...entry.own, ...found.filter(([, vi]) => !vi)].slice(0, 2) : found.slice(0, 3)
  if (examples.length) record.x = examples
  const more = senseLines.get(word.toLowerCase())
  if (more) {
    const every = meanings.flatMap(([pos, list]) => list.map((_, i) => pos + i)), told = more.map(([sense]) => sense)
    const left = every.filter((sense) => !told.includes(sense))
    if (left.length !== 1 || told.some((sense) => !every.includes(sense))) throw new Error(`cau-*.vi.txt: "${word}" có nghĩa ${every}, câu cho ${told}`)
    record.i = left[0] // nghĩa của câu chính
    record.y = more
  }
  if (webWords.has(word.toLowerCase())) record.it = 1
  const note = [word, key, ...item.variants].map((v) => notes.get(v)).find(Boolean)
  if (note) record.n = note
  // d = nghĩa và ví dụ còn lấy từ từ điển cũ, chưa soạn lại: xếp sau trong cùng cấp.
  if (!curatedWord) record.d = 1
  entries.push(record)
}

// Họ từ: nghĩa của thành viên lấy từ mục soạn tay của chính nó, không có thì lấy ở ho-tu.vi.txt. Cấp A, B1 mà không có cả hai thì bỏ,
// vì nghĩa từ từ điển cũ hay sai (boiler "người đun", mugger "cá sấu").
// Thuật ngữ lập trình không vào họ của từ thường: nghĩa của nó khác hẳn (depend ra dependency "thư viện").
const PIECES = 'sun side book back work ground water hand head foot bed sea rain snow house room ball pack view store'.split(' ')
const handGloss = new Map()
for (const item of rows('ho-tu.vi.txt').join(';').split(';').map((s) => s.trim()).filter(Boolean)) {
  const [, w, pos, vi] = /^([a-z-]+)\/([vnar])=(.+)$/.exec(item) ?? []
  if (!w) throw new Error(`ho-tu.vi.txt: sai mẫu "${item}"`)
  handGloss.set(w, [...(handGloss.get(w) ?? []), [w, pos, vi]])
}
const handMade = new Map(entries.filter((e) => !e.d).map((e) => [e.w.toLowerCase(), e]))
for (const entry of entries) {
  if (!entry.f) continue
  const deep = ['A1', 'A2', 'B1'].includes(entry.lv), seen = new Set()
  entry.f = entry.f.flatMap((member) => {
    const [w] = member, own = handMade.get(w.toLowerCase())
    if (own?.t === 'web' && entry.t !== 'web') return []
    // sunset và sunny, bedside và beside: chỉ chung một mảnh ghép, không phải họ từ.
    if (PIECES.some((piece) => [entry.w, w].every((x) => x.length > piece.length && x.toLowerCase().includes(piece)))) return []
    if (own) return [member]
    if (handGloss.has(w)) return seen.has(w) ? [] : (seen.add(w), handGloss.get(w))
    return deep ? [] : [member]
  }).sort((a, b) => POS_ORDER.indexOf(a[1]) - POS_ORDER.indexOf(b[1]))
  if (!entry.f.length) delete entry.f
}
for (const entry of entries) {
  if (!entry.alt) continue
  entry.alt = [...new Set(entry.alt)]
  if (!entry.alt.length) delete entry.alt
}

// ---------- Xuất: gói nhỏ theo chủ đề và nhóm cấp độ ----------
// Mỗi gói tối đa PART_SIZE từ, từ dễ và hay gặp nằm ở phần đầu: app chỉ tải phần sắp học.
const PART_SIZE = 200
const order = (a, b) => LEVELS.indexOf(a.lv) - LEVELS.indexOf(b.lv) || (a.d ?? 0) - (b.d ?? 0) || rankOf(a.w) - rankOf(b.w) || a.w.localeCompare(b.w)
rmSync(join(OUT, 'packs'), { recursive: true, force: true })
mkdirSync(join(OUT, 'packs'), { recursive: true })
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10)
const save = (path, data) => {
  const text = JSON.stringify(data)
  writeFileSync(join(OUT, path), text)
  return { bytes: Buffer.byteLength(text), gzip: gzipSync(text).length, h: hash(text) }
}
const packs = []
for (const topic of Object.keys(TOPICS)) {
  for (const band of ['A', 'B', 'C']) {
    const list = entries.filter((e) => e.t === topic && BAND[e.lv] === band).sort(order)
    const parts = Math.ceil(list.length / PART_SIZE)
    for (let part = 1; part <= parts; part++) {
      const chunk = list.slice((part - 1) * PART_SIZE, part * PART_SIZE)
      const file = `packs/${topic}-${band}-${part}.json`
      packs.push({ file, topic, band, part, count: chunk.length, ...save(file, chunk) })
    }
  }
}
// Gói khởi đầu đi kèm app để dùng được ngay khi chưa có mạng: mỗi chủ đề 8 từ cấp A2, B1.
const starter = Object.keys(TOPICS).flatMap((topic) => entries
  .filter((e) => e.t === topic && !e.d && (e.lv === 'A2' || e.lv === 'B1'))
  .sort((a, b) => Boolean(b.n) - Boolean(a.n) || rankOf(a.w) - rankOf(b.w))
  .slice(0, 8))
const starterSize = save('starter.json', starter)

// ---------- Tệp phụ: Lập trình web, từ chức năng, dạng biến đổi ----------
const byKey = new Map(entries.map((e) => [e.w.toLowerCase(), e]))
const readLine = (line, kinds, from) => {
  const cells = line.split('|').map((c) => c.trim()), m = [], texts = [], out = { w: cells[0] }
  for (const cell of cells.slice(from)) {
    const sense = cell.match(/^([a-z])=(.+)$/)
    if (sense && kinds.includes(sense[1])) m.push([sense[1], sense[2].split(';').map((s) => s.trim())])
    else if (cell.startsWith('k:')) out.k = cell.slice(2).split(';').map((pair) => pair.split(' = ').map((s) => s.trim()))
    else if (cell.startsWith('n:')) out.n = cell.slice(2)
    else texts.push(cell)
  }
  if (!m.length || !texts.length || texts.length % 2 || out.k?.some((pair) => pair.length !== 2)) throw new Error(`Sai mẫu: ${line.slice(0, 80)}`)
  return { ...out, m, x: Array.from({ length: texts.length / 2 }, (_, i) => texts.slice(2 * i, 2 * i + 2)) }
}
const speak = (word, ready) => {
  const [uk, us] = checkedIpa[word] ?? []
  const ipa = uk || ready?.ipa || ipaExtra[word.toLowerCase()] || pronounce(word, lookup(word)?.ipa ?? '')
  return { ipa, ...(us && us !== ipa ? { us } : {}) }
}
const web = webLines.map((line) => {
  const item = readLine(line.replace(/^\+/, ''), 'vnar', 1), entry = byKey.get(item.w.toLowerCase())
  if (!entry) throw new Error(`lap-trinh.vi.txt: "${item.w}" không có trong kho, thêm dấu + ở đầu dòng`)
  return { ...item, ...speak(entry.w, entry), t: entry.t }
})
const small = rows('chuc-nang.vi.txt').map((line) => {
  const item = readLine(line, 'pcodxmi', 2)
  if (byKey.has(item.w.toLowerCase()) && item.w !== 'I') throw new Error(`chuc-nang.vi.txt: "${item.w}" đã có trong kho`)
  return { ...item, lv: line.split('|')[1], ...speak(item.w) }
})
// Dạng bất quy tắc trỏ về từ gốc. Dạng đều (-s, -ed, -ing, -er, -est) do tim-goc.mjs suy ra.
const forms = plainMap({})
const point = (form, base) => {
  // Bỏ ghi chú trong ngoặc trước khi tách: "lay (nằm), lied (nói dối)" từng sinh khóa hỏng "lay (nằm)", "read (đọc là".
  for (const f of form.replace(/\([^)]*\)/g, '').split(/[,/]/).map((s) => s.trim().toLowerCase())) if (f && f !== base && !(forms[f] ??= []).includes(base)) forms[f].push(base)
}
for (const line of rows('grammar.vi.txt')) {
  const [kind, base, ...rest] = line.split('|').map((s) => s.trim())
  if (kind === 'dt' || kind === 'sn') for (const form of rest) point(form, base)
}
for (const line of rows('bien-doi.vi.txt')) {
  const [base, list] = line.split(':').map((s) => s.trim())
  point(list, base)
}
const extras = Object.fromEntries([['lap-trinh', web], ['chuc-nang', small], ['bien-doi', forms]].map(([name, data]) => {
  const { h, gzip } = save(`${name}.json`, data)
  return [name, { file: `${name}.json`, count: Object.keys(data).length, h, gzip }]
}))
// Phiên bản tính từ nội dung: dữ liệu không đổi thì app không tải lại.
const version = hash(packs.map((p) => p.h).join('') + starterSize.h + Object.values(extras).map((e) => e.h).join(''))
const indexSize = save('index.json', {
  version, topics: TOPICS, words: entries.length, starter: { count: starter.length, h: starterSize.h }, packs, extras,
})

const share = (test) => `${((100 * entries.filter(test).length) / entries.length).toFixed(1)}%`
const kb = (n) => `${(n / 1024).toFixed(0)} KB`
const total = packs.reduce((sum, p) => ({ bytes: sum.bytes + p.bytes, gzip: sum.gzip + p.gzip }), { bytes: 0, gzip: 0 })
console.log(`Số từ: ${entries.length} (bỏ ${skipped.function} từ chức năng và từ miệt thị, ${skipped.form} viết tắt, ${skipped.missing} không có trong từ điển)
Theo cấp: ${LEVELS.map((lv) => `${lv} ${entries.filter((e) => e.lv === lv).length}`).join(' · ')}
Theo chủ đề: ${Object.keys(TOPICS).map((t) => `${t} ${entries.filter((e) => e.t === t).length}`).join(' · ')}
Có phiên âm ${share((e) => e.ipa)} · có họ từ ${share((e) => e.f)} · có ví dụ ${share((e) => e.x)} · có câu tiếng Anh ${share((e) => e.x?.[0]?.[1] === '')} · có ví dụ kèm tiếng Việt ${share((e) => e.x?.some((x) => x[1]))} · có lưu ý ${entries.filter((e) => e.n).length} từ
Gói: ${packs.length}, tổng ${kb(total.bytes)} (nén ${kb(total.gzip)}), lớn nhất ${kb(Math.max(...packs.map((p) => p.bytes)))} (nén ${kb(Math.max(...packs.map((p) => p.gzip)))})
Đi kèm app: starter.json ${kb(starterSize.bytes)} (nén ${kb(starterSize.gzip)}), index.json ${kb(indexSize.bytes)}`)
const unused = [...notes.keys()].filter((key) => !entries.some((e) => [e.w, e.w.toLowerCase(), ...(e.alt ?? [])].includes(key)))
if (unused.length) console.log(`Lưu ý chưa gắn được vào từ nào: ${unused.join(', ')}`)
