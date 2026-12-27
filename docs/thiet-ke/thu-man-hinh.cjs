// Thử logic các màn Vocab* và Tools. Chạy: node docs/thiet-ke/thu-man-hinh.cjs
process.chdir(require("path").join(__dirname, "man-hinh"))
const fs = require('fs')
const load = (file) => {
  const html = fs.readFileSync(file, 'utf8')
  const code = html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1]
  class DCLogic {
    constructor() { this.props = {}; }
    setState(next) { this.state = { ...this.state, ...next }; }
  }
  const Component = new Function('DCLogic', 'window', 'SpeechSynthesisUtterance', code + '; return Component;')(DCLogic, {}, class {})
  const c = new Component()
  return { c, markup: html.match(/<x-dc>([\s\S]*)<\/x-dc>/)[1] }
}
let pass = 0, fail = 0
const expect = (name, ok) => { ok ? pass++ : (fail++, console.log('TRƯỢT:', name)) }
// mọi chỗ trống {{ }} trong khung phải có giá trị
for (const file of fs.readdirSync('.').filter((f) => /^(Vocab|Tools)/.test(f))) {
  const { c, markup } = load(file)
  const vals = c.renderVals()
  const scope = {}
  for (const m of markup.matchAll(/<sc-for list="\{\{ (\S+) \}\}" as="(\w+)"/g)) {
    const [, path, alias] = m
    const [root, ...rest] = path.split('.')
    let list = rest.reduce((v, k) => v?.[k], scope[root] ?? vals[root])
    expect(`${file}: danh sách ${path}`, Array.isArray(list) && list.length > 0)
    scope[alias] = list?.[0]
  }
  for (const [, path] of markup.matchAll(/\{\{ ([\w.$]+) \}\}/g)) {
    if (/^(true|false)$/.test(path)) continue
    const [root, ...rest] = path.split('.')
    const value = rest.reduce((v, k) => v?.[k], root in scope ? scope[root] : vals[root])
    expect(`${file}: {{ ${path} }} không có giá trị`, value !== undefined)
  }
  for (const [, href] of markup.matchAll(/href="([^"#:]+\.dc\.html)"/g)) expect(`${file}: liên kết ${href}`, fs.existsSync(href))
}
// bấm nút
let { c } = load('VocabToday.dc.html')
let v = c.renderVals()
expect('2 nhóm, 5 từ', v.groups.length === 2 && v.groups.flatMap((g) => g.words).length === 5)
v.groups[0].words[0].save(); v = c.renderVals()
expect('Lưu đổi thành Đã lưu', v.groups[0].words[0].saveLabel === 'Đã lưu')
v.groups[0].words[0].known(); v = c.renderVals()
expect('Đã biết đổi từ khác cùng chủ đề', v.groups[0].words[0].word === 'taste' && v.groups[0].words.length === 3)
v.groups[0].words[1].speak()
;({ c } = load('VocabWord.dc.html'))
c.renderVals().toggleHardly(); expect('Xem hardly', c.renderVals().showHardly === true)
c.renderVals().toggleSave(); expect('Lưu vào sổ', c.renderVals().saveLabel.startsWith('Đã lưu'))
c.renderVals().report(); expect('Báo nghĩa sai', c.renderVals().reportLabel.startsWith('Đã ghi'))
;({ c } = load('VocabSettings.dc.html'))
for (let i = 0; i < 40; i++) c.renderVals().more()
expect('tối đa 30 từ', c.renderVals().count === 30)
for (let i = 0; i < 40; i++) c.renderVals().less()
expect('tối thiểu 1 từ', c.renderVals().count === 1)
c.renderVals().pickRandom(); expect('chọn ngẫu nhiên', c.renderVals().isRandom && !c.renderVals().isManual)
c.renderVals().pickManual(); c.renderVals().topics[0].toggle()
expect('bật chủ đề', c.renderVals().topics[0].on === true && c.renderVals().topics.length === 15)
;({ c } = load('VocabLock.dc.html'))
expect('mặc định hiện nghĩa', c.renderVals().showMeaning === true)
c.props.anNghia = true; expect('ẩn nghĩa', c.renderVals().hideMeaning === true && c.renderVals().showMeaning === false)

;({ c } = load('VocabReview.dc.html'))
let r = c.renderVals()
expect('câu 1 có 4 lựa chọn', r.running && r.options.length === 4 && !r.answered)
r.options[0].pick(); r = c.renderVals()
expect('chọn sai thì báo chưa đúng', r.answered && r.verdict === 'Chưa đúng.' && r.options[2].text.includes('đáp án'))
r.options[2].pick(); expect('đã trả lời thì không đổi đáp án', c.renderVals().verdict === 'Chưa đúng.')
r.forgot(); r = c.renderVals(); expect('sang câu 2', r.options.length === 2 && !r.answered)
r.options[1].pick(); expect('hardly là đúng', c.renderVals().verdict === 'Đúng.')
c.renderVals().remembered(); c.renderVals().options[1].pick(); c.renderVals().remembered(); r = c.renderVals()
expect('xong lượt, nhớ 2/3', r.finished && !r.running && r.summary.startsWith('Nhớ 2 / 3'))
r.restart(); expect('làm lại', c.renderVals().running && c.renderVals().progress.startsWith('Câu 1'))
;({ c } = load('VocabSearch.dc.html'))
r = c.renderVals(); expect('"dep" ra 4 từ', r.results.length === 4 && !r.empty)
r.type({ target: { value: 'REC ' } }); r = c.renderVals(); expect('không phân biệt hoa thường', r.results.length === 2)
r.results[0].add(); expect('thêm vào sổ', c.renderVals().results[0].label === 'Đã thêm')
c.renderVals().type({ target: { value: 'zzz' } }); expect('không thấy', c.renderVals().empty && c.renderVals().results.length === 0)
c.renderVals().type({ target: { value: '' } }); expect('ô trống không liệt kê', !c.renderVals().empty && c.renderVals().results.length === 0)
;({ c } = load('VocabDrip.dc.html'))
expect('có hai nút', c.renderVals().waiting)
c.renderVals().known(); expect('bấm Đã biết', c.renderVals().done && !c.renderVals().waiting)
console.log(`${pass} đạt, ${fail} trượt`)
process.exit(fail ? 1 : 0)
