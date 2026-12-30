// Từ dạng người dùng gõ (went, studies, running) suy ra từ gốc có trong kho. Dùng ở ô tra từ; app chép nguyên hàm này.
//   timGoc('studies', bang, co) -> ['study']      bang: bien-doi.json, co: (từ) => có trong kho không
const VOWEL = /[aeiou]/
export const timGoc = (go, bang, co) => {
  const tu = go.trim().toLowerCase(), ra = []
  const them = (w) => w.length > 1 && co(w) && !ra.includes(w) && ra.push(w)
  them(tu)
  for (const goc of bang[tu] ?? []) them(goc)
  const bo = (duoi, thay = ['']) => tu.endsWith(duoi) && thay.forEach((t) => them(tu.slice(0, -duoi.length) + t))
  bo("'s"), bo('ies', ['y', 'ie']), bo('ves', ['f', 'fe']), bo('es'), bo('s')
  for (const duoi of ['ied', 'ier', 'iest', 'ily']) bo(duoi, ['y'])
  for (const duoi of ['ed', 'ing', 'er', 'est']) {
    if (!tu.endsWith(duoi)) continue
    const than = tu.slice(0, -duoi.length)
    if (!VOWEL.test(than) && !than.includes('y')) continue
    if (than.at(-1) === than.at(-2)) them(than.slice(0, -1)) // running -> run
    them(than), them(`${than}e`)
    if (duoi === 'ing' && than.endsWith('y')) them(`${than.slice(0, -1)}ie`) // lying -> lie
  }
  bo('ly')
  return ra
}
