// Phiên âm: từ điển nguồn có nhiều mục ghi lại chính chữ viết (vd. /provide/). Những mục đó lấy từ CMUdict (giọng Mỹ).
const SYMBOL = {
  AA: 'ɑ', AE: 'æ', AH: 'ʌ', AO: 'ɔ', AW: 'aʊ', AY: 'aɪ', B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', EH: 'ɛ', ER: 'ɜr', EY: 'eɪ',
  F: 'f', G: 'ɡ', HH: 'h', IH: 'ɪ', IY: 'i', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', OW: 'oʊ', OY: 'ɔɪ',
  P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', UH: 'ʊ', UW: 'u', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ',
}
const ONSETS = new Set(('P R,B R,T R,D R,K R,G R,F R,TH R,SH R,P L,B L,K L,G L,F L,S L,S M,S N,S P,S T,S K,S W,T W,K W,D W,' +
  'P Y,B Y,K Y,F Y,M Y,HH Y,V Y,S P R,S T R,S K R,S P L').split(','))

// "P R AH0 V AY1 D" -> "prəˈvaɪd"
export const fromArpabet = (arpabet) => {
  const phones = arpabet.split(' ').map((p) => {
    const stress = /[012]$/.test(p) ? Number(p.at(-1)) : null
    const base = stress === null ? p : p.slice(0, -1)
    let symbol = SYMBOL[base] ?? ''
    if (stress === 0 && base === 'AH') symbol = 'ə'
    if (stress === 0 && base === 'ER') symbol = 'ər'
    return { base, stress, symbol }
  })
  const vowels = phones.filter((p) => p.stress !== null).length
  const marks = new Map()
  let lastVowel = -1
  phones.forEach((phone, i) => {
    if (phone.stress === null) return
    if (vowels > 1 && phone.stress > 0) {
      // Dấu nhấn đặt trước cụm phụ âm đầu của âm tiết.
      let start = i
      if (i - 1 > lastVowel) start = i - 1
      for (const size of [2, 3]) {
        const from = i - size
        if (from > lastVowel && ONSETS.has(phones.slice(from, i).map((p) => p.base).join(' '))) start = from
      }
      if (lastVowel < 0) start = 0
      marks.set(start, phone.stress === 1 ? 'ˈ' : 'ˌ')
    }
    lastVowel = i
  })
  return phones.map((p, i) => (marks.get(i) ?? '') + p.symbol).join('')
}

const broken = (word, ipa) => !ipa || ipa.toLowerCase() === word.toLowerCase() || /[cqxy(),]/.test(ipa) || (!word.includes(' ') && /\s/.test(ipa))

export const createPronouncer = (cmu) => (word, ipa) => {
  if (!broken(word, ipa)) return ipa.replace(/:/g, 'ː').replace(/'/g, 'ˈ').replace(/ɳ/g, 'ŋ')
  const parts = word.toLowerCase().split(/[ -]/).map((part) => cmu[part])
  return parts.every(Boolean) ? parts.map(fromArpabet).join(' ') : ''
}
