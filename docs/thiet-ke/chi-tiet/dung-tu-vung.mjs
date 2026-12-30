// Dựng khung VocabWord bằng dữ liệu thật của kho từ. Chạy: node docs/thiet-ke/chi-tiet/dung-tu-vung.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), data = join(here, '../../../src/modules/vocab/data')
const read = (f) => JSON.parse(readFileSync(join(data, f), 'utf8'))
const pick = ['desert', 'dessert', 'evolution', 'accept', 'access', 'look', 'decision', 'enjoy', 'discuss', 'go', 'advice']
const words = {}
for (const { file } of read('index.json').packs) {
  const links = read(file.replace('packs/', 'links/'))
  for (const e of read(file)) if (pick.includes(e.w)) words[e.w] = { ...e, ...links[e.w], f: undefined }
}
const POS = { v: 'động từ', n: 'danh từ', a: 'tính từ', r: 'trạng từ' }
const list = Object.fromEntries(pick.map((w) => [w, { ...words[w], m: words[w].m.map(([p, s]) => [POS[p] + (words[w].ip?.find(([q]) => q === p) ? ` · /${words[w].ip.find(([q]) => q === p)[1]}/` : ''), s.slice(0, 2).join('; ')]) }]))
const phrase = (name, key) => `<sc-if value="{{ ${key}.has }}" hint-placeholder-val="{{ true }}"><section style="display: flex; flex-direction: column">
      <h2 style="margin: 0 0 4px; font-size: 16px; font-weight: 600">${name}</h2>
      <sc-for list="{{ ${key}.rows }}" as="r" hint-placeholder-count="6"><div style="padding: 10px 0; border-bottom: 1px solid #d9deea"><span style="display: block; font-weight: 600">{{ r.en }}</span><span lang="{{ r.lang }}" style="display: block; font-size: 14px; color: #515b73">{{ r.vi }}</span></div></sc-for>
      <sc-if value="{{ ${key}.more }}" hint-placeholder-val="{{ true }}"><button type="button" onClick="{{ ${key}.toggle }}" style="min-height: 48px; margin-top: 10px; border: 1px solid #1d4ed8; border-radius: 12px; background: #ffffff; color: #1d4ed8; font: inherit; font-weight: 600; cursor: pointer">{{ ${key}.label }}</button></sc-if>
    </section></sc-if>`
writeFileSync(join(here, 'VocabWord.dc.html'), `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>Từ vựng, chi tiết từ</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap">
<style>body{margin:0}</style>
</helmet>
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; display: flex; flex-direction: column; background: #f4f6fb; color: #131a2e; font-family: 'Be Vietnam Pro', system-ui, sans-serif; font-size: 15px; line-height: 1.4">
  <div role="group" aria-label="Từ mẫu" style="display: flex; gap: 8px; overflow-x: auto; flex-shrink: 0; padding: 16px 20px 12px; border-bottom: 1px solid #d9deea"><sc-for list="{{ tabs }}" as="t" hint-placeholder-count="7"><button type="button" lang="en" aria-pressed="{{ t.on }}" onClick="{{ t.pick }}" style="min-height: 44px; flex-shrink: 0; padding: 0 14px; border: 1px solid {{ t.bd }}; border-radius: 12px; background: {{ t.bg }}; color: {{ t.fg }}; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer">{{ t.w }}</button></sc-for></div>
  <div style="flex: 1; min-height: 0; overflow-y: auto; padding: 20px 20px 32px; display: flex; flex-direction: column; gap: 22px">
    <header><h1 lang="en" style="margin: 0; font-size: 36px; line-height: 1.1; font-weight: 700; letter-spacing: -0.02em">{{ w }}</h1><div style="padding-top: 4px; color: #515b73">{{ sound }} · {{ lv }}</div>
      <sc-for list="{{ m }}" as="s" hint-placeholder-count="2"><p style="margin: 10px 0 0"><span style="display: block; font-size: 13px; color: #515b73">{{ s.pos }}</span><span style="font-size: 17px; font-weight: 500">{{ s.vi }}</span></p></sc-for>
      <sc-for list="{{ x }}" as="r" hint-placeholder-count="1"><p style="margin: 14px 0 0; padding-top: 12px; border-top: 1px solid #d9deea"><span lang="en" style="display: block">{{ r.en }}</span><span style="display: block; font-size: 14px; color: #515b73">{{ r.vi }}</span></p></sc-for></header>
    <sc-if value="{{ hasC }}" hint-placeholder-val="{{ true }}"><section style="background: #ffe3c7; color: #6b2f00; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 14px">
      <h2 style="margin: 0; font-size: 16px; font-weight: 600">Dễ nhầm với</h2>
      <sc-for list="{{ c }}" as="g" hint-placeholder-count="1"><div style="display: flex; flex-direction: column; gap: 8px">
        <sc-for list="{{ g.words }}" as="o" hint-placeholder-count="2"><button type="button" onClick="{{ o.open }}" style="min-height: 48px; display: flex; align-items: center; justify-content: space-between; gap: 12px; text-align: left; border: 0; border-radius: 12px; padding: 8px 14px; background: #ffffff; color: #131a2e; font: inherit; cursor: pointer"><span lang="en" style="font-weight: 700">{{ o.w }}</span><span style="font-size: 14px; text-align: right">{{ o.vi }}</span></button></sc-for>
        <span style="font-size: 14px">{{ g.tip }}</span></div></sc-for>
    </section></sc-if>
    <sc-if value="{{ hasG }}" hint-placeholder-val="{{ true }}"><section style="background: #ffffff; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 12px">
      <h2 style="margin: 0; font-size: 16px; font-weight: 600">Cách dùng</h2>
      <sc-for list="{{ facts }}" as="f" hint-placeholder-count="2"><div><span style="display: block; font-size: 13px; color: #515b73">{{ f.k }}</span><span style="display: block; font-weight: 600">{{ f.t }}</span><span lang="en" style="display: block; font-size: 14px; color: #515b73">{{ f.x }}</span></div></sc-for>
      <sc-for list="{{ errs }}" as="r" hint-placeholder-count="1"><div style="border-top: 1px solid #d9deea; padding-top: 12px"><span style="display: block; font-size: 13px; color: #515b73">Lỗi hay mắc</span><span style="display: block; color: #a11616"><span style="font-weight: 600">Sai:</span> <s>{{ r.bad }}</s></span><span style="display: block; color: #0e4d33"><span style="font-weight: 600">Đúng:</span> {{ r.good }}</span></div></sc-for>
    </section></sc-if>
    ${phrase('Phrasal verb', 'p')}
    ${phrase('Hay đi với', 'k')}
  </div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>
class Component extends DCLogic {
  state = { w: 'desert', open: {} };
  WORDS = ${JSON.stringify(list)};
  renderVals() {
    const e = this.WORDS[this.state.w], go = (w) => this.WORDS[w] && this.setState({ w, open: {} });
    const part = (rows = [], n = 0, key) => { const first = Math.min(8, n || rows.length), all = this.state.open[key]; return { has: rows.length > 0, rows: (all ? rows : rows.slice(0, first)).map((r) => ({ en: r[0], vi: r[1] || r[2], lang: r[1] ? 'vi' : 'en' })), more: rows.length > first, label: all ? 'Thu gọn' : 'Xem tất cả ' + rows.length, toggle: () => this.setState({ open: { ...this.state.open, [key]: !all } }) }; };
    return {
      tabs: Object.keys(this.WORDS).map((w) => { const on = w === e.w; return { w, on, bg: on ? '#1d4ed8' : '#ffffff', fg: on ? '#ffffff' : '#131a2e', bd: on ? '#1d4ed8' : '#c5cde2', pick: () => go(w) }; }),
      hasG: !!(e.v || e.s || e.u || e.o || e.g || e.e),
      facts: [e.v && { k: 'Quá khứ, phân từ', t: e.v.join(' · '), x: '' }, e.s && { k: 'Số nhiều', t: e.s, x: '' }, e.u && { k: 'Danh từ không đếm được', t: 'Không thêm s, không dùng a, an', x: '' }, ...(e.g || []).map(([t, x]) => ({ k: 'Mẫu câu', t, x })), e.o && { k: 'Trái nghĩa', t: e.o.join(', '), x: '' }].filter(Boolean), errs: (e.e || []).map(([bad, good]) => ({ bad, good })),
      x: e.x.filter((r) => r[1]).slice(0, 1).map(([en, vi]) => ({ en, vi })), w: e.w, ipa: e.ipa, sound: e.us ? 'Anh /' + e.ipa + '/ · Mỹ /' + e.us + '/' : '/' + e.ipa + '/', lv: e.lv, m: e.m.map(([pos, vi]) => ({ pos, vi })), hasC: !!e.c, c: (e.c || []).map(([tip, list]) => ({ tip, words: list.map(([w, vi]) => ({ w, vi, open: () => go(w) })) })),
      p: part(e.p, e.pn, 'p'), k: part(e.k, e.kn, 'k')
    };
  }
}
</script>
</body>
</html>
`)
console.log('Đã dựng VocabWord với ' + pick.join(', '))
