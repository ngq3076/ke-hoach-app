// Từ dạng người dùng gõ (went, studies, running) suy ra từ gốc có trong kho. Dùng ở ô tra từ; app chép nguyên hàm này.
//   timGoc('studies', bang, co, loai) -> ['study']
//   bang: bien-doi.json; co: (từ) => có trong kho không (kể cả từ chức năng)
//   loai (không bắt buộc): (từ) => tập từ loại 'v','n','a','r' của từ trong các gói chính; không có thì undefined.
//   Có loai thì luật đuôi chỉ trỏ về từ trong gói chính: từ chức năng không biến đổi, nên using không về us, hissing không về his.
// Các chặn dưới đây bỏ gợi ý sai mà không mất gợi ý đúng; đo lại bằng doi-chieu-dang.mjs (xem MODULE.md).
const VOWEL = /[aeiou]/
// Gốc một âm tiết dạng phụ âm, nguyên âm, phụ âm thì phải gấp đôi (hop -> hopping), nên "hoping" không về "hop".
const PHAI_GAP = /^[^aeiou]*[aeiou][bdgklmnprtv]$/
export const timGoc = (go, bang, co, loai) => {
  const tu = go.trim().toLowerCase(), ra = []
  const la = (w, ...pos) => !loai || [...(loai(w) ?? [])].some((p) => pos.includes(p))
  const giu = (w) => w.length > 1 && co(w) && !ra.includes(w) && ra.push(w)
  giu(tu)
  for (const goc of bang[tu] ?? []) giu(goc)
  const them = (w) => (!loai || loai(w)) && giu(w) // từ đoán bằng luật đuôi
  const bo = (duoi, thay = [''], dk = () => true) => tu.endsWith(duoi) && thay.forEach((t) => dk(tu.slice(0, -duoi.length) + t) && them(tu.slice(0, -duoi.length) + t))
  bo("'s"), bo('ies', ['y', 'ie'])
  // leaves vừa là leave vừa là leaf: dạng -f nằm sẵn trong bảng; luật chỉ đoán -f khi bỏ "s" không ra từ nào (believes không về belief).
  if (!co(tu.slice(0, -1))) bo('ves', ['f', 'fe'], (g) => /(lf|af|ief|rf|oof|ife)$/.test(g)) // calves, wolves; caves không về cafe
  bo('es', [''], (g) => /(s|x|z|ch|sh|o)$/.test(g)) // boxes, watches; không có james -> jam, notes -> not
  bo('s'), bo('zzes', ['z']) // quizzes -> quiz
  // Từ ghép theo đuôi bất quy tắc: chairmen -> chairman, grandchildren -> grandchild.
  for (const [duoi, goc] of [['men', 'man'], ['people', 'person'], ['children', 'child'], ['feet', 'foot'], ['teeth', 'tooth']]) if (tu.length > duoi.length + 2) bo(duoi, [goc])
  for (const duoi of ['ied', 'iest', 'ily']) bo(duoi, ['y'])
  bo('ier', ['y'], (g) => la(g, 'a', 'r'))
  for (const duoi of ['ed', 'ing', 'er', 'est']) {
    if (!tu.endsWith(duoi)) continue
    const than = tu.slice(0, -duoi.length)
    if (!VOWEL.test(than) && !than.includes('y')) continue
    const sosanh = duoi === 'er' || duoi === 'est' // so sánh hơn, nhất: gốc phải là tính từ hoặc trạng từ (miller không về mill)
    const duoc = (g) => !sosanh || la(g, 'a', 'r')
    if (than.at(-1) === than.at(-2) && !co(than) && duoc(than.slice(0, -1))) them(than.slice(0, -1)) // running -> run; added giữ add, không về ad
    if (!PHAI_GAP.test(than) && duoc(than)) them(than)
    if (!(duoi === 'ing' && /[eyo]$/.test(than)) && duoc(`${than}e`)) them(`${than}e`) // hoping -> hope; dying không về dye (dye -> dyeing)
    if (duoi === 'ing' && than.endsWith('y')) them(`${than.slice(0, -1)}ie`) // lying -> lie
    if (!sosanh && than.endsWith('ck') && !co(than)) them(than.slice(0, -1)) // panicked -> panic; docking giữ dock
  }
  bo('ly', [''], (g) => la(g, 'a'))
  return ra
}
